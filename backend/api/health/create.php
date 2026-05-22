<?php
/**
 * HealthSync - Create Health Data API
 * POST: Tambah data kesehatan baru via stored procedure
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
    !isset($data->tinggi_badan) ||
    !isset($data->berat_badan) ||
    !isset($data->jam_tidur) ||
    !isset($data->detak_jantung)
) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Semua field kesehatan harus diisi."
    ]);
    exit;
}

$tinggi = floatval($data->tinggi_badan);
$berat = floatval($data->berat_badan);
$jam_tidur = floatval($data->jam_tidur);
$detak = intval($data->detak_jantung);

// Call stored procedure
try {
    $query = "CALL sp_insert_health_data(:user_id, :tinggi, :berat, :jam_tidur, :detak)";
    $stmt = $conn->prepare($query);
    $stmt->bindParam(':user_id', $auth_user['user_id']);
    $stmt->bindParam(':tinggi', $tinggi);
    $stmt->bindParam(':berat', $berat);
    $stmt->bindParam(':jam_tidur', $jam_tidur);
    $stmt->bindParam(':detak', $detak);
    $stmt->execute();

    $result = $stmt->fetch();

    // Check for health warnings
    $warnings = [];
    
    if ($result) {
        // BMI warnings
        if ($result['bmi_status'] !== 'Normal') {
            $warnings[] = "BMI Anda {$result['bmi']} ({$result['bmi_status']})";
        }
        
        // Sleep duration warnings
        if ($jam_tidur < 7) {
            $warnings[] = "Durasi tidur kurang: {$jam_tidur} jam (rekomendasi: 7-9 jam)";
        } elseif ($jam_tidur > 9) {
            $warnings[] = "Durasi tidur berlebih: {$jam_tidur} jam (rekomendasi: 7-9 jam)";
        }
        
        // Heart rate warnings
        if ($detak < 60) {
            $warnings[] = "Detak jantung terlalu lambat (Bradikardia): {$detak} bpm";
        } elseif ($detak > 100) {
            $warnings[] = "Detak jantung terlalu cepat (Takikardia): {$detak} bpm";
        }
    }

    http_response_code(201);
    echo json_encode([
        "status" => "success",
        "message" => "Data kesehatan berhasil disimpan!",
        "data" => $result,
        "warnings" => $warnings
    ]);

} catch (PDOException $e) {
    $error_message = $e->getMessage();
    
    if (strpos($error_message, 'Data kesehatan tidak valid') !== false) {
        http_response_code(400);
        echo json_encode([
            "status" => "error",
            "message" => "Data kesehatan tidak valid. Pastikan semua nilai dalam range yang benar."
        ]);
    } else {
        http_response_code(500);
        echo json_encode([
            "status" => "error",
            "message" => "Terjadi kesalahan: " . $error_message
        ]);
    }
}
