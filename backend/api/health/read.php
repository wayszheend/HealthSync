<?php
/**
 * HealthSync - Read Health Data API
 * GET: Ambil semua data kesehatan user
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

// Check if requesting latest only
$latest = isset($_GET['latest']) && $_GET['latest'] === 'true';

if ($latest) {
    $query = "SELECT * FROM health_data WHERE user_id = :user_id ORDER BY created_at DESC LIMIT 1";
} else {
    // Pagination
    $page = isset($_GET['page']) ? max(1, intval($_GET['page'])) : 1;
    $limit = isset($_GET['limit']) ? min(50, max(1, intval($_GET['limit']))) : 20;
    $offset = ($page - 1) * $limit;

    $query = "SELECT * FROM health_data WHERE user_id = :user_id ORDER BY created_at DESC LIMIT :limit OFFSET :offset";
}

try {
    $stmt = $conn->prepare($query);
    $stmt->bindParam(':user_id', $auth_user['user_id']);
    
    if (!$latest) {
        $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindParam(':offset', $offset, PDO::PARAM_INT);
    }
    
    $stmt->execute();
    $data = $stmt->fetchAll();

    // Get total count
    $count_query = "SELECT COUNT(*) as total FROM health_data WHERE user_id = :user_id";
    $count_stmt = $conn->prepare($count_query);
    $count_stmt->bindParam(':user_id', $auth_user['user_id']);
    $count_stmt->execute();
    $total = $count_stmt->fetch()['total'];

    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "data" => $data,
        "total" => (int)$total,
        "page" => $latest ? 1 : $page,
        "limit" => $latest ? 1 : $limit
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Terjadi kesalahan: " . $e->getMessage()
    ]);
}
