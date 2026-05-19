<?php
header('Content-Type: application/json; charset=UTF-8');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (preg_match('/^http:\/\/localhost(:\d+)?$/', $origin)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
}
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once __DIR__ . '/../../includes/db/config.php';

// ─── JWT helpers (no Composer needed) ────────────────────────────────────────
define('JWT_SECRET', 'uttgo_admin_' . $dbpass);

function b64u_enc($d) { return rtrim(strtr(base64_encode($d), '+/', '-_'), '='); }
function b64u_dec($d) { return base64_decode(strtr($d, '-_', '+/')); }

function jwt_create(array $payload): string {
    $h = b64u_enc(json_encode(['alg'=>'HS256','typ'=>'JWT']));
    $p = b64u_enc(json_encode($payload));
    $s = b64u_enc(hash_hmac('sha256', "$h.$p", JWT_SECRET, true));
    return "$h.$p.$s";
}

function jwt_verify(string $token): ?array {
    $parts = explode('.', $token);
    if (count($parts) !== 3) return null;
    [$h, $p, $s] = $parts;
    if (!hash_equals(b64u_enc(hash_hmac('sha256', "$h.$p", JWT_SECRET, true)), $s)) return null;
    $data = json_decode(b64u_dec($p), true);
    if (!$data || ($data['exp'] ?? 0) < time()) return null;
    return $data;
}

function admin_auth(): array {
    $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? apache_request_headers()['Authorization'] ?? '';
    $token = preg_match('/Bearer\s+(.+)/i', $auth, $m) ? $m[1] : null;
    if (!$token) { http_response_code(401); echo json_encode(['error'=>'Unauthorized']); exit; }
    $payload = jwt_verify($token);
    if (!$payload) { http_response_code(401); echo json_encode(['error'=>'Token expired']); exit; }
    return $payload;
}

function admin_require_perm(array $payload, string $perm): void {
    if (($payload['role'] ?? '') === 'superadmin') return;
    $perms = is_array($payload['permissions'] ?? null)
        ? $payload['permissions']
        : (json_decode($payload['permissions'] ?? '[]', true) ?: []);
    if (!in_array($perm, $perms, true)) {
        http_response_code(403);
        echo json_encode(['error' => 'ไม่มีสิทธิ์เข้าถึงส่วนนี้']);
        exit;
    }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function slugify($text, $fallbackId = null) {
    // 1. Try to extract English/Numeric characters first
    $englishPart = preg_replace('/[^a-z0-9\-]/', '-', mb_strtolower(trim($text)));
    $englishPart = preg_replace('/-+/', '-', trim($englishPart, '-'));
    
    // 2. If we have a decent English slug, use it
    if (strlen($englishPart) >= 3) {
        return $englishPart;
    }
    
    // 3. If it's too short or purely Thai, use the ID as fallback (if provided)
    if ($fallbackId) {
        return "post-" . $fallbackId;
    }
    
    // 4. Last resort: Keep Thai if no ID available (for initial save)
    $thaiPart = preg_replace('/[^a-z0-9\-ก-๙]/u', '-', mb_strtolower(trim($text)));
    return trim(preg_replace('/-+/', '-', $thaiPart), '-');
}

function s($v) { return htmlspecialchars(strip_tags((string)$v), ENT_QUOTES, 'UTF-8'); }

function respond(array $data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data);
    exit;
}

function body(): array {
    return json_decode(file_get_contents('php://input'), true) ?? [];
}

function paginate_admin($pdo, string $countSql, string $dataSql, array $params, int $page, int $limit): array {
    $stmt = $pdo->prepare($countSql); $stmt->execute($params);
    $total = (int)$stmt->fetchColumn();
    $offset = ($page - 1) * $limit;
    $stmt2 = $pdo->prepare($dataSql . " LIMIT :lim OFFSET :off");
    foreach ($params as $k => $v) $stmt2->bindValue($k, $v);
    $stmt2->bindValue(':lim', $limit, PDO::PARAM_INT);
    $stmt2->bindValue(':off', $offset, PDO::PARAM_INT);
    $stmt2->execute();
    return [$stmt2->fetchAll(PDO::FETCH_ASSOC), $total];
}
