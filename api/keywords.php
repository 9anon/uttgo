<?php
require_once __DIR__ . '/_init.php';

$stmt = $pdo->query("SELECT keyword_name, keyword_view FROM uttguide_keywords ORDER BY keyword_view DESC");
echo json_encode(array_map(fn($r) => ['name' => s($r['keyword_name']), 'view' => (int)$r['keyword_view']], $stmt->fetchAll(PDO::FETCH_ASSOC)));
