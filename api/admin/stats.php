<?php
require_once __DIR__ . '/_init.php';
admin_auth();

$topListings = $pdo->query(
    "SELECT id, post_title, post_view FROM uttguide_listings WHERE post_status='1' ORDER BY post_view DESC LIMIT 5"
)->fetchAll(PDO::FETCH_ASSOC);

respond([
    'listings_active' => (int)$pdo->query("SELECT COUNT(*) FROM uttguide_listings WHERE post_status='1'")->fetchColumn(),
    'listings_all'    => (int)$pdo->query("SELECT COUNT(*) FROM uttguide_listings")->fetchColumn(),
    'blogs_active'    => (int)$pdo->query("SELECT COUNT(*) FROM uttguide_blogs WHERE blog_status='1'")->fetchColumn(),
    'blogs_all'       => (int)$pdo->query("SELECT COUNT(*) FROM uttguide_blogs")->fetchColumn(),
    'categories'      => (int)$pdo->query("SELECT COUNT(*) FROM uttguide_category WHERE category_status='1'")->fetchColumn(),
    'views_total'     => (int)$pdo->query("SELECT COALESCE(SUM(post_view),0) FROM uttguide_listings")->fetchColumn(),
    'top_listings'    => array_map(fn($r) => ['id'=>(int)$r['id'], 'title'=>s($r['post_title']), 'view'=>(int)$r['post_view']], $topListings),
]);
