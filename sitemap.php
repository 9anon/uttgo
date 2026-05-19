<?php
header("Content-Type: application/xml; charset=utf-8");
require_once __DIR__ . '/includes/db/config.php';

$base = rtrim(BASE_URL, '/');
$today = date('Y-m-d');

echo '<?xml version="1.0" encoding="UTF-8"?>' . PHP_EOL;
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . PHP_EOL;

// ── Helper ────────────────────────────────────────────────────────────────────
function url(string $loc, string $lastmod, string $changefreq, string $priority): string {
    return "<url>\n  <loc>" . htmlspecialchars($loc) . "</loc>\n  <lastmod>{$lastmod}</lastmod>\n  <changefreq>{$changefreq}</changefreq>\n  <priority>{$priority}</priority>\n</url>\n";
}

// ── Static pages ──────────────────────────────────────────────────────────────
$statics = [
    ['/',          '1.0', 'daily',   $today],
    ['/listings',  '0.8', 'daily',   $today],
    ['/blogs',     '0.8', 'daily',   $today],
    ['/latest',    '0.7', 'daily',   $today],
    ['/popular',   '0.7', 'weekly',  $today],
    ['/travel',    '0.8', 'weekly',  $today],
    ['/hotel',     '0.8', 'weekly',  $today],
    ['/food',      '0.8', 'weekly',  $today],
    ['/official',  '0.7', 'weekly',  $today],
    ['/featured',  '0.7', 'weekly',  $today],
    ['/maps',      '0.5', 'monthly', $today],
];
foreach ($statics as [$path, $priority, $freq, $mod]) {
    echo url($base . $path, $mod, $freq, $priority);
}

// ── Categories ────────────────────────────────────────────────────────────────
try {
    $cats = $pdo->query("SELECT category_slug FROM uttguide_category WHERE category_status = '1' ORDER BY id ASC")->fetchAll(PDO::FETCH_ASSOC);
    foreach ($cats as $row) {
        if (empty($row['category_slug'])) continue;
        echo url("{$base}/category/{$row['category_slug']}", $today, 'weekly', '0.7');
    }
} catch (Exception $e) {}

// ── Amphoes ───────────────────────────────────────────────────────────────────
try {
    $amphoes = $pdo->query("SELECT amphoe_id FROM uttguide_amphoe ORDER BY amphoe_id ASC")->fetchAll(PDO::FETCH_ASSOC);
    foreach ($amphoes as $row) {
        echo url("{$base}/amphoe/{$row['amphoe_id']}", $today, 'weekly', '0.6');
    }
} catch (Exception $e) {}

// ── Keywords / Tags ───────────────────────────────────────────────────────────
try {
    $keywords = $pdo->query("SELECT DISTINCT keyword_slug FROM uttguide_keywords WHERE keyword_slug != '' ORDER BY keyword_slug ASC")->fetchAll(PDO::FETCH_ASSOC);
    foreach ($keywords as $row) {
        echo url("{$base}/tags/{$row['keyword_slug']}", $today, 'weekly', '0.5');
    }
} catch (Exception $e) {}

// ── Listings ──────────────────────────────────────────────────────────────────
try {
    $listings = $pdo->query("SELECT id, post_slug, post_date FROM uttguide_listings WHERE post_status = '1' ORDER BY id DESC")->fetchAll(PDO::FETCH_ASSOC);
    foreach ($listings as $row) {
        $slug = $row['post_slug'];
        $prefix = $row['id'] . '-';
        if (strpos($slug, $prefix) === 0) $slug = substr($slug, strlen($prefix));
        $lastmod = !empty($row['post_date']) ? date('Y-m-d', strtotime($row['post_date'])) : $today;
        echo url("{$base}/listing/{$slug}", $lastmod, 'weekly', '0.8');
    }
} catch (Exception $e) {}

// ── Blogs ─────────────────────────────────────────────────────────────────────
try {
    $blogs = $pdo->query("SELECT blog_id, blog_date FROM uttguide_blogs WHERE blog_status = '1' ORDER BY blog_id DESC")->fetchAll(PDO::FETCH_ASSOC);
    foreach ($blogs as $row) {
        $lastmod = !empty($row['blog_date']) ? date('Y-m-d', strtotime($row['blog_date'])) : $today;
        echo url("{$base}/blog/{$row['blog_id']}", $lastmod, 'weekly', '0.7');
    }
} catch (Exception $e) {}

echo '</urlset>' . PHP_EOL;
