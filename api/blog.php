<?php
require_once __DIR__ . '/_init.php';

$id = (int)($_GET['id'] ?? 0);
if ($id <= 0) { http_response_code(400); echo json_encode(['error' => 'id required']); exit; }

$stmt = $pdo->prepare(
    "SELECT b.*, bc.blogcategory_name
     FROM uttguide_blogs b
     LEFT JOIN uttguide_blogcategory bc ON b.blog_catID = bc.blogCategory_id
     WHERE b.blog_id = ? AND b.blog_status = '1'
     LIMIT 1"
);
$stmt->execute([$id]);
$row = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$row) { http_response_code(404); echo json_encode(['error' => 'not found']); exit; }

$blog = format_blog($row, $row['blogcategory_name'] ?? '');
$blog['description'] = $row['blog_description'] ?? ''; // full HTML from TinyMCE
$blog['love'] = (int)($row['blog_love'] ?? 0);

echo json_encode($blog);
