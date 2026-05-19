<?php
require_once __DIR__ . '/_init.php';
$me = admin_auth();
admin_require_perm($me, 'accounts');

// Ensure table has all needed columns
$pdo->exec("CREATE TABLE IF NOT EXISTS ot_admin (
    id INT AUTO_INCREMENT PRIMARY KEY,
    adm_name VARCHAR(100) NOT NULL DEFAULT '',
    adm_email VARCHAR(150) NOT NULL UNIQUE,
    adm_password VARCHAR(255) NOT NULL,
    role ENUM('superadmin','admin') NOT NULL DEFAULT 'admin',
    permissions TEXT NOT NULL DEFAULT '[]',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
)");
foreach (['created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP',
          "role ENUM('superadmin','admin') NOT NULL DEFAULT 'admin'",
          "permissions TEXT NOT NULL DEFAULT '[]'"] as $col) {
    try { $pdo->exec("ALTER TABLE ot_admin ADD COLUMN $col"); } catch (Exception $e) {}
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $page  = max(1, (int)($_GET['page'] ?? 1));
    $limit = min(50, max(1, (int)($_GET['limit'] ?? 20)));
    $q     = trim($_GET['q'] ?? '');

    $where = '1=1';
    $params = [];
    if ($q !== '') {
        $where .= ' AND (adm_name LIKE :q OR adm_email LIKE :q)';
        $params[':q'] = "%$q%";
    }

    $countStmt = $pdo->prepare("SELECT COUNT(*) FROM ot_admin WHERE $where");
    $countStmt->execute($params);
    $total = (int)$countStmt->fetchColumn();

    $offset = ($page - 1) * $limit;
    $dataStmt = $pdo->prepare("SELECT id, adm_name, adm_email, role, permissions, created_at FROM ot_admin WHERE $where ORDER BY id ASC LIMIT :lim OFFSET :off");
    foreach ($params as $k => $v) $dataStmt->bindValue($k, $v);
    $dataStmt->bindValue(':lim', $limit, PDO::PARAM_INT);
    $dataStmt->bindValue(':off', $offset, PDO::PARAM_INT);
    $dataStmt->execute();
    $items = array_map(function($row) {
        $row['permissions'] = json_decode($row['permissions'] ?? '[]', true) ?: [];
        return $row;
    }, $dataStmt->fetchAll(PDO::FETCH_ASSOC));

    respond(['items' => $items, 'total' => $total, 'has_more' => ($page * $limit) < $total]);
}

if ($method === 'POST') {
    $b    = body();
    $name = trim($b['adm_name'] ?? '');
    $email= trim($b['adm_email'] ?? '');
    $pass = $b['adm_password'] ?? '';
    $role = in_array($b['role'] ?? '', ['superadmin','admin']) ? $b['role'] : 'admin';
    $perms = ($role === 'superadmin') ? '[]' : json_encode(array_values(array_filter((array)($b['permissions'] ?? []))));

    if (!$name || !$email) respond(['error' => 'กรุณากรอกชื่อและอีเมล'], 422);
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) respond(['error' => 'รูปแบบอีเมลไม่ถูกต้อง'], 422);
    if (strlen($pass) < 6) respond(['error' => 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'], 422);

    // Only superadmin can create another superadmin
    if ($role === 'superadmin' && ($me['role'] ?? '') !== 'superadmin') {
        respond(['error' => 'เฉพาะ SuperAdmin เท่านั้นที่สามารถสร้าง SuperAdmin ได้'], 403);
    }

    $check = $pdo->prepare("SELECT id FROM ot_admin WHERE adm_email = ?");
    $check->execute([$email]);
    if ($check->fetch()) respond(['error' => 'อีเมลนี้มีอยู่ในระบบแล้ว'], 409);

    $hashed = password_hash($pass, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare("INSERT INTO ot_admin (adm_name, adm_email, adm_password, role, permissions) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$name, $email, $hashed, $role, $perms]);

    respond(['ok' => true, 'id' => (int)$pdo->lastInsertId()], 201);
}

respond(['error' => 'Method not allowed'], 405);
