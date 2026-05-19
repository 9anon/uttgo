<?php
require_once __DIR__ . '/_init.php';
admin_auth();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $page  = max(1, (int)($_GET['page'] ?? 1));
    $limit = min(100, (int)($_GET['limit'] ?? 20));
    $q     = isset($_GET['q']) ? '%'.$_GET['q'].'%' : null;
    $status = $_GET['status'] ?? null;

    $where = []; $params = [];
    if ($q)      { $where[] = 'l.post_title LIKE :q'; $params[':q'] = $q; }
    if ($status !== null && $status !== '') { $where[] = 'l.post_status = :st'; $params[':st'] = $status; }
    $w = $where ? 'WHERE '.implode(' AND ', $where) : '';

    $base = "FROM uttguide_listings l
             LEFT JOIN uttguide_category c ON l.cat_id = c.id
             LEFT JOIN uttguide_amphoe a ON l.amphoe_id = a.amphoe_id $w";

    [$rows, $total] = paginate_admin($pdo,
        "SELECT COUNT(*) $base",
        "SELECT l.id, l.post_title, l.post_slug, l.post_image, l.post_status, l.post_featured, l.post_type, l.post_view, c.category_name, a.amphoe_name $base ORDER BY l.id DESC",
        $params, $page, $limit
    );

    respond([
        'items'    => array_map(fn($r) => [
            'id'       => (int)$r['id'],
            'title'    => s($r['post_title']),
            'slug'     => s((strpos($r['post_slug'], $r['id'].'-') === 0) ? substr($r['post_slug'], strlen($r['id'].'-')) : $r['post_slug']),
            'image'    => s($r['post_image']),
            'status'   => $r['post_status'],
            'featured' => $r['post_featured'] == '1',
            'official' => $r['post_type'] == '1',
            'view'     => (int)$r['post_view'],
            'cat_name' => s($r['category_name'] ?? ''),
            'amphoe'   => s($r['amphoe_name'] ?? ''),
        ], $rows),
        'total'    => $total,
        'page'     => $page,
        'has_more' => ($page * $limit) < $total,
    ]);
}

if ($method === 'POST') {
    $d = body();
    $title = trim($d['post_title'] ?? '');
    if (!$title) respond(['error'=>'Title required'], 400);
    $slug = trim($d['post_slug'] ?? '');
    if (!$slug) {
        $slug = slugify($title);
    } else {
        $slug = slugify($slug);
    }
    $stmt = $pdo->prepare(
        "INSERT INTO uttguide_listings (post_title, post_slug, cat_id, amphoe_id, post_description, post_tel, post_link, post_link_map, post_latitude, post_longitude, post_hours, post_image, post_status, post_featured, post_type, post_view, post_date)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,NOW())"
    );
    $stmt->execute([
        $title, $slug,
        (int)($d['cat_id'] ?? 0),
        (int)($d['amphoe_id'] ?? 0),
        $d['post_description'] ?? '',
        $d['post_tel'] ?? '',
        $d['post_link'] ?? '',
        $d['post_link_map'] ?? '',
        $d['post_latitude'] ?? '',
        $d['post_longitude'] ?? '',
        $d['post_hours'] ?? '',
        $d['post_image'] ?? '',
        $d['post_status'] ?? '1',
        $d['post_featured'] ?? '0',
        $d['post_type'] ?? '0',
    ]);
    $listing_id = (int)$pdo->lastInsertId();

    // Insert gallery
    if (isset($d['gallery']) && is_array($d['gallery'])) {
        $stmtImg = $pdo->prepare("INSERT INTO uttguide_listing_images (listing_id, image_name, sort_order) VALUES (?, ?, ?)");
        foreach ($d['gallery'] as $i => $img) {
            $stmtImg->execute([$listing_id, $img, $i]);
        }
    }

    respond(['id' => $listing_id], 201);
    
    // If slug is still purely Thai/empty, update it using the new ID for English share link
    $finalSlug = slugify($title, $listing_id);
    if ($finalSlug !== $slug) {
        $pdo->prepare("UPDATE uttguide_listings SET post_slug = ? WHERE id = ?")->execute([$finalSlug, $listing_id]);
    }
}
