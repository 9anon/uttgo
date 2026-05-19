<?php
require_once __DIR__ . '/_init.php';
require_once __DIR__ . '/auth/_jwt.php';

// Auto-create table
$pdo->exec("CREATE TABLE IF NOT EXISTS uttguide_saved (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    member_id     INT                       NOT NULL,
    saved_post_id INT                       NOT NULL,
    saved_type    ENUM('listing','blog')    NOT NULL DEFAULT 'listing',
    saved_at      TIMESTAMP                 DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_save (member_id, saved_post_id, saved_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

// ── JWT auth (header หรือ _token fallback) ───────────────────────────
$auth = get_auth_user();
$body = [];
if (!$auth) {
    if (!empty($_GET['_token'])) {
        $auth = jwt_decode($_GET['_token']);
    } elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $body = json_decode(file_get_contents('php://input'), true) ?? [];
        if (!empty($body['_token'])) $auth = jwt_decode($body['_token']);
    }
}
if (!$auth) {
    http_response_code(401);
    echo json_encode(['error' => 'กรุณาเข้าสู่ระบบก่อนบันทึก']);
    exit;
}

$member_id = (int)$auth['sub'];
$method    = $_SERVER['REQUEST_METHOD'];

// ── GET → คืนรายการบันทึกพร้อมข้อมูลครบ ────────────────────────────
if ($method === 'GET') {
    $result = [];

    // Listings
    $stmt = $pdo->prepare("
        SELECT s.saved_post_id, s.saved_at,
               l.post_title, l.post_slug, l.post_image,
               c.category_name, a.amphoe_name
        FROM uttguide_saved s
        JOIN uttguide_listings l ON s.saved_post_id = l.id
        LEFT JOIN uttguide_category c ON l.cat_id = c.id
        LEFT JOIN uttguide_amphoe a ON l.amphoe_id = a.amphoe_id
        WHERE s.member_id = ? AND s.saved_type = 'listing'
        ORDER BY s.saved_at DESC
    ");
    $stmt->execute([$member_id]);
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $r) {
        $raw_slug = $r['post_slug'] ?? '';
        $id = (int)$r['saved_post_id'];
        $id_prefix = $id . '-';
        $clean_slug = (strpos($raw_slug, $id_prefix) === 0) ? substr($raw_slug, strlen($id_prefix)) : $raw_slug;
        $result[] = [
            'id'          => $id,
            'type'        => 'listing',
            'title'       => s($r['post_title'] ?? ''),
            'image'       => s($r['post_image'] ?? ''),
            'slug'        => s($clean_slug),
            'cat_name'    => s($r['category_name'] ?? ''),
            'amphoe_name' => s($r['amphoe_name'] ?? ''),
        ];
    }

    // Blogs
    $stmt2 = $pdo->prepare("
        SELECT s.saved_post_id, s.saved_at,
               b.blog_title, b.blog_cover, b.blog_datetime,
               bc.blogcategory_name
        FROM uttguide_saved s
        JOIN uttguide_blogs b ON s.saved_post_id = b.blog_id
        LEFT JOIN uttguide_blogcategory bc ON b.blog_catID = bc.blogCategory_id
        WHERE s.member_id = ? AND s.saved_type = 'blog'
        ORDER BY s.saved_at DESC
    ");
    $stmt2->execute([$member_id]);
    foreach ($stmt2->fetchAll(PDO::FETCH_ASSOC) as $r) {
        $result[] = [
            'id'        => (int)$r['saved_post_id'],
            'type'      => 'blog',
            'title'     => s($r['blog_title'] ?? ''),
            'image'     => s($r['blog_cover'] ?? ''),
            'slug'      => (string)$r['saved_post_id'],
            'cat_name'  => s($r['blogcategory_name'] ?? ''),
            'date_thai' => thai_date_str($r['blog_datetime'] ?? ''),
        ];
    }

    echo json_encode($result);
    exit;
}

// ── POST { id, type } → toggle ───────────────────────────────────────
if ($method === 'POST') {
    if (empty($body)) {
        $body = json_decode(file_get_contents('php://input'), true) ?? [];
    }
    $pid  = (int)($body['id'] ?? 0);
    $type = $body['type'] ?? '';

    if (!$pid || !in_array($type, ['listing', 'blog'], true)) {
        http_response_code(400);
        echo json_encode(['error' => 'invalid params']);
        exit;
    }

    $check = $pdo->prepare("SELECT id FROM uttguide_saved WHERE member_id = ? AND saved_post_id = ? AND saved_type = ?");
    $check->execute([$member_id, $pid, $type]);

    if ($check->fetch()) {
        $pdo->prepare("DELETE FROM uttguide_saved WHERE member_id = ? AND saved_post_id = ? AND saved_type = ?")
            ->execute([$member_id, $pid, $type]);
        echo json_encode(['saved' => false]);
    } else {
        $pdo->prepare("INSERT IGNORE INTO uttguide_saved (member_id, saved_post_id, saved_type) VALUES (?,?,?)")
            ->execute([$member_id, $pid, $type]);
        echo json_encode(['saved' => true]);
    }
    exit;
}
