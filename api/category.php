<?php
require_once __DIR__ . '/_init.php';

$slug = trim($_GET['slug'] ?? '');
if (!$slug) { http_response_code(400); echo json_encode(['error' => 'slug required']); exit; }

$cat = $pdo->prepare("SELECT * FROM uttguide_category WHERE category_slug = ? AND category_status = '1' LIMIT 1");
$cat->execute([$slug]);
$catRow = $cat->fetch(PDO::FETCH_ASSOC);
if (!$catRow) { http_response_code(404); echo json_encode(['error' => 'not found']); exit; }

$catId = (int)$catRow['id'];
$base  = "FROM uttguide_listings l LEFT JOIN uttguide_amphoe a ON l.amphoe_id = a.amphoe_id
          WHERE l.post_status = '1' AND l.cat_id = :cat_id";
$params = [':cat_id' => $catId];

[$rows, $total] = paginate(
    $pdo,
    "SELECT COUNT(*) $base",
    "SELECT l.*, a.amphoe_name $base ORDER BY l.id DESC",
    $params, $page, $limit
);

echo json_encode([
    'category' => [
        'id'      => $catId,
        'name'    => s($catRow['category_name']),
        'slug'    => s($catRow['category_slug']),
        'bgcolor' => s($catRow['category_bgcolor'] ?? ''),
        'icon'    => s($catRow['category_icon'] ?? ''),
    ],
    'items'    => array_map(fn($r) => format_listing($r, s($catRow['category_name']), $r['amphoe_name'] ?? ''), $rows),
    'total'    => $total,
    'page'     => $page,
    'has_more' => ($page * $limit) < $total,
]);
