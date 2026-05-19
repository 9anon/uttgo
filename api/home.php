<?php
require_once __DIR__ . '/_init.php';

$amphoe_id = isset($_GET['amphoe_id']) ? (int)$_GET['amphoe_id'] : 0;
$amp = $amphoe_id ? " AND l.amphoe_id = {$amphoe_id}" : "";

function home_section($pdo, $cat_id, $cat_name, $amp) {
    $stmt = $pdo->query(
        "SELECT l.*, a.amphoe_name
         FROM uttguide_listings l
         LEFT JOIN uttguide_amphoe a ON l.amphoe_id = a.amphoe_id
         WHERE l.post_status = '1' AND l.cat_id = {$cat_id}{$amp}
         ORDER BY (l.post_featured = '1') DESC, l.id DESC
         LIMIT 8"
    );
    return array_map(fn($r) => format_listing($r, $cat_name, $r['amphoe_name'] ?? ''), $stmt->fetchAll(PDO::FETCH_ASSOC));
}

echo json_encode([
    'travel' => home_section($pdo, 2, 'ที่เที่ยว', $amp),
    'hotel'  => home_section($pdo, 1, 'ที่พัก', $amp),
    'food'   => home_section($pdo, 3, 'อาหาร', $amp),
]);
