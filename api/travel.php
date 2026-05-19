<?php
require_once __DIR__ . '/_init.php';

$amphoe_id = isset($_GET['amphoe_id']) ? (int)$_GET['amphoe_id'] : 0;
$amp = $amphoe_id ? " AND l.amphoe_id = {$amphoe_id}" : "";

$pinStmt = $pdo->query(
    "SELECT l.*, a.amphoe_name FROM uttguide_listings l
     LEFT JOIN uttguide_amphoe a ON l.amphoe_id = a.amphoe_id
     WHERE l.post_status='1' AND l.cat_id='2' AND l.post_featured='1'{$amp}
     ORDER BY l.id DESC LIMIT 8"
);
$pinned = array_map(fn($r) => format_listing($r, 'ที่เที่ยว', $r['amphoe_name'] ?? ''), $pinStmt->fetchAll(PDO::FETCH_ASSOC));

$base = "FROM uttguide_listings l LEFT JOIN uttguide_amphoe a ON l.amphoe_id = a.amphoe_id
         WHERE l.post_status='1' AND l.cat_id='2' AND l.post_featured='0'{$amp}";

[$rows, $total] = paginate($pdo, "SELECT COUNT(*) $base", "SELECT l.*, a.amphoe_name $base ORDER BY l.id DESC", [], $page, $limit);

echo json_encode([
    'pinned'   => $pinned,
    'items'    => array_map(fn($r) => format_listing($r, 'ที่เที่ยว', $r['amphoe_name'] ?? ''), $rows),
    'total'    => $total,
    'page'     => $page,
    'has_more' => ($page * $limit) < $total,
]);
