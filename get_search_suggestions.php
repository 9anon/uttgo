<?php
include("includes/db/config.php");
include("includes/db/post_functions.php");

$keyword = isset($_GET['keyword']) ? trim($_GET['keyword']) : '';

if (strlen($keyword) < 2) {
    echo json_encode([]);
    exit;
}

$suggestions = [];

// 1. Search Listings (Places, Hotels, Food)
$stmt = $pdo->prepare("SELECT post_title as title, 'listing' as type FROM uttguide_listings WHERE post_status = '1' AND post_title LIKE ? LIMIT 5");
$stmt->execute(['%' . $keyword . '%']);
while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    $suggestions[] = $row;
}

// 2. Search Blogs
$stmt = $pdo->prepare("SELECT blog_title as title, 'blog' as type FROM uttguide_blogs WHERE blog_status = '1' AND blog_title LIKE ? LIMIT 5");
$stmt->execute(['%' . $keyword . '%']);
while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    $suggestions[] = $row;
}

// 3. Search Categories (Optional but good)
$stmt = $pdo->prepare("SELECT blogcategory_name as title, 'category' as type FROM uttguide_blogcategory WHERE blogcategory_status = '1' AND blogcategory_name LIKE ? LIMIT 3");
$stmt->execute(['%' . $keyword . '%']);
while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    $suggestions[] = $row;
}

// Remove duplicates if any (case insensitive)
$unique_suggestions = [];
$titles_seen = [];
foreach ($suggestions as $s) {
    $lower_title = mb_strtolower($s['title'], 'UTF-8');
    if (!in_array($lower_title, $titles_seen)) {
        $unique_suggestions[] = $s;
        $titles_seen[] = $lower_title;
    }
}

header('Content-Type: application/json');
echo json_encode(array_slice($unique_suggestions, 0, 10));
?>
