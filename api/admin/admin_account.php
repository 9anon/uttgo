<?php
require_once __DIR__ . '/_init.php';
$me = admin_auth();
admin_require_perm($me, 'accounts');

$id = (int)($_GET['id'] ?? 0);
if (!$id) respond(['error' => 'Missing id'], 400);

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->prepare("SELECT id, adm_name, adm_email, role, permissions, created_at FROM ot_admin WHERE id = ?");
    $stmt->execute([$id]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$row) respond(['error' => 'ไม่พบข้อมูล'], 404);
    $row['permissions'] = json_decode($row['permissions'] ?? '[]', true) ?: [];
    respond($row);
}

if ($method === 'PUT') {
    $b     = body();
    $name  = trim($b['adm_name'] ?? '');
    $email = trim($b['adm_email'] ?? '');
    $pass  = $b['adm_password'] ?? '';
    $role  = in_array($b['role'] ?? '', ['superadmin','admin']) ? $b['role'] : 'admin';
    $perms = ($role === 'superadmin') ? '[]' : json_encode(array_values(array_filter((array)($b['permissions'] ?? []))));

    if (!$name || !$email) respond(['error' => 'กรุณากรอกชื่อและอีเมล'], 422);
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) respond(['error' => 'รูปแบบอีเมลไม่ถูกต้อง'], 422);

    // Only superadmin can set superadmin role
    if ($role === 'superadmin' && ($me['role'] ?? '') !== 'superadmin') {
        respond(['error' => 'เฉพาะ SuperAdmin เท่านั้นที่สามารถตั้งค่า SuperAdmin ได้'], 403);
    }

    // Check duplicate email (exclude self)
    $dup = $pdo->prepare("SELECT id FROM ot_admin WHERE adm_email = ? AND id != ?");
    $dup->execute([$email, $id]);
    if ($dup->fetch()) respond(['error' => 'อีเมลนี้มีอยู่ในระบบแล้ว'], 409);

    if ($pass !== '') {
        if (strlen($pass) < 6) respond(['error' => 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'], 422);
        $hashed = password_hash($pass, PASSWORD_DEFAULT);
        $pdo->prepare("UPDATE ot_admin SET adm_name=?, adm_email=?, adm_password=?, role=?, permissions=? WHERE id=?")
            ->execute([$name, $email, $hashed, $role, $perms, $id]);
    } else {
        $pdo->prepare("UPDATE ot_admin SET adm_name=?, adm_email=?, role=?, permissions=? WHERE id=?")
            ->execute([$name, $email, $role, $perms, $id]);
    }

    respond(['ok' => true]);
}

if ($method === 'DELETE') {
    // Prevent deleting the last admin
    $count = (int)$pdo->query("SELECT COUNT(*) FROM ot_admin")->fetchColumn();
    if ($count <= 1) respond(['error' => 'ไม่สามารถลบแอดมินคนสุดท้ายได้'], 403);

    // Prevent non-superadmin from deleting a superadmin
    $target = $pdo->prepare("SELECT role FROM ot_admin WHERE id = ?");
    $target->execute([$id]);
    $targetRow = $target->fetch(PDO::FETCH_ASSOC);
    if ($targetRow && $targetRow['role'] === 'superadmin' && ($me['role'] ?? '') !== 'superadmin') {
        respond(['error' => 'ไม่สามารถลบ SuperAdmin ได้'], 403);
    }

    $pdo->prepare("DELETE FROM ot_admin WHERE id = ?")->execute([$id]);
    respond(['ok' => true]);
}

respond(['error' => 'Method not allowed'], 405);
