<?php
/**
 * HealthSync Admin - Doctor Login API
 * POST: Login dokter dan generate token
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

$data = json_decode(file_get_contents("php://input"));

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

$database = new Database();
$conn = $database->getConnection();

// Find doctor by email
$query = "SELECT * FROM doctors WHERE email = :email";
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

$doctor = $stmt->fetch();

if (!password_verify($password, $doctor['password'])) {
    http_response_code(401);
    echo json_encode([
        "status" => "error",
        "message" => "Password salah."
    ]);
    exit;
}

// Generate token
$token = bin2hex(random_bytes(32));
$ip_address = $_SERVER['REMOTE_ADDR'] ?? 'unknown';

// Deactivate previous sessions
$deactivate_query = "UPDATE doctor_sessions SET is_active = FALSE WHERE doctor_id = :doctor_id AND is_active = TRUE";
$deactivate_stmt = $conn->prepare($deactivate_query);
$deactivate_stmt->bindParam(':doctor_id', $doctor['id']);
$deactivate_stmt->execute();

// Create new session
$session_query = "INSERT INTO doctor_sessions (doctor_id, token, ip_address) VALUES (:doctor_id, :token, :ip_address)";
$session_stmt = $conn->prepare($session_query);
$session_stmt->bindParam(':doctor_id', $doctor['id']);
$session_stmt->bindParam(':token', $token);
$session_stmt->bindParam(':ip_address', $ip_address);

try {
    $session_stmt->execute();

    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "message" => "Login berhasil!",
        "data" => [
            "doctor" => [
                "id" => (int)$doctor['id'],
                "name" => $doctor['name'],
                "email" => $doctor['email'],
                "specialization" => $doctor['specialization']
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
