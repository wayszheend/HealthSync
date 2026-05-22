<?php
/**
 * HealthSync Admin - Patient List API
 * GET: Daftar semua pasien dengan data kesehatan terkini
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

// Validate admin token
$doctor = validateAdminToken($conn);

// Pagination
$page = isset($_GET['page']) ? max(1, intval($_GET['page'])) : 1;
$limit = isset($_GET['limit']) ? min(50, max(1, intval($_GET['limit']))) : 10;
$offset = ($page - 1) * $limit;

// Search
$search = isset($_GET['search']) ? trim($_GET['search']) : '';

try {
    // Build query
    $where_clause = "";
    $params = [];

    if (!empty($search)) {
        $where_clause = "WHERE u.name LIKE :search OR u.email LIKE :search2";
        $params[':search'] = "%$search%";
        $params[':search2'] = "%$search%";
    }

    // Get patients with latest health data
    $query = "SELECT 
        u.id, u.name, u.email, u.created_at,
        h.bmi, h.bmi_status, h.detak_jantung, h.jam_tidur, h.tinggi_badan, h.berat_badan,
        h.created_at as last_health_update, h.ai_advice,
        (SELECT COUNT(*) FROM health_data WHERE user_id = u.id) as total_records
    FROM users u
    LEFT JOIN health_data h ON h.id = (
        SELECT id FROM health_data WHERE user_id = u.id ORDER BY created_at DESC LIMIT 1
    )
    $where_clause
    ORDER BY h.created_at DESC
    LIMIT :limit OFFSET :offset";

    $stmt = $conn->prepare($query);
    foreach ($params as $key => $val) {
        $stmt->bindValue($key, $val);
    }
    $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindParam(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();
    $patients = $stmt->fetchAll();

    // Get total count
    $count_query = "SELECT COUNT(*) as total FROM users u $where_clause";
    $count_stmt = $conn->prepare($count_query);
    foreach ($params as $key => $val) {
        $count_stmt->bindValue($key, $val);
    }
    $count_stmt->execute();
    $total = $count_stmt->fetch()['total'];

    // Get stats
    $stats_query = "SELECT 
        (SELECT COUNT(*) FROM users) as total_patients,
        (SELECT COUNT(DISTINCT user_id) FROM health_data WHERE detak_jantung > 100) as critical_care,
        (SELECT COUNT(DISTINCT user_id) FROM health_data WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)) as updated_today,
        (SELECT COUNT(DISTINCT user_id) FROM health_data WHERE bmi_status = 'Normal') as normal_bmi_count
    ";
    $stats_stmt = $conn->prepare($stats_query);
    $stats_stmt->execute();
    $stats = $stats_stmt->fetch();

    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "data" => $patients,
        "stats" => $stats,
        "total" => (int)$total,
        "page" => $page,
        "limit" => $limit,
        "total_pages" => ceil($total / $limit)
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Terjadi kesalahan: " . $e->getMessage()
    ]);
}
