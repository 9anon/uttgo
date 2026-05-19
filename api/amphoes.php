<?php
require_once __DIR__ . '/_init.php';

$stmt = $pdo->query("SELECT amphoe_id, amphoe_name FROM uttguide_amphoe WHERE amphoe_status = '1' ORDER BY amphoe_id ASC");
echo json_encode(array_map(fn($r) => ['id' => (int)$r['amphoe_id'], 'name' => s($r['amphoe_name'])], $stmt->fetchAll(PDO::FETCH_ASSOC)));
