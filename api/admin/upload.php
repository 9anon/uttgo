<?php
require_once __DIR__ . '/_init.php';
admin_auth();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(['error'=>'POST only'], 405);

$type = $_POST['type'] ?? 'listing'; // 'listing' | 'blog' | 'avatar'
$dir  = '../../postImage/';
if ($type === 'blog') {
    $dir = '../../blogImage/';
} elseif ($type === 'avatar') {
    $dir = '../../avatarImage/';
}

$targetPath = __DIR__ . '/' . $dir;
if (!file_exists($targetPath)) {
    mkdir($targetPath, 0777, true);
}
$dir = realpath($targetPath) . '/';

if (!isset($_FILES['file']) || $_FILES['file']['error'] !== 0) {
    respond(['error'=>'No file uploaded'], 400);
}

$ext = strtolower(pathinfo($_FILES['file']['name'], PATHINFO_EXTENSION));
if (!in_array($ext, ['jpg','jpeg','png','webp','gif'])) {
    respond(['error'=>'Invalid file type'], 400);
}

$filename = time() . '_' . uniqid() . '.' . $ext;
if (!move_uploaded_file($_FILES['file']['tmp_name'], $dir . $filename)) {
    respond(['error'=>'Upload failed'], 500);
}

respond(['filename' => $filename]);
