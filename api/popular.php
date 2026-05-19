<?php
require_once __DIR__ . '/_init.php';

$amphoe_id = isset($_GET['amphoe_id']) ? (int)$_GET['amphoe_id'] : 0;
$amp = $amphoe_id ? " AND l.amphoe_id = {$amphoe_id}" : "";

$sql = "
    (SELECT 'listing' as type, l.id, l.post_title as title, l.post_slug as slug,
            l.post_image as image, l.post_view as view_count, l.post_featured as featured,
            a.amphoe_name
     FROM uttguide_listings l
     LEFT JOIN uttguide_amphoe a ON l.amphoe_id = a.amphoe_id
     WHERE l.post_status = '1'{$amp})
    UNION ALL
    (SELECT 'blog' as type, b.blog_id, b.blog_title, '' as slug,
            b.blog_cover as image, b.blog_view as view_count, b.blog_featured as featured,
            '' as amphoe_name
     FROM uttguide_blogs b
     WHERE b.blog_status = '1')
    ORDER BY view_count DESC
    LIMIT 50
";

$rows = $pdo->query($sql)->fetchAll(PDO::FETCH_ASSOC);
$items = [];
foreach ($rows as $i => $r) {
    $slug = s($r['slug']);
    if ($r['type'] === 'listing') {
        $id_prefix = $r['id'] . '-';
        if (strpos($slug, $id_prefix) === 0) {
            $slug = substr($slug, strlen($id_prefix));
        }
    }

    $items[] = [
        'rank'        => $i + 1,
        'type'        => $r['type'],
        'id'          => (int)$r['id'],
        'title'       => s($r['title']),
        'slug'        => $slug,
        'image'       => s($r['image']),
        'view'        => (int)$r['view_count'],
        'featured'    => $r['featured'] == '1',
        'amphoe_name' => s($r['amphoe_name']),
    ];
}

echo json_encode(['items' => $items]);
