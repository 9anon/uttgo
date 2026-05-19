<?php
require_once __DIR__ . '/_init.php';

$stmt = $pdo->query("SELECT * FROM uttguide_ad_packages WHERE status = 1 ORDER BY price ASC");
$packages = [];
while ($r = $stmt->fetch(PDO::FETCH_ASSOC)) {
    $packages[] = [
        'id'             => (int)$r['id'],
        'name'           => $r['name'],
        'description'    => $r['description'] ?? '',
        'price'          => (float)$r['price'],
        'duration_value' => (int)$r['duration_value'],
        'duration_unit'  => $r['duration_unit'],
        'options'        => json_decode($r['options'] ?? '[]', true),
    ];
}

echo json_encode($packages);
