<?php
header('Content-Type: application/json; charset=UTF-8');

// Dev CORS — allow any localhost origin and port
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (preg_match('/^http:\/\/localhost(:\d+)?$/', $origin)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
}
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(0); }

require_once __DIR__ . '/../includes/db/config.php';

// Auto-migration for post_hours and listing_images
try {
    $stmt = $pdo->query("SHOW COLUMNS FROM uttguide_listings LIKE 'post_hours'");
    if (!$stmt->fetch()) {
        $pdo->exec("ALTER TABLE uttguide_listings ADD COLUMN post_hours VARCHAR(255) DEFAULT NULL AFTER post_link");
    }
    
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS uttguide_listing_images (
            id INT AUTO_INCREMENT PRIMARY KEY,
            listing_id INT NOT NULL,
            image_name VARCHAR(255) NOT NULL,
            sort_order INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");
} catch (Exception $e) {}

// Thai month names
$THAI_MONTHS = ['', 'มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน',
                'กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];

function thai_date_str($dateStr) {
    global $THAI_MONTHS;
    if (!$dateStr) return '';
    $ts = strtotime($dateStr);
    if (!$ts) return '';
    $d = (int)date('j', $ts);
    $m = (int)date('n', $ts);
    $y = (int)date('Y', $ts) + 543;
    return "{$d} {$THAI_MONTHS[$m]} {$y}";
}

function slugify($text, $fallbackId = null) {
    // 1. Try to extract English/Numeric characters first
    $englishPart = preg_replace('/[^a-z0-9\-]/', '-', mb_strtolower(trim($text)));
    $englishPart = preg_replace('/-+/', '-', trim($englishPart, '-'));
    
    // 2. If we have a decent English slug, use it
    if (strlen($englishPart) >= 3) {
        return $englishPart;
    }
    
    // 3. If it's too short or purely Thai, use the ID as fallback (if provided)
    if ($fallbackId) {
        return "post-" . $fallbackId;
    }
    
    // 4. Last resort: Keep Thai if no ID available
    $thaiPart = preg_replace('/[^a-z0-9\-ก-๙]/u', '-', mb_strtolower(trim($text)));
    return trim(preg_replace('/-+/', '-', $thaiPart), '-');
}

function s($val) { return htmlspecialchars(strip_tags((string)$val), ENT_QUOTES, 'UTF-8'); }

function format_listing($row, $cat_name = '', $amphoe_name = '') {
    $raw_slug = $row['post_slug'] ?? '';
    $id_prefix = $row['id'] . '-';
    $clean_slug = (strpos($raw_slug, $id_prefix) === 0) ? substr($raw_slug, strlen($id_prefix)) : $raw_slug;

    return [
        'id'          => (int)$row['id'],
        'title'       => s($row['post_title'] ?? ''),
        'slug'        => s($clean_slug),
        'image'       => s($row['post_image']),
        'description' => s($row['post_description']),
        'cat_id'      => (int)$row['cat_id'],
        'cat_name'    => $cat_name ? s($cat_name) : '',
        'amphoe_id'   => (int)($row['amphoe_id'] ?? 0),
        'amphoe_name' => $amphoe_name ? s($amphoe_name) : '',
        'featured'    => $row['post_featured'] == '1',
        'official'    => $row['post_type'] == '1',
        'view'        => (int)$row['post_view'],
        'love'        => (int)($row['post_love'] ?? 0),
        'tel'         => s($row['post_tel'] ?? ''),
        'link'        => s($row['post_link'] ?? ''),
        'link_map'    => s($row['post_link_map'] ?? ''),
        'latitude'    => s($row['post_latitude'] ?? ''),
        'longitude'   => s($row['post_longitude'] ?? ''),
        'hours'       => s($row['post_hours'] ?? ''),
        'date'        => thai_date_str($row['post_date'] ?? ''),
    ];
}

function format_blog($row, $cat_name = '') {
    return [
        'id'        => (int)$row['blog_id'],
        'title'     => s($row['blog_title']),
        'paragraph' => $row['blog_paragraph'] ?? '',
        'cover'     => s($row['blog_cover']),
        'cat_id'    => (int)$row['blog_catID'],
        'cat_name'  => $cat_name ? s($cat_name) : '',
        'featured'  => $row['blog_featured'] == '1',
        'view'      => (int)$row['blog_view'],
        'love'      => (int)($row['blog_love'] ?? 0),
        'date_thai' => thai_date_str($row['blog_datetime'] ?? ''),
    ];
}

function paginate($pdo, $countSql, $dataSql, $params, $page, $limit) {
    $stmt = $pdo->prepare($countSql);
    $stmt->execute($params);
    $total = (int)$stmt->fetchColumn();

    $offset = ($page - 1) * $limit;
    $stmt2 = $pdo->prepare($dataSql . " LIMIT :limit OFFSET :offset");
    foreach ($params as $k => $v) $stmt2->bindValue($k, $v);
    $stmt2->bindValue(':limit',  $limit, PDO::PARAM_INT);
    $stmt2->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt2->execute();
    return [$stmt2->fetchAll(PDO::FETCH_ASSOC), $total];
}

$page  = max(1, (int)($_GET['page']  ?? 1));
$limit = min(50, max(1, (int)($_GET['limit'] ?? 12)));

function respond($data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
