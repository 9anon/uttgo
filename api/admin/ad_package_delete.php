<?php
require_once __DIR__ . '/_init.php';
admin_auth();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['error' => 'Method not allowed'], 405);
}

$d = body();
$id = (int)($d['id'] ?? 0);

if (!$id) {
    respond(['error' => 'ID required'], 400);
}

$stmt = $pdo->prepare("DELETE FROM uttguide_ad_packages WHERE id = ?");
$stmt->execute([$id]);

respond(['ok' => true, 'message' => 'ลบแพ็กเกจโฆษณาเรียบร้อยแล้ว']);
