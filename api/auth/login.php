<?php
require_once __DIR__ . '/../_init.php';
require_once __DIR__ . '/_jwt.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405); echo json_encode(['error' => 'Method not allowed']); exit;
}

$d     = json_decode(file_get_contents('php://input'), true) ?? [];
$email = trim($d['email'] ?? '');
$pass  = $d['password'] ?? '';

if (!$email || !$pass) {
    http_response_code(422);
    echo json_encode(['error' => 'กรุณากรอกอีเมลและรหัสผ่าน']);
    exit;
}

$stmt = $pdo->prepare("SELECT * FROM uttguide_members WHERE email = ? LIMIT 1");
$stmt->execute([$email]);
$row = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$row || !password_verify($pass, $row['password'])) {
    http_response_code(401);
    echo json_encode(['error' => 'อีเมลหรือรหัสผ่านไม่ถูกต้อง']);
    exit;
}

if ($row['status'] === 'banned') {
    http_response_code(403);
    echo json_encode(['error' => 'บัญชีนี้ถูกระงับการใช้งาน']);
    exit;
}

$expireDays = (int)($pdo->query("SELECT setting_value FROM uttguide_settings WHERE setting_key='session_expire_user' LIMIT 1")->fetchColumn() ?: 30);
$expireSecs = max(1, $expireDays) * 86400;

$user = ['id' => (int)$row['id'], 'email' => $row['email'], 'name' => $row['name'], 'type' => $row['type']];
echo json_encode([
    'token' => make_token($user, $expireSecs),
    'user'  => [
        'id'            => (int)$row['id'],
        'name'          => $row['name'],
        'email'         => $row['email'],
        'type'          => $row['type'],
        'phone'         => $row['phone'] ?? '',
        'business_name' => $row['business_name'] ?? '',
        'avatar'        => $row['avatar'] ?? null,
    ],
]);
