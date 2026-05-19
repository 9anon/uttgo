<?php
require_once __DIR__ . '/_init.php';

$body = json_decode(file_get_contents('php://input'), true) ?? [];
$id   = (int)($body['id']   ?? 0);
$type = $body['type'] ?? 'listing';

if ($id <= 0) { echo json_encode(['ok' => false]); exit; }

$date = date('Y-m-d');
if ($type === 'blog') {
    $pdo->prepare("UPDATE uttguide_blogs SET blog_view = blog_view + 1 WHERE blog_id = ?")->execute([$id]);
    $pdo->prepare("INSERT INTO uttguide_view_logs (post_id, post_type, viewed_date) VALUES (?, 'blog', ?)")->execute([$id, $date]);
} else {
    $pdo->prepare("UPDATE uttguide_listings SET post_view = post_view + 1 WHERE id = ?")->execute([$id]);
    $pdo->prepare("INSERT INTO uttguide_view_logs (post_id, post_type, viewed_date) VALUES (?, 'listing', ?)")->execute([$id, $date]);
}
echo json_encode(['ok' => true]);
