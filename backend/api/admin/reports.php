<?php
/**
 * HealthSync Admin - Health Reports API
 * GET: Laporan rekapitulasi kesehatan seluruh pasien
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

try {
    // Overall stats
    $stats_query = "SELECT 
        (SELECT COUNT(*) FROM users) as total_patients,
        (SELECT COUNT(*) FROM health_data) as total_records,
        (SELECT ROUND(AVG(bmi), 1) FROM health_data) as avg_bmi_all,
        (SELECT ROUND(AVG(jam_tidur), 1) FROM health_data) as avg_sleep_all,
        (SELECT ROUND(AVG(detak_jantung)) FROM health_data) as avg_heart_all
    ";
    $stats_stmt = $conn->prepare($stats_query);
    $stats_stmt->execute();
    $overall_stats = $stats_stmt->fetch();

    // BMI distribution
    $bmi_query = "SELECT 
        COUNT(CASE WHEN bmi_status = 'Kurus' THEN 1 END) as underweight,
        COUNT(CASE WHEN bmi_status = 'Normal' THEN 1 END) as normal,
        COUNT(CASE WHEN bmi_status = 'Kelebihan Berat' THEN 1 END) as overweight,
        COUNT(CASE WHEN bmi_status = 'Obesitas' THEN 1 END) as obese,
        COUNT(*) as total
    FROM (
        SELECT h.* FROM health_data h
        INNER JOIN (
            SELECT user_id, MAX(created_at) as max_date 
            FROM health_data GROUP BY user_id
        ) latest ON h.user_id = latest.user_id AND h.created_at = latest.max_date
    ) latest_records";
    $bmi_stmt = $conn->prepare($bmi_query);
    $bmi_stmt->execute();
    $bmi_distribution = $bmi_stmt->fetch();

    // Critical patients (heart rate > 100 or BMI > 30)
    $critical_query = "SELECT 
        u.id, u.name, u.email,
        h.bmi, h.bmi_status, h.detak_jantung, h.jam_tidur, h.created_at as last_update
    FROM users u
    INNER JOIN health_data h ON h.id = (
        SELECT id FROM health_data WHERE user_id = u.id ORDER BY created_at DESC LIMIT 1
    )
    WHERE h.detak_jantung > 100 OR h.bmi >= 30 OR h.jam_tidur < 5
    ORDER BY h.detak_jantung DESC
    LIMIT 20";
    $critical_stmt = $conn->prepare($critical_query);
    $critical_stmt->execute();
    $critical_patients = $critical_stmt->fetchAll();

    // All patients with latest data for the table
    $all_query = "SELECT 
        u.id, u.name, u.email,
        h.id as health_id, h.bmi, h.bmi_status, h.detak_jantung, h.jam_tidur, 
        h.tinggi_badan, h.berat_badan, h.created_at as last_update
    FROM users u
    INNER JOIN health_data h ON h.id = (
        SELECT id FROM health_data WHERE user_id = u.id ORDER BY created_at DESC LIMIT 1
    )
    ORDER BY h.created_at DESC";
    $all_stmt = $conn->prepare($all_query);
    $all_stmt->execute();
    $all_patients = $all_stmt->fetchAll();

    // Sleep quality distribution
    $sleep_query = "SELECT 
        COUNT(CASE WHEN jam_tidur < 5 THEN 1 END) as poor,
        COUNT(CASE WHEN jam_tidur >= 5 AND jam_tidur < 7 THEN 1 END) as fair,
        COUNT(CASE WHEN jam_tidur >= 7 AND jam_tidur <= 9 THEN 1 END) as good,
        COUNT(CASE WHEN jam_tidur > 9 THEN 1 END) as excessive,
        COUNT(*) as total
    FROM (
        SELECT h.* FROM health_data h
        INNER JOIN (
            SELECT user_id, MAX(created_at) as max_date 
            FROM health_data GROUP BY user_id
        ) latest ON h.user_id = latest.user_id AND h.created_at = latest.max_date
    ) latest_records";
    $sleep_stmt = $conn->prepare($sleep_query);
    $sleep_stmt->execute();
    $sleep_distribution = $sleep_stmt->fetch();

    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "data" => [
            "overall_stats" => $overall_stats,
            "bmi_distribution" => $bmi_distribution,
            "sleep_distribution" => $sleep_distribution,
            "critical_patients" => $critical_patients,
            "all_patients" => $all_patients
        ]
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Terjadi kesalahan: " . $e->getMessage()
    ]);
}
