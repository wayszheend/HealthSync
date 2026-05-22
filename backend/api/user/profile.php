<?php
/**
 * HealthSync - User Profile API
 * GET: Info user + health summary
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

// Include database and auth
include_once '../../config/database.php';
include_once '../../middleware/auth.php';

$database = new Database();
$conn = $database->getConnection();

// Validate token
$auth_user = validateToken($conn);

try {
    // Get user info
    $user_query = "SELECT id, name, email, created_at FROM users WHERE id = :user_id";
    $user_stmt = $conn->prepare($user_query);
    $user_stmt->bindParam(':user_id', $auth_user['user_id']);
    $user_stmt->execute();
    $user = $user_stmt->fetch();

    // Get latest health data
    $latest_query = "SELECT * FROM health_data WHERE user_id = :user_id ORDER BY created_at DESC LIMIT 1";
    $latest_stmt = $conn->prepare($latest_query);
    $latest_stmt->bindParam(':user_id', $auth_user['user_id']);
    $latest_stmt->execute();
    $latest_data = $latest_stmt->fetch();

    // Get summary
    $summary_query = "SELECT 
        COUNT(*) as total_records,
        ROUND(AVG(bmi), 1) as avg_bmi,
        ROUND(AVG(jam_tidur), 1) as avg_jam_tidur,
        ROUND(AVG(detak_jantung)) as avg_detak
    FROM health_data WHERE user_id = :user_id";
    $summary_stmt = $conn->prepare($summary_query);
    $summary_stmt->bindParam(':user_id', $auth_user['user_id']);
    $summary_stmt->execute();
    $summary = $summary_stmt->fetch();

    // Get average sleep duration via function
    $sleep_query = "SELECT get_avg_sleep_duration(:user_id) as avg_sleep_duration";
    $sleep_stmt = $conn->prepare($sleep_query);
    $sleep_stmt->bindParam(':user_id', $auth_user['user_id']);
    $sleep_stmt->execute();
    $avg_sleep = $sleep_stmt->fetch()['avg_sleep_duration'];

    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "data" => [
            "user" => $user,
            "latest_health" => $latest_data ?: null,
            "summary" => [
                "total_records" => (int)$summary['total_records'],
                "avg_bmi" => $summary['avg_bmi'] ? floatval($summary['avg_bmi']) : null,
                "avg_sleep_duration" => $avg_sleep ? floatval($avg_sleep) : null,
                "avg_jam_tidur" => $summary['avg_jam_tidur'] ? floatval($summary['avg_jam_tidur']) : null,
                "avg_heart_rate" => $summary['avg_detak'] ? intval($summary['avg_detak']) : null
            ]
        ]
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Terjadi kesalahan: " . $e->getMessage()
    ]);
}
