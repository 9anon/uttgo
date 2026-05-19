<?php
require_once __DIR__ . '/../includes/db/config.php';

$uri = $_SERVER['REQUEST_URI'] ?? '';
$title = "UTTGO - แนะนำที่เที่ยว ที่พัก ร้านอาหาร จังหวัดอุตรดิตถ์";
$desc = "ศูนย์รวมข้อมูลการท่องเที่ยว จังหวัดอุตรดิตถ์ ค้นหาสถานที่เที่ยว ที่พัก ร้านอาหาร และกิจกรรมน่าสนใจ";

// Detect Protocol
$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' || ($_SERVER['SERVER_PORT'] ?? 80) == 443) ? "https://" : "http://";
$host = $_SERVER['HTTP_HOST'] ?? 'www.uttgo.com';
// Use BASE_URL from config
$baseUrl = defined('BASE_URL') ? BASE_URL : ($protocol . $host . "/");
$image = $baseUrl . "img/hero-bg.jpg";
$url = $baseUrl . ltrim($uri, '/');

if (!function_exists('s')) {
    function s($v) { return htmlspecialchars(strip_tags((string)$v), ENT_QUOTES, 'UTF-8'); }
}

try {
    // 1. Check if it's a listing
    if (preg_match('/\/listing\/([^\/\?]+)/', $uri, $matches)) {
        $slug = urldecode($matches[1]);
        $stmt = $pdo->prepare("SELECT post_title, post_description, post_image FROM uttguide_listings WHERE post_slug = ? OR post_slug LIKE ? LIMIT 1");
        $stmt->execute([$slug, "%-$slug"]);
        $item = $stmt->fetch();
        if ($item) {
            $title = s($item['post_title']) . " - UTTGO";
            $raw_desc = strip_tags($item['post_description']);
            $desc = (function_exists('mb_substr')) ? mb_substr($raw_desc, 0, 160) : substr($raw_desc, 0, 160);
            $desc .= "...";
            if ($item['post_image']) {
                $image = rtrim($baseUrl, '/') . "/postImage/" . $item['post_image'];
            }
        }
    }
    // 2. Check if it's a blog
    elseif (preg_match('/\/blog\/(\d+)/', $uri, $matches)) {
        $id = (int)$matches[1];
        $stmt = $pdo->prepare("SELECT blog_title, blog_paragraph, blog_cover FROM uttguide_blogs WHERE blog_id = ? LIMIT 1");
        $stmt->execute([$id]);
        $item = $stmt->fetch();
        if ($item) {
            $title = s($item['blog_title']) . " - UTTGO";
            $raw_desc = strip_tags($item['blog_paragraph']);
            $desc = (function_exists('mb_substr')) ? mb_substr($raw_desc, 0, 160) : substr($raw_desc, 0, 160);
            $desc .= "...";
            if ($item['blog_cover']) {
                $image = rtrim($baseUrl, '/') . "/blogImage/" . $item['blog_cover'];
            }
        }
    }
} catch (Exception $e) {
    // Silently fallback to defaults on DB error
}

// Read index.html
$indexPath = __DIR__ . '/../index.html';
if (file_exists($indexPath)) {
    $html = file_get_contents($indexPath);
} else {
    die("Error: index.html not found. Please run build.");
}

// Inject Meta Tags (Prepend to <head>)
$meta = "
    <title>$title</title>
    <meta name=\"description\" content=\"$desc\">
    <link rel=\"canonical\" href=\"$url\">
    <meta property=\"og:title\" content=\"$title\">
    <meta property=\"og:description\" content=\"$desc\">
    <meta property=\"og:image\" content=\"$image\">
    <meta property=\"og:url\" content=\"$url\">
    <meta property=\"og:site_name\" content=\"UTTGO\">
    <meta property=\"og:type\" content=\"article\">
    <meta name=\"twitter:card\" content=\"summary_large_image\">
    <meta name=\"twitter:title\" content=\"$title\">
    <meta name=\"twitter:description\" content=\"$desc\">
    <meta name=\"twitter:image\" content=\"$image\">
";

// Remove existing title if any and inject new meta
$html = preg_replace('/<title>.*?<\/title>/i', '', $html);
$html = str_replace('<head>', "<head>$meta", $html);

echo $html;
