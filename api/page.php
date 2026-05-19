<?php
require_once __DIR__ . '/_init.php';

$slug = trim($_GET['slug'] ?? '');
if (!$slug) { http_response_code(400); echo json_encode(['error' => 'slug required']); exit; }

$stmt = $pdo->prepare("SELECT * FROM ot_admin_pages WHERE page_slug = ? AND page_status = '1' LIMIT 1");
$stmt->execute([$slug]);
$row = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$row) { http_response_code(404); echo json_encode(['error' => 'not found']); exit; }

echo json_encode([
    'title'   => s($row['page_title']),
    'content' => $row['page_content'] ?? '',
]);
