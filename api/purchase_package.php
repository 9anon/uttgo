<?php
require_once __DIR__ . '/_init.php';
require_once __DIR__ . '/auth/_jwt.php';

// JWT auth fallback
$auth = get_auth_user();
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
    respond(['error' => 'Unauthorized'], 401);
}

$member_id = (int)$auth['sub'];
$method = $_SERVER['REQUEST_METHOD'];

// Auto-create ad orders table
$pdo->exec("CREATE TABLE IF NOT EXISTS uttguide_ad_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    package_id INT NOT NULL,
    package_name VARCHAR(255) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    duration_value INT NOT NULL,
    duration_unit VARCHAR(20) NOT NULL,
    options TEXT,
    slip_image VARCHAR(255) NOT NULL,
    target_name VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    approved_at DATETIME NULL,
    expires_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

if ($method === 'POST') {
    $body = json_decode(file_get_contents('php://input'), true) ?? [];
    $package_id = (int)($body['package_id'] ?? 0);
    $slip_image = trim($body['slip_image'] ?? '');
    $target_name = trim($body['target_name'] ?? '');

    if (!$package_id) respond(['error' => 'กรุณาระบุแพ็กเกจโฆษณา'], 400);
    if (!$slip_image) respond(['error' => 'กรุณาอัปโหลดสลิปหลักฐานการโอนเงิน'], 400);
    if (!$target_name) respond(['error' => 'กรุณาระบุชื่อหรือลิงก์สถานที่โฆษณาของคุณ'], 400);

    // Fetch package details
    $stmt = $pdo->prepare("SELECT * FROM uttguide_ad_packages WHERE id = ? AND status = 1 LIMIT 1");
    $stmt->execute([$package_id]);
    $pack = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$pack) respond(['error' => 'ไม่พบข้อมูลแพ็กเกจที่เลือก หรือแพ็กเกจปิดใช้งานอยู่'], 404);

    // Insert order
    $ins = $pdo->prepare("INSERT INTO uttguide_ad_orders (user_id, package_id, package_name, price, duration_value, duration_unit, options, slip_image, target_name, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', NOW())");
    $ins->execute([
        $member_id,
        $package_id,
        $pack['name'],
        (float)$pack['price'],
        (int)$pack['duration_value'],
        $pack['duration_unit'],
        $pack['options'],
        $slip_image,
        $target_name
    ]);

    respond(['ok' => true, 'order_id' => (int)$pdo->lastInsertId()]);
}

// Support GET to see user's order history
if ($method === 'GET') {
    $stmt = $pdo->prepare("SELECT * FROM uttguide_ad_orders WHERE user_id = ? ORDER BY id DESC");
    $stmt->execute([$member_id]);
    $orders = [];
    while ($r = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $orders[] = [
            'id' => (int)$r['id'],
            'package_id' => (int)$r['package_id'],
            'package_name' => $r['package_name'],
            'price' => (float)$r['price'],
            'duration_value' => (int)$r['duration_value'],
            'duration_unit' => $r['duration_unit'],
            'options' => json_decode($r['options'] ?? '[]', true),
            'slip_image' => $r['slip_image'],
            'target_name' => $r['target_name'],
            'status' => $r['status'],
            'created_at' => $r['created_at'],
            'approved_at' => $r['approved_at'],
            'expires_at' => $r['expires_at'],
        ];
    }
    respond($orders);
}
