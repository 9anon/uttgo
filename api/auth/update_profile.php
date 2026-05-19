<?php
require_once __DIR__ . '/../_init.php';
require_once __DIR__ . '/_jwt.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405); echo json_encode(['error' => 'Method not allowed']); exit;
}

$auth = get_auth_user();
if (!$auth) { http_response_code(401); echo json_encode(['error' => 'Unauthorized']); exit; }

$d    = json_decode(file_get_contents('php://input'), true) ?? [];
$name = trim($d['name'] ?? '');
$phone= trim($d['phone'] ?? '');
$biz  = trim($d['business_name'] ?? '');
$pass = $d['password'] ?? '';
$newpass = $d['new_password'] ?? '';
$avatar = isset($d['avatar']) ? trim($d['avatar']) : null;

if (mb_strlen($name) < 2) {
    http_response_code(422); echo json_encode(['error' => 'ชื่อต้องมีอย่างน้อย 2 ตัวอักษร']); exit;
}

// If changing password, verify current password first
if ($newpass) {
    if (strlen($newpass) < 6) {
        http_response_code(422); echo json_encode(['error' => 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร']); exit;
    }
    $chk = $pdo->prepare("SELECT password FROM uttguide_members WHERE id = ?");
    $chk->execute([$auth['sub']]);
    $row = $chk->fetch(PDO::FETCH_ASSOC);
    if (!$row || !password_verify($pass, $row['password'])) {
        http_response_code(422); echo json_encode(['error' => 'รหัสผ่านปัจจุบันไม่ถูกต้อง']); exit;
    }
    $hash = password_hash($newpass, PASSWORD_BCRYPT);
    $pdo->prepare("UPDATE uttguide_members SET password = ? WHERE id = ?")->execute([$hash, $auth['sub']]);
}

// Update name, phone, business_name and avatar
$sql = "UPDATE uttguide_members SET name = ?, phone = ?, business_name = ?";
$params = [$name, $phone ?: null, $biz ?: null];

if ($avatar !== null) {
    $sql .= ", avatar = ?";
    $params[] = $avatar ?: null;
}

$sql .= " WHERE id = ?";
$params[] = $auth['sub'];

$pdo->prepare($sql)->execute($params);

$stmt = $pdo->prepare("SELECT id, name, email, type, phone, business_name, avatar FROM uttguide_members WHERE id = ?");
$stmt->execute([$auth['sub']]);
$row = $stmt->fetch(PDO::FETCH_ASSOC);

echo json_encode([
    'ok'   => true,
    'user' => [
        'id'            => (int)$row['id'],
        'name'          => $row['name'],
        'email'         => $row['email'],
        'type'          => $row['type'],
        'phone'         => $row['phone'] ?? '',
        'business_name' => $row['business_name'] ?? '',
        'avatar'        => $row['avatar'] ?? null,
    ],
]);
