<?php
require_once __DIR__ . '/_init.php';
admin_auth();

$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? (int)$_GET['id'] : null;

if ($method === 'GET') {
    $rows = $pdo->query("SELECT amphoe_id, amphoe_name, amphoe_status FROM uttguide_amphoe ORDER BY amphoe_id ASC")->fetchAll(PDO::FETCH_ASSOC);
    respond(array_map(fn($r) => ['id'=>(int)$r['amphoe_id'], 'name'=>s($r['amphoe_name']), 'status'=>$r['amphoe_status']], $rows));
}

if ($method === 'POST') {
    $d = body();
    $name = trim($d['amphoe_name'] ?? '');
    if (!$name) respond(['error'=>'Name required'], 400);
    $stmt = $pdo->prepare("INSERT INTO uttguide_amphoe (amphoe_name, amphoe_status) VALUES (?, '1')");
    $stmt->execute([$name]);
    respond(['id' => (int)$pdo->lastInsertId()], 201);
}

if ($method === 'PUT' && $id) {
    $d = body();
    $name   = trim($d['amphoe_name'] ?? '');
    $status = $d['amphoe_status'] ?? '1';
    $stmt = $pdo->prepare("UPDATE uttguide_amphoe SET amphoe_name=?, amphoe_status=? WHERE amphoe_id=?");
    $stmt->execute([$name, $status, $id]);
    respond(['ok' => true]);
}

if ($method === 'DELETE' && $id) {
    $pdo->prepare("DELETE FROM uttguide_amphoe WHERE amphoe_id=?")->execute([$id]);
    respond(['ok' => true]);
}
