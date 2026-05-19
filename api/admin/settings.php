<?php
require_once __DIR__ . '/_init.php';
$me = admin_auth();
admin_require_perm($me, 'settings');

// Auto-create settings table + seed defaults
$pdo->exec("CREATE TABLE IF NOT EXISTS uttguide_settings (
    `setting_key` VARCHAR(100) PRIMARY KEY,
    `setting_value` TEXT
)");

$defaults = [
    'site_name'       => 'UTTGO',
    'site_tagline'    => 'คู่มือท่องเที่ยวอุตรดิตถ์',
    'site_description'=> 'สถานที่ท่องเที่ยว ที่พัก อาหาร และบทความแนะนำในจังหวัดอุตรดิตถ์',
    'color_primary'   => '#1e3a8a',
    'color_secondary' => '#3b82f6',
    'color_accent'    => '#f59e0b',
    'copyright'       => 'UTTGO',
    'about_text'      => '',
    'contact_email'   => '',
    'contact_phone'   => '',
    'contact_address' => '',
    'fb_url'          => '',
    'line_url'        => '',
    'ig_url'          => '',
    'youtube_url'     => '',
    'meta_title'      => 'UTTGO — คู่มือท่องเที่ยวอุตรดิตถ์',
    'meta_description'=> 'คู่มือท่องเที่ยวอุตรดิตถ์ รวมสถานที่ อาหาร ที่พัก และบทความแนะนำ',
    'payment_bank_name'       => '',
    'payment_account_name'    => '',
    'payment_account_number'  => '',
    'payment_promptpay'       => '',
    'session_expire_admin'    => '7',
    'session_expire_user'     => '30',
];
foreach ($defaults as $k => $v) {
    $pdo->prepare("INSERT IGNORE INTO uttguide_settings (setting_key, setting_value) VALUES (?, ?)")->execute([$k, $v]);
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $rows = $pdo->query("SELECT setting_key, setting_value FROM uttguide_settings")->fetchAll(PDO::FETCH_KEY_PAIR);
    respond($rows ?: new stdClass());
}

if ($method === 'PUT') {
    $data = body();
    $allowed = array_keys($defaults);
    $stmt = $pdo->prepare("INSERT INTO uttguide_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
    foreach ($data as $k => $v) {
        if (in_array($k, $allowed, true)) {
            $stmt->execute([$k, (string)$v]);
        }
    }
    respond(['ok' => true]);
}
