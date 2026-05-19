<?php
require_once __DIR__ . '/../_init.php';
require_once __DIR__ . '/_jwt.php';

$auth = get_auth_user();
if (!$auth && !empty($_GET['_token'])) $auth = jwt_decode($_GET['_token']);
if (!$auth) { http_response_code(401); echo json_encode(['error' => 'Unauthorized']); exit; }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405); echo json_encode(['error'=>'POST only']); exit;
}

if (!isset($_FILES['file']) || $_FILES['file']['error'] !== 0) {
    http_response_code(400); echo json_encode(['error'=>'No file uploaded']); exit;
}

$ext = strtolower(pathinfo($_FILES['file']['name'], PATHINFO_EXTENSION));
if (!in_array($ext, ['jpg','jpeg','png','webp','gif'])) {
    http_response_code(400); echo json_encode(['error'=>'Invalid file type']); exit;
}

$dir = '../../avatarImage/';
$targetPath = __DIR__ . '/' . $dir;
if (!file_exists($targetPath)) {
    mkdir($targetPath, 0777, true);
}
$dir = realpath($targetPath) . '/';

$filename = 'usr_' . $auth['sub'] . '_' . time() . '_' . uniqid() . '.' . $ext;
if (!move_uploaded_file($_FILES['file']['tmp_name'], $dir . $filename)) {
    http_response_code(500); echo json_encode(['error'=>'Upload failed']); exit;
}

echo json_encode(['filename' => $filename]);
