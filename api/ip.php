<?php
require_once __DIR__ . '/_init.php';
echo json_encode(['ip' => $_SERVER['REMOTE_ADDR'] ?? '']);
