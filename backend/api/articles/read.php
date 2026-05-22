<?php
/**
 * HealthSync - Health Articles API
 * GET: Ambil artikel informasi kesehatan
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

// Include database
include_once '../../config/database.php';

$database = new Database();
$conn = $database->getConnection();

// Optional category filter
$category = isset($_GET['category']) ? trim($_GET['category']) : '';

try {
    if (!empty($category)) {
        $query = "SELECT * FROM health_articles WHERE category = :category ORDER BY id ASC";
        $stmt = $conn->prepare($query);
        $stmt->bindParam(':category', $category);
    } else {
        $query = "SELECT * FROM health_articles ORDER BY category ASC, id ASC";
        $stmt = $conn->prepare($query);
    }
    
    $stmt->execute();
    $articles = $stmt->fetchAll();

    // Group by category
    $grouped = [];
    foreach ($articles as $article) {
        $cat = $article['category'];
        if (!isset($grouped[$cat])) {
            $grouped[$cat] = [];
        }
        $grouped[$cat][] = $article;
    }

    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "data" => $articles,
        "grouped" => $grouped,
        "total" => count($articles)
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Terjadi kesalahan: " . $e->getMessage()
    ]);
}
