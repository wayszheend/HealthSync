<?php
/**
 * HealthSync Admin - Doctor Advice API
 * POST: Simpan saran dokter baru
 * GET: Ambil saran dokter per health record
 */

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

include_once '../../config/database.php';
include_once '../../middleware/admin_middleware.php';

$database = new Database();
$conn = $database->getConnection();

$doctor = validateAdminToken($conn);

// ========== POST: Simpan saran dokter ==========
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"));

    if (empty($data->health_data_id) || empty($data->advice)) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "health_data_id dan advice diperlukan"]);
        exit;
    }

    $health_data_id = intval($data->health_data_id);
    $advice = trim($data->advice);
    $activities = isset($data->recommended_activities) ? $data->recommended_activities : '';

    // Verify health data exists
    $check_query = "SELECT id FROM health_data WHERE id = :id";
    $check_stmt = $conn->prepare($check_query);
    $check_stmt->bindParam(':id', $health_data_id);
    $check_stmt->execute();

    if ($check_stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Data kesehatan tidak ditemukan"]);
        exit;
    }

    try {
        $insert_query = "INSERT INTO doctor_advice (health_data_id, doctor_id, advice, recommended_activities) 
                         VALUES (:health_data_id, :doctor_id, :advice, :activities)";
        $insert_stmt = $conn->prepare($insert_query);
        $insert_stmt->bindParam(':health_data_id', $health_data_id);
        $insert_stmt->bindParam(':doctor_id', $doctor['doctor_id']);
        $insert_stmt->bindParam(':advice', $advice);
        $insert_stmt->bindParam(':activities', $activities);
        $insert_stmt->execute();

        $new_id = $conn->lastInsertId();

        // Get the inserted advice
        $get_query = "SELECT da.*, d.name as doctor_name, d.specialization 
                      FROM doctor_advice da 
                      JOIN doctors d ON da.doctor_id = d.id 
                      WHERE da.id = :id";
        $get_stmt = $conn->prepare($get_query);
        $get_stmt->bindParam(':id', $new_id);
        $get_stmt->execute();
        $new_advice = $get_stmt->fetch();

        http_response_code(201);
        echo json_encode([
            "status" => "success",
            "message" => "Saran dokter berhasil disimpan!",
            "data" => $new_advice
        ]);

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode([
            "status" => "error",
            "message" => "Terjadi kesalahan: " . $e->getMessage()
        ]);
    }
}

// ========== GET: Ambil saran dokter ==========
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $health_id = isset($_GET['health_id']) ? intval($_GET['health_id']) : null;
    $patient_id = isset($_GET['patient_id']) ? intval($_GET['patient_id']) : null;

    try {
        if ($health_id) {
            $query = "SELECT da.*, d.name as doctor_name, d.specialization 
                      FROM doctor_advice da 
                      JOIN doctors d ON da.doctor_id = d.id 
                      WHERE da.health_data_id = :health_id
                      ORDER BY da.created_at DESC";
            $stmt = $conn->prepare($query);
            $stmt->bindParam(':health_id', $health_id);
        } elseif ($patient_id) {
            $query = "SELECT da.*, d.name as doctor_name, d.specialization 
                      FROM doctor_advice da 
                      JOIN doctors d ON da.doctor_id = d.id 
                      WHERE da.health_data_id IN (SELECT id FROM health_data WHERE user_id = :patient_id)
                      ORDER BY da.created_at DESC";
            $stmt = $conn->prepare($query);
            $stmt->bindParam(':patient_id', $patient_id);
        } else {
            $query = "SELECT da.*, d.name as doctor_name, d.specialization, 
                             u.name as patient_name
                      FROM doctor_advice da 
                      JOIN doctors d ON da.doctor_id = d.id 
                      JOIN health_data hd ON da.health_data_id = hd.id
                      JOIN users u ON hd.user_id = u.id
                      ORDER BY da.created_at DESC
                      LIMIT 50";
            $stmt = $conn->prepare($query);
        }

        $stmt->execute();
        $advices = $stmt->fetchAll();

        http_response_code(200);
        echo json_encode([
            "status" => "success",
            "data" => $advices
        ]);

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode([
            "status" => "error",
            "message" => "Terjadi kesalahan: " . $e->getMessage()
        ]);
    }
}
