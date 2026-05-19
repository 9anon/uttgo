<?php
require_once __DIR__ . '/_init.php';

$id = (int)($_GET['id'] ?? 0);
if ($id <= 0) { http_response_code(400); echo json_encode(['error' => 'id required']); exit; }

$aRow = $pdo->prepare("SELECT * FROM uttguide_amphoe WHERE amphoe_id = ? LIMIT 1");
$aRow->execute([$id]);
$amphoe = $aRow->fetch(PDO::FETCH_ASSOC);
if (!$amphoe) { http_response_code(404); echo json_encode(['error' => 'not found']); exit; }

$base = "FROM uttguide_listings l
         LEFT JOIN uttguide_category c ON l.cat_id = c.id
         WHERE l.post_status = '1' AND l.amphoe_id = :amphoe_id";
$params = [':amphoe_id' => $id];

[$rows, $total] = paginate(
    $pdo,
    "SELECT COUNT(*) $base",
    "SELECT l.*, c.category_name $base ORDER BY l.id DESC",
    $params, $page, $limit
);

echo json_encode([
    'amphoe'   => ['id' => $id, 'name' => s($amphoe['amphoe_name'])],
    'items'    => array_map(fn($r) => format_listing($r, $r['category_name'] ?? '', s($amphoe['amphoe_name'])), $rows),
    'total'    => $total,
    'page'     => $page,
    'has_more' => ($page * $limit) < $total,
]);
