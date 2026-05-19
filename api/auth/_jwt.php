<?php
define('JWT_SECRET', 'uttgo_jwt_secret_2025_change_me');
define('JWT_EXPIRE', 60 * 60 * 24 * 30); // 30 days

function base64url_encode(string $d): string {
    return rtrim(strtr(base64_encode($d), '+/', '-_'), '=');
}
function base64url_decode(string $d): string {
    return base64_decode(strtr($d, '-_', '+/') . str_repeat('=', (4 - strlen($d) % 4) % 4));
}

function jwt_encode(array $payload): string {
    $h = base64url_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $p = base64url_encode(json_encode($payload));
    $s = base64url_encode(hash_hmac('sha256', "$h.$p", JWT_SECRET, true));
    return "$h.$p.$s";
}

function jwt_decode(string $token): ?array {
    $parts = explode('.', $token);
    if (count($parts) !== 3) return null;
    [$h, $p, $s] = $parts;
    $expected = base64url_encode(hash_hmac('sha256', "$h.$p", JWT_SECRET, true));
    if (!hash_equals($expected, $s)) return null;
    $data = json_decode(base64url_decode($p), true);
    if (!$data) return null;
    if (isset($data['exp']) && $data['exp'] < time()) return null;
    return $data;
}

function get_auth_user(): ?array {
    // Apache may strip Authorization — check all known locations
    $auth = $_SERVER['HTTP_AUTHORIZATION']
         ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
         ?? '';

    if (!$auth && function_exists('apache_request_headers')) {
        $hdrs = apache_request_headers();
        $auth = $hdrs['Authorization'] ?? $hdrs['authorization'] ?? '';
    }

    if (!$auth || strpos($auth, 'Bearer ') !== 0) return null;
    return jwt_decode(substr($auth, 7));
}

function make_token(array $user, int $expire = JWT_EXPIRE): string {
    return jwt_encode([
        'sub'   => $user['id'],
        'email' => $user['email'],
        'name'  => $user['name'],
        'type'  => $user['type'],
        'iat'   => time(),
        'exp'   => time() + $expire,
    ]);
}
