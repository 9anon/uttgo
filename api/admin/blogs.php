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
    if ($q)      { $where[] = 'b.blog_title LIKE :q'; $params[':q'] = $q; }
    if ($status !== null && $status !== '') { $where[] = 'b.blog_status = :st'; $params[':st'] = $status; }
    $w = $where ? 'WHERE '.implode(' AND ', $where) : '';

    $base = "FROM uttguide_blogs b LEFT JOIN uttguide_blogcategory bc ON b.blog_catID = bc.blogCategory_id $w";

    [$rows, $total] = paginate_admin($pdo,
        "SELECT COUNT(*) $base",
        "SELECT b.blog_id, b.blog_title, b.blog_cover, b.blog_status, b.blog_featured, b.blog_view, b.blog_datetime, bc.blogcategory_name as cat_name $base ORDER BY b.blog_id DESC",
        $params, $page, $limit
    );

    respond([
        'items'    => array_map(fn($r) => [
            'id'       => (int)$r['blog_id'],
            'title'    => s($r['blog_title']),
            'cover'    => s($r['blog_cover']),
            'status'   => $r['blog_status'],
            'featured' => $r['blog_featured'] == '1',
            'view'     => (int)$r['blog_view'],
            'date'     => $r['blog_datetime'] ?? '',
            'cat_name' => s($r['cat_name'] ?? ''),
        ], $rows),
        'total'    => $total,
        'page'     => $page,
        'has_more' => ($page * $limit) < $total,
    ]);
}

if ($method === 'POST') {
    $d = body();
    $title = trim($d['blog_title'] ?? '');
    if (!$title) respond(['error'=>'Title required'], 400);
    $slug = preg_replace('/[^a-z0-9\-ก-๙]/u', '-', mb_strtolower($title));
    $stmt = $pdo->prepare(
        "INSERT INTO uttguide_blogs (blog_title, blog_slug, blog_catID, blog_paragraph, blog_description, blog_cover, blog_featured, blog_status, blog_datetime, blog_view)
         VALUES (?,?,?,?,?,?,?,?,NOW(),0)"
    );
    $stmt->execute([
        $title, $slug,
        (int)($d['blog_catID'] ?? 0),
        $d['blog_paragraph'] ?? '',
        $d['blog_description'] ?? '',
        $d['blog_cover'] ?? '',
        $d['blog_featured'] ?? '0',
        $d['blog_status'] ?? '1',
    ]);
    respond(['id' => (int)$pdo->lastInsertId()], 201);
}
