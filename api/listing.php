<?php
require_once __DIR__ . '/_init.php';

$id_slug = $_GET['id'] ?? '';
$is_numeric = is_numeric($id_slug) && (int)$id_slug > 0;

if ($is_numeric) {
    $where = "l.id = ?";
    $params = [$id_slug];
} else {
    // Search for the exact slug OR the legacy {id}-slug format
    $where = "l.post_slug = ? OR l.post_slug LIKE ?";
    $params = [$id_slug, "%-$id_slug"];
}

if (!$id_slug) { http_response_code(400); echo json_encode(['error' => 'id or slug required']); exit; }

$stmt = $pdo->prepare(
    "SELECT l.*, c.category_name, a.amphoe_name
     FROM uttguide_listings l
     LEFT JOIN uttguide_category c ON l.cat_id = c.id
     LEFT JOIN uttguide_amphoe a ON l.amphoe_id = a.amphoe_id
     WHERE $where AND l.post_status = '1'
     LIMIT 1"
);
$stmt->execute($params);
$row = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$row) { http_response_code(404); echo json_encode(['error' => 'not found']); exit; }

$id = (int)$row['id']; // Use actual ID for keywords and gallery
$listing = format_listing($row, $row['category_name'] ?? '', $row['amphoe_name'] ?? '');

// Include full description HTML (not stripped)
$listing['description_html'] = $row['post_description'] ?? '';

// Keywords
$kw = $pdo->prepare(
    "SELECT k.keyword_name, k.keyword_slug
     FROM uttguide_keywords k
     JOIN uttguide_listing_keyword lk ON lk.keyword_id = k.keyword_id
     WHERE lk.listing_id = ?"
);
$kw->execute([$id]);
$listing['keywords'] = array_map(fn($r) => ['name' => s($r['keyword_name']), 'slug' => s($r['keyword_slug'] ?? $r['keyword_name'])], $kw->fetchAll(PDO::FETCH_ASSOC));

// Additional Images
$imgs = $pdo->prepare("SELECT image_name FROM uttguide_listing_images WHERE listing_id = ? ORDER BY sort_order ASC");
$imgs->execute([$id]);
$listing['gallery'] = array_map(fn($r) => $r['image_name'], $imgs->fetchAll(PDO::FETCH_ASSOC));

echo json_encode($listing);
