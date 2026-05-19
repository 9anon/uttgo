<?php
require_once __DIR__ . '/_init.php';
admin_auth();

$id = max(1, (int)($_GET['id'] ?? 0));
if (!$id) respond(['error'=>'ID required'], 400);

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->prepare("SELECT * FROM uttguide_members WHERE id = ?");
    $stmt->execute([$id]);
    $r = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$r) respond(['error'=>'Not found'], 404);
    respond([
        'id'            => (int)$r['id'],
        'name'          => $r['name'],
        'email'         => $r['email'],
        'type'          => $r['type'],
        'phone'         => $r['phone'] ?? '',
        'business_name' => $r['business_name'] ?? '',
        'avatar'        => $r['avatar'] ?? '',
        'status'        => $r['status'],
        'created_at'    => $r['created_at'],
    ]);
}

if ($method === 'PUT') {
    $d = body();
    $name = trim($d['name'] ?? '');
    $email = trim($d['email'] ?? '');
    if (!$name || !$email) respond(['error'=>'Name and email required'], 400);

    // Check if email already registered by another user
    $chk = $pdo->prepare("SELECT id FROM uttguide_members WHERE email = ? AND id != ?");
    $chk->execute([$email, $id]);
    if ($chk->fetch()) respond(['error'=>'Email already in use'], 400);

    // Build update query
    $sql = "UPDATE uttguide_members SET name=?, email=?, type=?, phone=?, business_name=?, avatar=?, status=?, updated_at=NOW()";
    $params = [
        $name, $email,
        $d['type'] ?? 'general',
        $d['phone'] ?? '',
        $d['business_name'] ?? '',
        $d['avatar'] ?? '',
        $d['status'] ?? 'active',
    ];

    // Password update if filled
    $password = trim($d['password'] ?? '');
    if ($password) {
        $sql .= ", password=?";
        $params[] = password_hash($password, PASSWORD_DEFAULT);
    }

    $sql .= " WHERE id=?";
    $params[] = $id;

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    respond(['success'=>true]);
}

if ($method === 'DELETE') {
    // Delete member
    $stmt = $pdo->prepare("DELETE FROM uttguide_members WHERE id = ?");
    $stmt->execute([$id]);
    respond(['success'=>true]);
}
