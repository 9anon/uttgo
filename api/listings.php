<?php
require_once __DIR__ . '/_init.php';

$cat_id    = isset($_GET['cat_id'])    ? (int)$_GET['cat_id']    : null;
$amphoe_id = isset($_GET['amphoe_id']) ? (int)$_GET['amphoe_id'] : null;

$where = ["l.post_status = '1'"];
$params = [];

if ($cat_id) {
    $where[] = 'l.cat_id = :cat_id';
    $params[':cat_id'] = $cat_id;
}
if ($amphoe_id) {
    $where[] = 'l.amphoe_id = :amphoe_id';
    $params[':amphoe_id'] = $amphoe_id;
}

$whereStr = implode(' AND ', $where);
$base = "FROM uttguide_listings l
         LEFT JOIN uttguide_category c ON l.cat_id = c.id
         LEFT JOIN uttguide_amphoe a ON l.amphoe_id = a.amphoe_id
         WHERE {$whereStr}";

[$rows, $total] = paginate(
    $pdo,
    "SELECT COUNT(*) $base",
    "SELECT l.*, c.category_name, a.amphoe_name $base ORDER BY l.id DESC",
    $params, $page, $limit
);

echo json_encode([
    'items'    => array_map(fn($r) => format_listing($r, $r['category_name'] ?? '', $r['amphoe_name'] ?? ''), $rows),
    'total'    => $total,
    'page'     => $page,
    'limit'    => $limit,
    'has_more' => ($page * $limit) < $total,
]);
