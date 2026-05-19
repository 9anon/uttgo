<?php
require_once __DIR__ . '/_init.php';
admin_auth();

$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? (int)$_GET['id'] : null;

if ($method === 'GET') {
    $rows = $pdo->query("SELECT id, category_name, category_status FROM uttguide_category ORDER BY id ASC")->fetchAll(PDO::FETCH_ASSOC);
    respond(array_map(fn($r) => ['id'=>(int)$r['id'], 'name'=>s($r['category_name']), 'status'=>$r['category_status']], $rows));
}

if ($method === 'POST') {
    $d = body();
    $name = trim($d['category_name'] ?? '');
    if (!$name) respond(['error'=>'Name required'], 400);
    $stmt = $pdo->prepare("INSERT INTO uttguide_category (category_name, category_status) VALUES (?, '1')");
    $stmt->execute([$name]);
    respond(['id' => (int)$pdo->lastInsertId()], 201);
}

if ($method === 'PUT' && $id) {
    $d = body();
    $name   = trim($d['category_name'] ?? '');
    $status = $d['category_status'] ?? '1';
    $stmt = $pdo->prepare("UPDATE uttguide_category SET category_name=?, category_status=? WHERE id=?");
    $stmt->execute([$name, $status, $id]);
    respond(['ok' => true]);
}

if ($method === 'DELETE' && $id) {
    $pdo->prepare("DELETE FROM uttguide_category WHERE id=?")->execute([$id]);
    respond(['ok' => true]);
}
