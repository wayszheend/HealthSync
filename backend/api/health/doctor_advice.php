<?php
/**
 * HealthSync - Doctor Advice API for Patients
 * GET: Fetch all doctor advice for the logged-in user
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
include_once '../../middleware/auth.php';

$database = new Database();
$conn = $database->getConnection();

// Validate user token (patient)
$user = validateToken($conn);

try {
    // Get all doctor advice for this user's health records
    $query = "SELECT da.id, da.health_data_id, da.advice, da.recommended_activities, da.created_at,
                     d.name as doctor_name, d.specialization,
                     hd.bmi, hd.bmi_status, hd.detak_jantung, hd.jam_tidur, hd.berat_badan,
                     hd.created_at as health_date
              FROM doctor_advice da
              JOIN doctors d ON da.doctor_id = d.id
              JOIN health_data hd ON da.health_data_id = hd.id
              WHERE hd.user_id = :user_id
              ORDER BY da.created_at DESC";
    
    $stmt = $conn->prepare($query);
    $stmt->bindParam(':user_id', $user['user_id']);
    $stmt->execute();
    $advices = $stmt->fetchAll(PDO::FETCH_ASSOC);

    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "data" => $advices,
        "total" => count($advices)
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Terjadi kesalahan: " . $e->getMessage()
    ]);
}
