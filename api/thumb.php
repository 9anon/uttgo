<?php
$img = $_GET['img'] ?? '';
$w   = (int)($_GET['w'] ?? 400);

if (!$img) exit;

$sourcePath = __DIR__ . '/../postImage/' . $img;
if (!file_exists($sourcePath)) exit;

// Thumbnail directory
$thumbDir = __DIR__ . '/../postImage/thumbs/';
if (!is_dir($thumbDir)) mkdir($thumbDir, 0777, true);

$thumbPath = $thumbDir . $w . '_' . $img;

// If thumb exists and source hasn't changed, serve it
if (file_exists($thumbPath) && filemtime($thumbPath) > filemtime($sourcePath)) {
    header('Content-Type: image/jpeg');
    readfile($thumbPath);
    exit;
}

// Otherwise, create thumbnail if GD exists
if (extension_loaded('gd')) {
    $info = getimagesize($sourcePath);
    $mime = $info['mime'];
    
    switch ($mime) {
        case 'image/jpeg': $src = imagecreatefromjpeg($sourcePath); break;
        case 'image/png':  $src = imagecreatefrompng($sourcePath); break;
        case 'image/webp': $src = imagecreatefromwebp($sourcePath); break;
        default: readfile($sourcePath); exit;
    }

    $srcW = imagesx($src);
    $srcH = imagesy($src);
    $h = floor($srcH * ($w / $srcW));

    $tmp = imagecreatetruecolor($w, $h);
    
    // Handle transparency for PNG/WebP
    if ($mime == 'image/png' || $mime == 'image/webp') {
        imagealphablending($tmp, false);
        imagesavealpha($tmp, true);
        $transparent = imagecolorallocatealpha($tmp, 255, 255, 255, 127);
        imagefilledrectangle($tmp, 0, 0, $w, $h, $transparent);
    }

    imagecopyresampled($tmp, $src, 0, 0, 0, 0, $w, $h, $srcW, $srcH);

    // Save and serve
    header('Content-Type: image/jpeg');
    imagejpeg($tmp, $thumbPath, 85);
    imagejpeg($tmp, null, 85);
    
    imagedestroy($src);
    imagedestroy($tmp);
} else {
    // No GD, fallback to original
    header('Content-Type: image/jpeg');
    readfile($sourcePath);
}
