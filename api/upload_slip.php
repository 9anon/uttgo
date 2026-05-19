<?php
require_once __DIR__ . '/_init.php';
require_once __DIR__ . '/auth/_jwt.php';

// JWT auth fallback
$auth = get_auth_user();
if (!$auth) {
    if (!empty($_GET['_token'])) {
        $auth = jwt_decode($_GET['_token']);
    } elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $body = json_decode(file_get_contents('php://input'), true) ?? [];
        if (!empty($body['_token'])) $auth = jwt_decode($body['_token']);
    }
}
if (!$auth) {
    http_response_code(401);
    respond(['error' => 'Unauthorized'], 401);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(['error'=>'POST only'], 405);

if (!isset($_FILES['file']) || $_FILES['file']['error'] !== 0) {
    respond(['error'=>'No file uploaded'], 400);
}

$ext = strtolower(pathinfo($_FILES['file']['name'], PATHINFO_EXTENSION));
if (!in_array($ext, ['jpg','jpeg','png','webp','gif'])) {
    respond(['error'=>'Invalid file type'], 400);
}

$targetPath = __DIR__ . '/../slipImage/';
if (!file_exists($targetPath)) {
    mkdir($targetPath, 0777, true);
}

$filename = time() . '_' . uniqid() . '.' . $ext;
if (!move_uploaded_file($_FILES['file']['tmp_name'], $targetPath . $filename)) {
    respond(['error'=>'Upload failed'], 500);
}

respond(['filename' => $filename]);
