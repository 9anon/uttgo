<?php
require_once __DIR__ . '/_init.php';
require_once __DIR__ . '/auth/_jwt.php';

// Catch all PHP errors and return as JSON
set_exception_handler(function(Throwable $e) {
    http_response_code(500);
    echo json_encode(['error' => 'exception', 'msg' => $e->getMessage(), 'line' => $e->getLine()]);
    exit;
});

// ตารางสำหรับ member love (รองรับทั้ง listing และ blog)
try {
    $pdo->exec("CREATE TABLE IF NOT EXISTS uttguide_member_love (
        id         INT AUTO_INCREMENT PRIMARY KEY,
        member_id  INT NOT NULL,
        post_id    INT NOT NULL,
        post_type  ENUM('listing','blog') NOT NULL DEFAULT 'listing',
        loved_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_member_love (member_id, post_id, post_type)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
} catch (Exception $e) {}

// เพิ่ม love column ถ้ายังไม่มี
try { $pdo->exec("ALTER TABLE uttguide_blogs     ADD COLUMN blog_love  INT NOT NULL DEFAULT 0"); } catch (Exception $e) {}
try { $pdo->exec("ALTER TABLE uttguide_listings  ADD COLUMN post_love  INT NOT NULL DEFAULT 0"); } catch (Exception $e) {}

// ── JWT auth ──────────────────────────────────────────────────────────
$auth = get_auth_user();
$body = [];

if (!$auth && !empty($_GET['_token'])) {
    $auth = jwt_decode($_GET['_token']);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $rawBody = file_get_contents('php://input');
    $body = json_decode($rawBody, true) ?? [];
    if (!$auth && !empty($body['_token'])) {
        $auth = jwt_decode($body['_token']);
    }
}

if (!$auth) {
    http_response_code(401);
    echo json_encode(['error' => 'auth_fail', 'msg' => 'กรุณาเข้าสู่ระบบก่อนกดหัวใจ']);
    exit;
}

$member_id = (int)$auth['sub'];
$method    = $_SERVER['REQUEST_METHOD'];

// ── GET ?post_id=xx&post_type=listing|blog ───────────────────────────
if ($method === 'GET') {
    $pid  = (int)($_GET['post_id'] ?? 0);
    $type = in_array($_GET['post_type'] ?? '', ['listing','blog']) ? $_GET['post_type'] : 'listing';
    if (!$pid) { echo json_encode(['loved' => false]); exit; }
    $chk = $pdo->prepare("SELECT id FROM uttguide_member_love WHERE member_id=? AND post_id=? AND post_type=?");
    $chk->execute([$member_id, $pid, $type]);
    echo json_encode(['loved' => (bool)$chk->fetch()]);
    exit;
}

// ── POST { post_id, post_type } → กดหัวใจ ───────────────────────────
if ($method === 'POST') {
    $pid  = (int)($body['post_id'] ?? 0);
    $type = in_array($body['post_type'] ?? '', ['listing','blog']) ? $body['post_type'] : 'listing';

    if (!$pid) {
        http_response_code(400);
        echo json_encode(['error' => 'invalid_params', 'msg' => 'post_id missing', 'body' => $body]);
        exit;
    }

    // เช็คว่ากดแล้ว
    $chk = $pdo->prepare("SELECT id FROM uttguide_member_love WHERE member_id=? AND post_id=? AND post_type=?");
    $chk->execute([$member_id, $pid, $type]);
    if ($chk->fetch()) {
        echo json_encode(['error' => '1', 'newLove' => getLoveCount($pdo, $pid, $type)]);
        exit;
    }

    // บันทึก
    $pdo->prepare("INSERT IGNORE INTO uttguide_member_love (member_id, post_id, post_type) VALUES (?,?,?)")
        ->execute([$member_id, $pid, $type]);

    // อัพเดท counter ตามประเภท
    try {
        if ($type === 'blog') {
            $pdo->prepare("UPDATE uttguide_blogs SET blog_love = blog_love + 1 WHERE blog_id = ?")
                ->execute([$pid]);
        } else {
            $pdo->prepare("UPDATE uttguide_listings SET post_love = post_love + 1 WHERE id = ?")
                ->execute([$pid]);
        }
    } catch (Exception $e) {}

    echo json_encode(['error' => '0', 'newLove' => getLoveCount($pdo, $pid, $type)]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'method_not_allowed']);

function getLoveCount(PDO $pdo, int $pid, string $type): int {
    $s = $pdo->prepare("SELECT COUNT(*) FROM uttguide_member_love WHERE post_id = ? AND post_type = ?");
    $s->execute([$pid, $type]);
    return (int)$s->fetchColumn();
}
