<?php
require_once __DIR__ . '/_init.php';
$me = admin_auth();
admin_require_perm($me, 'members');

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $page  = max(1, (int)($_GET['page'] ?? 1));
    $limit = min(100, (int)($_GET['limit'] ?? 20));
    $q     = isset($_GET['q']) ? '%'.$_GET['q'].'%' : null;
    $status = $_GET['status'] ?? null;
    $type = $_GET['type'] ?? null;

    $where = []; $params = [];
    if ($q) {
        $where[] = '(name LIKE :q OR email LIKE :q OR phone LIKE :q OR business_name LIKE :q)';
        $params[':q'] = $q;
    }
    if ($status !== null && $status !== '') {
        $where[] = 'status = :st';
        $params[':st'] = $status;
    }
    if ($type !== null && $type !== '') {
        $where[] = 'type = :ty';
        $params[':ty'] = $type;
    }
    $w = $where ? 'WHERE '.implode(' AND ', $where) : '';

    $base = "FROM uttguide_members $w";

    [$rows, $total] = paginate_admin($pdo,
        "SELECT COUNT(*) $base",
        "SELECT id, name, email, type, phone, business_name, avatar, status, created_at $base ORDER BY id DESC",
        $params, $page, $limit
    );

    respond([
        'items'    => array_map(fn($r) => [
            'id'            => (int)$r['id'],
            'name'          => s($r['name'] ?? ''),
            'email'         => s($r['email'] ?? ''),
            'type'          => $r['type'] ?? 'general',
            'phone'         => s($r['phone'] ?? ''),
            'business_name' => s($r['business_name'] ?? ''),
            'avatar'        => s($r['avatar'] ?? ''),
            'status'        => $r['status'] ?? 'active',
            'created_at'    => $r['created_at'] ?? '',
        ], $rows),
        'total'    => $total,
        'page'     => $page,
        'has_more' => ($page * $limit) < $total,
    ]);
}

if ($method === 'POST') {
    $d = body();
    $name = trim($d['name'] ?? '');
    $email = trim($d['email'] ?? '');
    $password = trim($d['password'] ?? '');
    if (!$name || !$email) respond(['error'=>'Name and email required'], 400);
    
    // Check if email already exists
    $chk = $pdo->prepare("SELECT id FROM uttguide_members WHERE email = ?");
    $chk->execute([$email]);
    if ($chk->fetch()) respond(['error'=>'Email already registered'], 400);

    // Password hashing
    $hash = $password ? password_hash($password, PASSWORD_DEFAULT) : password_hash('123456', PASSWORD_DEFAULT);

    $stmt = $pdo->prepare(
        "INSERT INTO uttguide_members (name, email, password, type, phone, business_name, avatar, status, created_at, updated_at)
         VALUES (?,?,?,?,?,?,?,?,NOW(),NOW())"
    );
    $stmt->execute([
        $name, $email, $hash,
        $d['type'] ?? 'general',
        $d['phone'] ?? '',
        $d['business_name'] ?? '',
        $d['avatar'] ?? '',
        $d['status'] ?? 'active',
    ]);
    respond(['id' => (int)$pdo->lastInsertId()], 201);
}
