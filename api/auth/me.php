<?php
require_once __DIR__ . '/../_init.php';
require_once __DIR__ . '/_jwt.php';

$auth = get_auth_user();
if (!$auth && !empty($_GET['_token'])) $auth = jwt_decode($_GET['_token']);
if (!$auth) { http_response_code(401); echo json_encode(['error' => 'Unauthorized']); exit; }

$stmt = $pdo->prepare("SELECT id, name, email, type, phone, business_name, avatar, status, created_at FROM uttguide_members WHERE id = ? LIMIT 1");
$stmt->execute([$auth['sub']]);
$row = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$row || $row['status'] === 'banned') {
    http_response_code(401); echo json_encode(['error' => 'Unauthorized']); exit;
}

echo json_encode([
    'id'            => (int)$row['id'],
    'name'          => $row['name'],
    'email'         => $row['email'],
    'type'          => $row['type'],
    'phone'         => $row['phone'] ?? '',
    'business_name' => $row['business_name'] ?? '',
    'avatar'        => $row['avatar'] ?? null,
    'created_at'    => $row['created_at'],
]);
