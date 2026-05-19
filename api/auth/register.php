<?php
require_once __DIR__ . '/../_init.php';
require_once __DIR__ . '/_jwt.php';

// Create members table if not exists
$pdo->exec("CREATE TABLE IF NOT EXISTS uttguide_members (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100)                        NOT NULL,
    email         VARCHAR(150)                        NOT NULL UNIQUE,
    password      VARCHAR(255)                        NOT NULL,
    type          ENUM('general','business')          NOT NULL DEFAULT 'general',
    phone         VARCHAR(20)                         DEFAULT NULL,
    business_name VARCHAR(150)                        DEFAULT NULL,
    avatar        VARCHAR(255)                        DEFAULT NULL,
    status        ENUM('active','pending','banned')   NOT NULL DEFAULT 'active',
    created_at    TIMESTAMP                           DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP                           DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405); echo json_encode(['error' => 'Method not allowed']); exit;
}

$d    = json_decode(file_get_contents('php://input'), true) ?? [];
$name = trim($d['name'] ?? '');
$email= trim($d['email'] ?? '');
$pass = $d['password'] ?? '';
$type = $d['type'] ?? 'general';
$phone= trim($d['phone'] ?? '');
$biz  = trim($d['business_name'] ?? '');

// Validate
$errors = [];
if (mb_strlen($name) < 2)  $errors[] = 'ชื่อต้องมีอย่างน้อย 2 ตัวอักษร';
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'รูปแบบอีเมลไม่ถูกต้อง';
if (strlen($pass) < 6)     $errors[] = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร';
if (!in_array($type, ['general','business'], true)) $errors[] = 'ประเภทสมาชิกไม่ถูกต้อง';
if ($type === 'business' && mb_strlen($biz) < 2) $errors[] = 'กรุณาระบุชื่อร้าน/ธุรกิจ';

if ($errors) {
    http_response_code(422);
    echo json_encode(['error' => implode(', ', $errors)]);
    exit;
}

// Check duplicate email
$chk = $pdo->prepare("SELECT id FROM uttguide_members WHERE email = ?");
$chk->execute([$email]);
if ($chk->fetch()) {
    http_response_code(409);
    echo json_encode(['error' => 'อีเมลนี้ถูกใช้งานแล้ว']);
    exit;
}

$hash = password_hash($pass, PASSWORD_BCRYPT);
$ins  = $pdo->prepare("INSERT INTO uttguide_members (name, email, password, type, phone, business_name) VALUES (?,?,?,?,?,?)");
$ins->execute([$name, $email, $hash, $type, $phone ?: null, $biz ?: null]);
$id = (int)$pdo->lastInsertId();

$user = ['id' => $id, 'email' => $email, 'name' => $name, 'type' => $type];
echo json_encode([
    'token' => make_token($user),
    'user'  => ['id' => $id, 'name' => $name, 'email' => $email, 'type' => $type,
                'phone' => $phone, 'business_name' => $biz, 'avatar' => null],
]);
