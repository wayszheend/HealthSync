<?php
/**
 * HealthSync - Register API
 * POST: Mendaftarkan user baru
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
if (
    empty($data->name) ||
    empty($data->email) ||
    empty($data->password) ||
    empty($data->confirm_password)
) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Semua field harus diisi (nama, email, password, konfirmasi password)."
    ]);
    exit;
}

$name = trim($data->name);
$email = trim($data->email);
$password = $data->password;
$confirm_password = $data->confirm_password;

// Validate email format
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Format email tidak valid."
    ]);
    exit;
}

// Validate password length
if (strlen($password) < 6) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Password minimal 6 karakter."
    ]);
    exit;
}

// Validate password match
if ($password !== $confirm_password) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Password dan konfirmasi password tidak cocok."
    ]);
    exit;
}

// Connect to database
$database = new Database();
$conn = $database->getConnection();

// Check if email already exists
$check_query = "SELECT COUNT(*) as count FROM users WHERE email = :email";
$check_stmt = $conn->prepare($check_query);
$check_stmt->bindParam(':email', $email);
$check_stmt->execute();
$row = $check_stmt->fetch();

if ($row['count'] > 0) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Email sudah terdaftar. Silakan gunakan email lain."
    ]);
    exit;
}

// Hash password
$hashed_password = password_hash($password, PASSWORD_DEFAULT);

// Insert user
$insert_query = "INSERT INTO users (name, email, password) VALUES (:name, :email, :password)";
$insert_stmt = $conn->prepare($insert_query);
$insert_stmt->bindParam(':name', $name);
$insert_stmt->bindParam(':email', $email);
$insert_stmt->bindParam(':password', $hashed_password);

try {
    $insert_stmt->execute();
    $user_id = $conn->lastInsertId();

    http_response_code(201);
    echo json_encode([
        "status" => "success",
        "message" => "Registrasi berhasil! Silakan login.",
        "data" => [
            "user_id" => (int)$user_id,
            "name" => $name,
            "email" => $email
        ]
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Terjadi kesalahan saat registrasi: " . $e->getMessage()
    ]);
}
