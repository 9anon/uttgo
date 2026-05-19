<?php
require_once __DIR__ . '/_init.php';

$tag = trim($_GET['tag'] ?? '');
if (!$tag) { echo json_encode(['items' => [], 'total' => 0, 'page' => 1, 'limit' => $limit, 'has_more' => false]); exit; }

$base = "FROM uttguide_listings l
         LEFT JOIN uttguide_category c ON l.cat_id = c.id
         LEFT JOIN uttguide_amphoe a ON l.amphoe_id = a.amphoe_id
         JOIN uttguide_listing_keyword lk ON lk.listing_id = l.id
         JOIN uttguide_keywords k ON k.keyword_id = lk.keyword_id
         WHERE l.post_status='1' AND (k.keyword_name = :tag OR k.keyword_slug = :tag2)";
$params = [':tag' => $tag, ':tag2' => $tag];

[$rows, $total] = paginate($pdo, "SELECT COUNT(*) $base", "SELECT l.*, c.category_name, a.amphoe_name $base ORDER BY l.id DESC", $params, $page, $limit);

echo json_encode([
    'items'    => array_map(fn($r) => format_listing($r, $r['category_name'] ?? '', $r['amphoe_name'] ?? ''), $rows),
    'total'    => $total, 'page' => $page, 'limit' => $limit,
    'has_more' => ($page * $limit) < $total,
]);
