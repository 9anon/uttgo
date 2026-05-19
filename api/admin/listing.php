<?php
require_once __DIR__ . '/_init.php';
admin_auth();

$method = $_SERVER['REQUEST_METHOD'];
$id = (int)($_GET['id'] ?? 0);
if (!$id) respond(['error'=>'ID required'], 400);

if ($method === 'GET') {
    $stmt = $pdo->prepare("SELECT * FROM uttguide_listings WHERE id = ?");
    $stmt->execute([$id]);
    $r = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$r) respond(['error'=>'Not found'], 404);
    respond([
        'id'               => (int)$r['id'],
        'post_title'       => $r['post_title'],
        'post_slug'        => $r['post_slug'] ?? '',
        'post_description' => $r['post_description'],
        'post_image'       => $r['post_image'],
        'post_tel'         => $r['post_tel'] ?? '',
        'post_link'        => $r['post_link'] ?? '',
        'post_link_map'    => $r['post_link_map'] ?? '',
        'post_latitude'    => $r['post_latitude'] ?? '',
        'post_longitude'   => $r['post_longitude'] ?? '',
        'cat_id'           => (int)$r['cat_id'],
        'amphoe_id'        => (int)($r['amphoe_id'] ?? 0),
        'post_status'      => $r['post_status'],
        'post_featured'    => $r['post_featured'],
        'post_type'        => $r['post_type'],
        'post_hours'       => $r['post_hours'] ?? '',
        'gallery'          => array_map(fn($img) => $img['image_name'], $pdo->query("SELECT image_name FROM uttguide_listing_images WHERE listing_id = $id ORDER BY sort_order ASC")->fetchAll(PDO::FETCH_ASSOC)),
    ]);
}

if ($method === 'PUT') {
    $d = body();
    $title = trim($d['post_title'] ?? '');
    if (!$title) respond(['error'=>'Title required'], 400);
    $slug = trim($d['post_slug'] ?? '');
    if (!$slug) {
        $slug = slugify($title, $id);
    } else {
        $slug = slugify($slug, $id);
    }
    $stmt = $pdo->prepare(
        "UPDATE uttguide_listings SET post_title=?, post_slug=?, cat_id=?, amphoe_id=?, post_description=?, post_tel=?, post_link=?, post_link_map=?, post_latitude=?, post_longitude=?, post_hours=?, post_image=?, post_status=?, post_featured=?, post_type=? WHERE id=?"
    );
    $stmt->execute([
        $title, $slug,
        (int)($d['cat_id'] ?? 0),
        (int)($d['amphoe_id'] ?? 0),
        $d['post_description'] ?? '',
        $d['post_tel'] ?? '',
        $d['post_link'] ?? '',
        $d['post_link_map'] ?? '',
        $d['post_latitude'] ?? '',
        $d['post_longitude'] ?? '',
        $d['post_hours'] ?? '',
        $d['post_image'] ?? '',
        $d['post_status'] ?? '1',
        $d['post_featured'] ?? '0',
        $d['post_type'] ?? '0',
        $id,
    ]);

    // Update gallery
    if (isset($d['gallery']) && is_array($d['gallery'])) {
        $pdo->prepare("DELETE FROM uttguide_listing_images WHERE listing_id = ?")->execute([$id]);
        $stmtImg = $pdo->prepare("INSERT INTO uttguide_listing_images (listing_id, image_name, sort_order) VALUES (?, ?, ?)");
        foreach ($d['gallery'] as $i => $img) {
            $stmtImg->execute([$id, $img, $i]);
        }
    }

    respond(['ok' => true]);
}

if ($method === 'DELETE') {
    $stmt = $pdo->prepare("SELECT post_image FROM uttguide_listings WHERE id = ?");
    $stmt->execute([$id]);
    $r = $stmt->fetch();
    if ($r && $r['post_image']) {
        $img = __DIR__ . '/../../postImage/' . $r['post_image'];
        if (file_exists($img)) @unlink($img);
    }
    $pdo->prepare("DELETE FROM uttguide_listings WHERE id = ?")->execute([$id]);
    respond(['ok' => true]);
}
