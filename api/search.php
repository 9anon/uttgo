<?php
require_once __DIR__ . '/_init.php';

$q = trim($_GET['q'] ?? '');
if (!$q) { echo json_encode(['items' => [], 'total' => 0, 'page' => 1, 'limit' => $limit, 'has_more' => false]); exit; }

$like = '%' . $q . '%';
$base = "FROM uttguide_listings l
         LEFT JOIN uttguide_category c ON l.cat_id = c.id
         LEFT JOIN uttguide_amphoe a ON l.amphoe_id = a.amphoe_id
         WHERE l.post_status = '1'
           AND (l.post_title LIKE :q OR l.post_description LIKE :q2 OR l.post_tel LIKE :q3)";
$params = [':q' => $like, ':q2' => $like, ':q3' => $like];

[$rows, $total] = paginate(
    $pdo,
    "SELECT COUNT(*) $base",
    "SELECT l.*, c.category_name, a.amphoe_name $base ORDER BY l.id DESC",
    $params, $page, $limit
);

// Track keyword view
if ($total > 0 && $page === 1) {
    $kw = $pdo->prepare("INSERT INTO uttguide_keywords (keyword_name, keyword_view) VALUES (?, 1) ON DUPLICATE KEY UPDATE keyword_view = keyword_view + 1");
    $kw->execute([$q]);
}

echo json_encode([
    'items'    => array_map(fn($r) => format_listing($r, $r['category_name'] ?? '', $r['amphoe_name'] ?? ''), $rows),
    'total'    => $total,
    'page'     => $page,
    'limit'    => $limit,
    'has_more' => ($page * $limit) < $total,
]);
