<?php
/**
 * HealthSync Admin - Patient Detail API
 * GET ?id=X: Detail lengkap satu pasien
 */

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method not allowed"]);
    exit;
}

include_once '../../config/database.php';
include_once '../../middleware/admin_middleware.php';

$database = new Database();
$conn = $database->getConnection();

$doctor = validateAdminToken($conn);

if (!isset($_GET['id'])) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Parameter id diperlukan"]);
    exit;
}

$patient_id = intval($_GET['id']);

try {
    // Get user info
    $user_query = "SELECT id, name, email, created_at FROM users WHERE id = :id";
    $user_stmt = $conn->prepare($user_query);
    $user_stmt->bindParam(':id', $patient_id);
    $user_stmt->execute();
    $user = $user_stmt->fetch();

    if (!$user) {
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Pasien tidak ditemukan"]);
        exit;
    }

    // Get all health data history
    $health_query = "SELECT * FROM health_data WHERE user_id = :user_id ORDER BY created_at DESC";
    $health_stmt = $conn->prepare($health_query);
    $health_stmt->bindParam(':user_id', $patient_id);
    $health_stmt->execute();
    $health_history = $health_stmt->fetchAll();

    // Get latest health data
    $latest = !empty($health_history) ? $health_history[0] : null;

    // Get summary
    $summary_query = "SELECT 
        COUNT(*) as total_records,
        ROUND(AVG(bmi), 1) as avg_bmi,
        ROUND(AVG(jam_tidur), 1) as avg_jam_tidur,
        ROUND(AVG(detak_jantung)) as avg_detak,
        ROUND(AVG(berat_badan), 1) as avg_berat
    FROM health_data WHERE user_id = :user_id";
    $summary_stmt = $conn->prepare($summary_query);
    $summary_stmt->bindParam(':user_id', $patient_id);
    $summary_stmt->execute();
    $summary = $summary_stmt->fetch();

    // Get doctor advice history
    $advice_query = "SELECT da.*, d.name as doctor_name, d.specialization 
                     FROM doctor_advice da 
                     JOIN doctors d ON da.doctor_id = d.id 
                     WHERE da.health_data_id IN (SELECT id FROM health_data WHERE user_id = :user_id)
                     ORDER BY da.created_at DESC";
    $advice_stmt = $conn->prepare($advice_query);
    $advice_stmt->bindParam(':user_id', $patient_id);
    $advice_stmt->execute();
    $doctor_advices = $advice_stmt->fetchAll();

    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "data" => [
            "patient" => $user,
            "latest_health" => $latest,
            "health_history" => $health_history,
            "summary" => $summary,
            "doctor_advices" => $doctor_advices
        ]
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Terjadi kesalahan: " . $e->getMessage()
    ]);
}
