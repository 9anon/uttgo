<?php
require_once __DIR__ . '/_init.php';

$cat_id = isset($_GET['cat_id']) ? (int)$_GET['cat_id'] : null;

$where = ["b.blog_status = '1'"];
$params = [];

if ($cat_id) {
    $where[] = 'b.blog_catID = :cat_id';
    $params[':cat_id'] = $cat_id;
}

$whereStr = implode(' AND ', $where);
$base = "FROM uttguide_blogs b
         LEFT JOIN uttguide_blogcategory bc ON b.blog_catID = bc.blogCategory_id
         WHERE {$whereStr}";

[$rows, $total] = paginate(
    $pdo,
    "SELECT COUNT(*) $base",
    "SELECT b.*, bc.blogcategory_name $base ORDER BY b.blog_featured DESC, b.blog_id DESC",
    $params, $page, $limit
);

echo json_encode([
    'items'    => array_map(fn($r) => format_blog($r, $r['blogcategory_name'] ?? ''), $rows),
    'total'    => $total,
    'page'     => $page,
    'limit'    => $limit,
    'has_more' => ($page * $limit) < $total,
]);
