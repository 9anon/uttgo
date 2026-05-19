<?php
require_once __DIR__ . '/_init.php';
admin_auth();

$method = $_SERVER['REQUEST_METHOD'];
$id = (int)($_GET['id'] ?? 0);
if (!$id) respond(['error'=>'ID required'], 400);

if ($method === 'GET') {
    $stmt = $pdo->prepare("SELECT * FROM uttguide_blogs WHERE blog_id = ?");
    $stmt->execute([$id]);
    $r = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$r) respond(['error'=>'Not found'], 404);
    respond([
        'id'               => (int)$r['blog_id'],
        'blog_title'       => $r['blog_title'],
        'blog_paragraph'   => $r['blog_paragraph'] ?? '',
        'blog_description' => $r['blog_description'] ?? '',
        'blog_cover'       => $r['blog_cover'],
        'blog_catID'       => (int)$r['blog_catID'],
        'blog_featured'    => $r['blog_featured'],
        'blog_status'      => $r['blog_status'],
    ]);
}

if ($method === 'PUT') {
    $d = body();
    $title = trim($d['blog_title'] ?? '');
    if (!$title) respond(['error'=>'Title required'], 400);
    $slug = preg_replace('/[^a-z0-9\-ก-๙]/u', '-', mb_strtolower($title));
    $stmt = $pdo->prepare(
        "UPDATE uttguide_blogs SET blog_title=?, blog_slug=?, blog_catID=?, blog_paragraph=?, blog_description=?, blog_cover=?, blog_featured=?, blog_status=? WHERE blog_id=?"
    );
    $stmt->execute([
        $title, $slug,
        (int)($d['blog_catID'] ?? 0),
        $d['blog_paragraph'] ?? '',
        $d['blog_description'] ?? '',
        $d['blog_cover'] ?? '',
        $d['blog_featured'] ?? '0',
        $d['blog_status'] ?? '1',
        $id,
    ]);
    respond(['ok' => true]);
}

if ($method === 'DELETE') {
    $stmt = $pdo->prepare("SELECT blog_cover FROM uttguide_blogs WHERE blog_id = ?");
    $stmt->execute([$id]);
    $r = $stmt->fetch();
    if ($r && $r['blog_cover']) {
        $img = __DIR__ . '/../../blogImage/' . $r['blog_cover'];
        if (file_exists($img)) @unlink($img);
    }
    $pdo->prepare("DELETE FROM uttguide_blogs WHERE blog_id = ?")->execute([$id]);
    respond(['ok' => true]);
}
