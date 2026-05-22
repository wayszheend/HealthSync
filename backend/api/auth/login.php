<?php
/**
 * HealthSync - Login API
 * POST: Login user dan generate token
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

// Include database
include_once '../../config/database.php';

// Get posted data
$data = json_decode(file_get_contents("php://input"));

// Validate input
if (empty($data->email) || empty($data->password)) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Email dan password harus diisi."
    ]);
    exit;
}

$email = trim($data->email);
$password = $data->password;

// Connect to database
$database = new Database();
$conn = $database->getConnection();

// Find user by email
$query = "SELECT * FROM users WHERE email = :email";
$stmt = $conn->prepare($query);
$stmt->bindParam(':email', $email);
$stmt->execute();

if ($stmt->rowCount() === 0) {
    http_response_code(401);
    echo json_encode([
        "status" => "error",
        "message" => "Email tidak terdaftar."
    ]);
    exit;
}

$user = $stmt->fetch();

// Verify password
if (!password_verify($password, $user['password'])) {
    http_response_code(401);
    echo json_encode([
        "status" => "error",
        "message" => "Password salah."
    ]);
    exit;
}

// Generate token
$token = bin2hex(random_bytes(32));

// Get IP address
$ip_address = $_SERVER['REMOTE_ADDR'] ?? 'unknown';

// Deactivate previous sessions
$deactivate_query = "UPDATE login_sessions SET is_active = FALSE WHERE user_id = :user_id AND is_active = TRUE";
$deactivate_stmt = $conn->prepare($deactivate_query);
$deactivate_stmt->bindParam(':user_id', $user['id']);
$deactivate_stmt->execute();

// Create new session
$session_query = "INSERT INTO login_sessions (user_id, token, ip_address) VALUES (:user_id, :token, :ip_address)";
$session_stmt = $conn->prepare($session_query);
$session_stmt->bindParam(':user_id', $user['id']);
$session_stmt->bindParam(':token', $token);
$session_stmt->bindParam(':ip_address', $ip_address);

try {
    $session_stmt->execute();

    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "message" => "Login berhasil!",
        "data" => [
            "user" => [
                "id" => (int)$user['id'],
                "name" => $user['name'],
                "email" => $user['email']
            ],
            "token" => $token
        ]
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Terjadi kesalahan saat login: " . $e->getMessage()
    ]);
}
