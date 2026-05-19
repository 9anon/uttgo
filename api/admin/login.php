<?php
require_once __DIR__ . '/_init.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(['error'=>'Method not allowed'], 405);

$b = body();
$email    = trim($b['email'] ?? '');
$password = $b['password'] ?? '';

if (!$email || !$password) respond(['error'=>'Email and password required'], 400);

$stmt = $pdo->prepare("SELECT * FROM ot_admin WHERE adm_email = ?");
$stmt->execute([$email]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user || !password_verify($password, htmlspecialchars_decode(strip_tags($user['adm_password'])))) {
    respond(['error'=>'Invalid credentials'], 401);
}

$expireDays = (int)($pdo->query("SELECT setting_value FROM uttguide_settings WHERE setting_key='session_expire_admin' LIMIT 1")->fetchColumn() ?: 7);
$expireSecs = max(1, $expireDays) * 86400;

$role        = $user['role'] ?? 'admin';
$permissions = json_decode($user['permissions'] ?? '[]', true) ?: [];

$token = jwt_create([
    'sub'         => $user['adm_email'],
    'name'        => $user['adm_name'] ?? 'Admin',
    'role'        => $role,
    'permissions' => $permissions,
    'iat'         => time(),
    'exp'         => time() + $expireSecs,
]);

respond([
    'token'       => $token,
    'name'        => s($user['adm_name'] ?? 'Admin'),
    'role'        => $role,
    'permissions' => $permissions,
]);
