<?php
require_once __DIR__ . '/_init.php';

$amphoe_id = isset($_GET['amphoe_id']) ? (int)$_GET['amphoe_id'] : 0;
$amp = $amphoe_id ? " AND l.amphoe_id = {$amphoe_id}" : "";

$base = "FROM uttguide_listings l
         LEFT JOIN uttguide_category c ON l.cat_id = c.id
         LEFT JOIN uttguide_amphoe a ON l.amphoe_id = a.amphoe_id
         WHERE l.post_status='1' AND l.post_featured='1' AND l.post_type='0'{$amp}";

[$rows, $total] = paginate($pdo, "SELECT COUNT(*) $base", "SELECT l.*, c.category_name, a.amphoe_name $base ORDER BY l.id DESC", [], $page, $limit);

echo json_encode([
    'items'    => array_map(fn($r) => format_listing($r, $r['category_name'] ?? '', $r['amphoe_name'] ?? ''), $rows),
    'total'    => $total, 'page' => $page, 'limit' => $limit,
    'has_more' => ($page * $limit) < $total,
]);
