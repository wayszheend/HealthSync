<?php
/**
 * HealthSync Admin - Logout API
 * POST: Logout dokter
 */

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method not allowed"]);
    exit;
}

include_once '../../../config/database.php';
include_once '../../../middleware/admin_middleware.php';

$database = new Database();
$conn = $database->getConnection();

$doctor = validateAdminToken($conn);

// Get token from header
$auth_header = '';
if (function_exists('getallheaders')) {
    $headers = getallheaders();
    foreach ($headers as $key => $value) {
        if (strtolower($key) === 'authorization') {
            $auth_header = $value;
            break;
        }
    }
}
if (empty($auth_header) && isset($_SERVER['HTTP_AUTHORIZATION'])) {
    $auth_header = $_SERVER['HTTP_AUTHORIZATION'];
}

$token = str_replace('Bearer ', '', $auth_header);

try {
    $query = "UPDATE doctor_sessions SET is_active = FALSE, logout_at = NOW() WHERE token = :token";
    $stmt = $conn->prepare($query);
    $stmt->bindParam(':token', $token);
    $stmt->execute();

    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "message" => "Logout berhasil!"
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Terjadi kesalahan: " . $e->getMessage()
    ]);
}
