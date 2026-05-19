<?php
require_once __DIR__ . '/_init.php';
admin_auth();

$todayStr = date('Y-m-d');
$yesterdayStr = date('Y-m-d', strtotime('-1 day'));
$thisMonthStr = date('Y-m');
$thisYearStr = date('Y');

// 1. Fetch overall counts
$totalAll = (int)$pdo->query("SELECT COUNT(*) FROM uttguide_view_logs")->fetchColumn();
$totalListings = (int)$pdo->query("SELECT COUNT(*) FROM uttguide_view_logs WHERE post_type='listing'")->fetchColumn();
$totalBlogs = (int)$pdo->query("SELECT COUNT(*) FROM uttguide_view_logs WHERE post_type='blog'")->fetchColumn();

$today = (int)$pdo->query("SELECT COUNT(*) FROM uttguide_view_logs WHERE viewed_date = '$todayStr'")->fetchColumn();
$yesterday = (int)$pdo->query("SELECT COUNT(*) FROM uttguide_view_logs WHERE viewed_date = '$yesterdayStr'")->fetchColumn();
$thisMonth = (int)$pdo->query("SELECT COUNT(*) FROM uttguide_view_logs WHERE DATE_FORMAT(viewed_date, '%Y-%m') = '$thisMonthStr'")->fetchColumn();
$thisYear = (int)$pdo->query("SELECT COUNT(*) FROM uttguide_view_logs WHERE DATE_FORMAT(viewed_date, '%Y') = '$thisYearStr'")->fetchColumn();

// 2. Daily stats (last 30 days) - ensure no gaps
$dailyData = [];
for ($i = 29; $i >= 0; $i--) {
    $d = date('Y-m-d', strtotime("-$i days"));
    $dailyData[$d] = 0;
}

$stmtDaily = $pdo->query(
    "SELECT viewed_date, COUNT(*) as cnt 
     FROM uttguide_view_logs 
     WHERE viewed_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) 
     GROUP BY viewed_date"
)->fetchAll(PDO::FETCH_ASSOC);

foreach ($stmtDaily as $row) {
    $dailyData[$row['viewed_date']] = (int)$row['cnt'];
}

$dailyFormatted = [];
foreach ($dailyData as $date => $count) {
    $dailyFormatted[] = [
        'label' => date('d M', strtotime($date)), // e.g. 17 May
        'date'  => $date,
        'count' => $count
    ];
}

// 3. Monthly stats (last 12 months) - ensure no gaps
$monthlyData = [];
for ($i = 11; $i >= 0; $i--) {
    $m = date('Y-m', strtotime("-$i months"));
    $monthlyData[$m] = 0;
}

$stmtMonthly = $pdo->query(
    "SELECT DATE_FORMAT(viewed_date, '%Y-%m') as ym, COUNT(*) as cnt 
     FROM uttguide_view_logs 
     WHERE viewed_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH) 
     GROUP BY DATE_FORMAT(viewed_date, '%Y-%m')"
)->fetchAll(PDO::FETCH_ASSOC);

foreach ($stmtMonthly as $row) {
    $monthlyData[$row['ym']] = (int)$row['cnt'];
}

$monthlyFormatted = [];
foreach ($monthlyData as $ym => $count) {
    $monthlyFormatted[] = [
        'label' => date('M Y', strtotime($ym . '-01')), // e.g. May 2026
        'ym'    => $ym,
        'count' => $count
    ];
}

// 4. Yearly stats
$stmtYearly = $pdo->query(
    "SELECT DATE_FORMAT(viewed_date, '%Y') as y, COUNT(*) as cnt 
     FROM uttguide_view_logs 
     GROUP BY DATE_FORMAT(viewed_date, '%Y') 
     ORDER BY y ASC"
)->fetchAll(PDO::FETCH_ASSOC);

$yearlyFormatted = [];
foreach ($stmtYearly as $row) {
    $yearlyFormatted[] = [
        'label' => $row['y'],
        'count' => (int)$row['cnt']
    ];
}

// 5. Top 5 listings & blogs
$topListings = $pdo->query(
    "SELECT l.id, l.post_title, COUNT(v.id) as cnt
     FROM uttguide_listings l
     LEFT JOIN uttguide_view_logs v ON l.id = v.post_id AND v.post_type = 'listing'
     WHERE l.post_status = '1'
     GROUP BY l.id
     ORDER BY cnt DESC
     LIMIT 5"
)->fetchAll(PDO::FETCH_ASSOC);

$topBlogs = $pdo->query(
    "SELECT b.blog_id as id, b.blog_title as title, COUNT(v.id) as cnt
     FROM uttguide_blogs b
     LEFT JOIN uttguide_view_logs v ON b.blog_id = v.post_id AND v.post_type = 'blog'
     WHERE b.blog_status = '1'
     GROUP BY b.blog_id
     ORDER BY cnt DESC
     LIMIT 5"
)->fetchAll(PDO::FETCH_ASSOC);

respond([
    'totals' => [
        'all'      => $totalAll,
        'listings' => $totalListings,
        'blogs'    => $totalBlogs,
        'today'    => $today,
        'yesterday'=> $yesterday,
        'month'    => $thisMonth,
        'year'     => $thisYear,
    ],
    'counts' => [
        'listings_active' => (int)$pdo->query("SELECT COUNT(*) FROM uttguide_listings WHERE post_status='1'")->fetchColumn(),
        'listings_all'    => (int)$pdo->query("SELECT COUNT(*) FROM uttguide_listings")->fetchColumn(),
        'blogs_active'    => (int)$pdo->query("SELECT COUNT(*) FROM uttguide_blogs WHERE blog_status='1'")->fetchColumn(),
        'blogs_all'       => (int)$pdo->query("SELECT COUNT(*) FROM uttguide_blogs")->fetchColumn(),
        'members_active'  => (int)$pdo->query("SELECT COUNT(*) FROM uttguide_members WHERE status=1")->fetchColumn(),
        'members_all'     => (int)$pdo->query("SELECT COUNT(*) FROM uttguide_members")->fetchColumn(),
    ],
    'daily'    => $dailyFormatted,
    'monthly'  => $monthlyFormatted,
    'yearly'   => $yearlyFormatted,
    'top_listings' => array_map(fn($r) => ['id'=>(int)$r['id'], 'title'=>s($r['post_title']), 'count'=>(int)$r['cnt']], $topListings),
    'top_blogs'    => array_map(fn($r) => ['id'=>(int)$r['id'], 'title'=>s($r['title']), 'count'=>(int)$r['cnt']], $topBlogs),
]);
