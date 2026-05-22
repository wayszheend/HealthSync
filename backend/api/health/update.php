<?php
/**
 * HealthSync - Update Health Data API
 * PUT: Update data kesehatan + re-calculate BMI
 */

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: PUT, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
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

// Get posted data
$data = json_decode(file_get_contents("php://input"));

// Validate input
if (
    empty($data->id) ||
    !isset($data->tinggi_badan) ||
    !isset($data->berat_badan) ||
    !isset($data->jam_tidur) ||
    !isset($data->detak_jantung)
) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Semua field harus diisi."
    ]);
    exit;
}

$id = intval($data->id);
$tinggi = floatval($data->tinggi_badan);
$berat = floatval($data->berat_badan);
$jam_tidur = floatval($data->jam_tidur);
$detak = intval($data->detak_jantung);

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

try {
    // Validate data using DB function
    $validate_query = "SELECT validate_health_data(:tinggi, :berat, :jam_tidur, :detak) as is_valid";
    $validate_stmt = $conn->prepare($validate_query);
    $validate_stmt->bindParam(':tinggi', $tinggi);
    $validate_stmt->bindParam(':berat', $berat);
    $validate_stmt->bindParam(':jam_tidur', $jam_tidur);
    $validate_stmt->bindParam(':detak', $detak);
    $validate_stmt->execute();
    $validation = $validate_stmt->fetch();

    if (!$validation['is_valid']) {
        http_response_code(400);
        echo json_encode([
            "status" => "error",
            "message" => "Data kesehatan tidak valid. Pastikan semua nilai dalam range yang benar."
        ]);
        exit;
    }

    // Calculate BMI
    $bmi_query = "SELECT calculate_bmi(:tinggi, :berat) as bmi";
    $bmi_stmt = $conn->prepare($bmi_query);
    $bmi_stmt->bindParam(':tinggi', $tinggi);
    $bmi_stmt->bindParam(':berat', $berat);
    $bmi_stmt->execute();
    $bmi = $bmi_stmt->fetch()['bmi'];

    // Get BMI status
    $status_query = "SELECT get_bmi_status(:bmi) as bmi_status";
    $status_stmt = $conn->prepare($status_query);
    $status_stmt->bindParam(':bmi', $bmi);
    $status_stmt->execute();
    $bmi_status = $status_stmt->fetch()['bmi_status'];

    // Update record
    $update_query = "UPDATE health_data SET 
        tinggi_badan = :tinggi,
        berat_badan = :berat,
        jam_tidur = :jam_tidur,
        detak_jantung = :detak,
        bmi = :bmi,
        bmi_status = :bmi_status
        WHERE id = :id AND user_id = :user_id";
    
    $update_stmt = $conn->prepare($update_query);
    $update_stmt->bindParam(':tinggi', $tinggi);
    $update_stmt->bindParam(':berat', $berat);
    $update_stmt->bindParam(':jam_tidur', $jam_tidur);
    $update_stmt->bindParam(':detak', $detak);
    $update_stmt->bindParam(':bmi', $bmi);
    $update_stmt->bindParam(':bmi_status', $bmi_status);
    $update_stmt->bindParam(':id', $id);
    $update_stmt->bindParam(':user_id', $auth_user['user_id']);
    $update_stmt->execute();

    // Fetch updated record
    $fetch_query = "SELECT * FROM health_data WHERE id = :id";
    $fetch_stmt = $conn->prepare($fetch_query);
    $fetch_stmt->bindParam(':id', $id);
    $fetch_stmt->execute();
    $result = $fetch_stmt->fetch();

    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "message" => "Data kesehatan berhasil diupdate!",
        "data" => $result
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Terjadi kesalahan: " . $e->getMessage()
    ]);
}
