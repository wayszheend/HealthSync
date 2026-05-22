<?php
/**
 * HealthSync - Delete Health Data API
 * DELETE: Hapus data kesehatan
 */

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method not allowed"]);
    exit;
}

// Include database and auth
include_once '../../config/database.php';
include_once '../../middleware/auth.php';

$database = new Database();
$conn = $database->getConnection();

// Validate token
$auth_user = validateToken($conn);

// Get ID from query string
$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

if ($id <= 0) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "ID data tidak valid."
    ]);
    exit;
}

// Check ownership
$check_query = "SELECT id FROM health_data WHERE id = :id AND user_id = :user_id";
$check_stmt = $conn->prepare($check_query);
$check_stmt->bindParam(':id', $id);
$check_stmt->bindParam(':user_id', $auth_user['user_id']);
$check_stmt->execute();

if ($check_stmt->rowCount() === 0) {
    http_response_code(404);
    echo json_encode([
        "status" => "error",
        "message" => "Data tidak ditemukan atau bukan milik Anda."
    ]);
    exit;
}

// Delete
try {
    $delete_query = "DELETE FROM health_data WHERE id = :id AND user_id = :user_id";
    $delete_stmt = $conn->prepare($delete_query);
    $delete_stmt->bindParam(':id', $id);
    $delete_stmt->bindParam(':user_id', $auth_user['user_id']);
    $delete_stmt->execute();

    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "message" => "Data kesehatan berhasil dihapus."
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Terjadi kesalahan: " . $e->getMessage()
    ]);
}
