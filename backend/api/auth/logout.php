<?php
/**
 * HealthSync - Logout API
 * POST: Logout user (deactivate token)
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

// Include database and auth middleware
include_once '../../config/database.php';
include_once '../../middleware/auth.php';

// Connect to database
$database = new Database();
$conn = $database->getConnection();

// Get token from header
$headers = getallheaders();
$auth_header = isset($headers['Authorization']) ? $headers['Authorization'] : '';
$token = str_replace('Bearer ', '', $auth_header);

if (empty($token)) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Token tidak ditemukan."
    ]);
    exit;
}

// Deactivate session
$query = "UPDATE login_sessions SET is_active = FALSE, logout_at = NOW() WHERE token = :token AND is_active = TRUE";
$stmt = $conn->prepare($query);
$stmt->bindParam(':token', $token);

try {
    $stmt->execute();

    if ($stmt->rowCount() > 0) {
        http_response_code(200);
        echo json_encode([
            "status" => "success",
            "message" => "Logout berhasil."
        ]);
    } else {
        http_response_code(400);
        echo json_encode([
            "status" => "error",
            "message" => "Session tidak ditemukan atau sudah tidak aktif."
        ]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Terjadi kesalahan saat logout."
    ]);
}
