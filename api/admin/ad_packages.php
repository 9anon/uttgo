<?php
require_once __DIR__ . '/_init.php';
admin_auth();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->query("SELECT * FROM uttguide_ad_packages ORDER BY id DESC");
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
            'status'         => (int)$r['status'],
        ];
    }
    respond($packages);
}

if ($method === 'POST') {
    $d = body();
    $id             = (int)($d['id'] ?? 0);
    $name           = trim($d['name'] ?? '');
    $description    = trim($d['description'] ?? '');
    $price          = (float)($d['price'] ?? 0);
    $duration_value = (int)($d['duration_value'] ?? 30);
    $duration_unit  = trim($d['duration_unit'] ?? 'day');
    $options        = $d['options'] ?? [];
    $status         = (int)($d['status'] ?? 1);

    if (empty($name)) {
        respond(['error' => 'กรุณากรอกชื่อแพ็กเกจ'], 422);
    }

    $optionsJson = json_encode($options, JSON_UNESCAPED_UNICODE);

    try {
        if ($id > 0) {
            $stmt = $pdo->prepare("
                UPDATE uttguide_ad_packages 
                SET name = ?, description = ?, price = ?, duration_value = ?, duration_unit = ?, options = ?, status = ?
                WHERE id = ?
            ");
            $stmt->execute([$name, $description, $price, $duration_value, $duration_unit, $optionsJson, $status, $id]);
            respond(['ok' => true, 'message' => 'แก้ไขแพ็กเกจโฆษณาเรียบร้อยแล้ว']);
        } else {
            $stmt = $pdo->prepare("
                INSERT INTO uttguide_ad_packages (name, description, price, duration_value, duration_unit, options, status)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ");
            $stmt->execute([$name, $description, $price, $duration_value, $duration_unit, $optionsJson, $status]);
            respond(['ok' => true, 'message' => 'เพิ่มแพ็กเกจโฆษณาเรียบร้อยแล้ว']);
        }
    } catch (Exception $e) {
        respond(['error' => 'Database error: ' . $e->getMessage()], 500);
    }
}
