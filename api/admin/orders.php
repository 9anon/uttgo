<?php
require_once __DIR__ . '/_init.php';
admin_auth();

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

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // Fetch all ad orders, joined with member details
    $stmt = $pdo->query("
        SELECT o.*, m.name as user_name, m.email as user_email, m.phone as user_phone
        FROM uttguide_ad_orders o
        LEFT JOIN uttguide_members m ON o.user_id = m.id
        ORDER BY o.id DESC
    ");
    $orders = [];
    while ($r = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $orders[] = [
            'id' => (int)$r['id'],
            'user_id' => (int)$r['user_id'],
            'user_name' => s($r['user_name'] ?? 'ไม่ระบุผู้ใช้'),
            'user_email' => s($r['user_email'] ?? ''),
            'user_phone' => s($r['user_phone'] ?? ''),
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

if ($method === 'PUT') {
    $body = json_decode(file_get_contents('php://input'), true) ?? [];
    $id = (int)($body['id'] ?? 0);
    $status = trim($body['status'] ?? ''); // 'approved' or 'rejected'

    if (!$id) respond(['error' => 'Invalid Order ID'], 400);
    if (!in_array($status, ['approved', 'rejected'], true)) respond(['error' => 'Invalid Status'], 400);

    // Fetch order
    $stmt = $pdo->prepare("SELECT * FROM uttguide_ad_orders WHERE id = ? LIMIT 1");
    $stmt->execute([$id]);
    $order = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$order) respond(['error' => 'Order not found'], 404);

    if ($status === 'approved') {
        $unit = $order['duration_unit'] === 'month' ? 'month' : 'day';
        $expires_at = date('Y-m-d H:i:s', strtotime("+" . (int)$order['duration_value'] . " " . $unit));
        
        $upd = $pdo->prepare("UPDATE uttguide_ad_orders SET status = 'approved', approved_at = NOW(), expires_at = ? WHERE id = ?");
        $upd->execute([$expires_at, $id]);
    } else {
        $upd = $pdo->prepare("UPDATE uttguide_ad_orders SET status = 'rejected', approved_at = NOW(), expires_at = NULL WHERE id = ?");
        $upd->execute([$id]);
    }

    respond(['ok' => true]);
}
