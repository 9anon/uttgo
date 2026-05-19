<?php
require_once __DIR__ . '/_init.php';

$stmt = $pdo->query(
    "SELECT c.id, c.category_name, c.category_slug, c.category_bgcolor, c.category_icon,
            COUNT(l.id) as count
     FROM uttguide_category c
     LEFT JOIN uttguide_listings l ON l.cat_id = c.id AND l.post_status = '1'
     WHERE c.category_status = '1'
     GROUP BY c.id
     ORDER BY c.category_order ASC, c.id ASC"
);

$cats = array_map(fn($r) => [
    'id'      => (int)$r['id'],
    'name'    => s($r['category_name']),
    'slug'    => s($r['category_slug']),
    'bgcolor' => s($r['category_bgcolor'] ?? ''),
    'icon'    => s($r['category_icon'] ?? ''),
    'count'   => (int)$r['count'],
], $stmt->fetchAll(PDO::FETCH_ASSOC));

echo json_encode($cats);
