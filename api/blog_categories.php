<?php
require_once __DIR__ . '/_init.php';

$stmt = $pdo->query(
    "SELECT bc.blogCategory_id, bc.blogcategory_name, bc.blogCategory_slug,
            COUNT(b.blog_id) as count
     FROM uttguide_blogcategory bc
     LEFT JOIN uttguide_blogs b ON b.blog_catID = bc.blogCategory_id AND b.blog_status = '1'
     WHERE bc.blogcategory_status = '1'
     GROUP BY bc.blogCategory_id
     ORDER BY bc.blogcategory_order ASC, bc.blogCategory_id ASC"
);

echo json_encode(array_map(fn($r) => [
    'id'    => (int)$r['blogCategory_id'],
    'name'  => s($r['blogcategory_name']),
    'slug'  => s($r['blogCategory_slug'] ?? ''),
    'count' => (int)$r['count'],
], $stmt->fetchAll(PDO::FETCH_ASSOC)));
