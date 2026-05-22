<?php
/**
 * HealthSync - Auth Middleware
 * Validasi token dari header Authorization
 */

function validateToken($conn) {
    // Get Authorization header from multiple sources (Apache compatibility)
    $auth_header = '';
    
    if (function_exists('getallheaders')) {
        $headers = getallheaders();
        // Case-insensitive search
        foreach ($headers as $key => $value) {
            if (strtolower($key) === 'authorization') {
                $auth_header = $value;
                break;
            }
        }
    }
    
    // Fallback: check $_SERVER variables
    if (empty($auth_header) && isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $auth_header = $_SERVER['HTTP_AUTHORIZATION'];
    }
    if (empty($auth_header) && isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $auth_header = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    }
    
    if (empty($auth_header)) {
        http_response_code(401);
        echo json_encode([
            "status" => "error",
            "message" => "Token tidak ditemukan. Silakan login terlebih dahulu."
        ]);
        exit;
    }

    // Extract token (remove "Bearer " prefix)
    $token = str_replace('Bearer ', '', $auth_header);

    if (empty($token)) {
        http_response_code(401);
        echo json_encode([
            "status" => "error",
            "message" => "Format token tidak valid."
        ]);
        exit;
    }

    // Check token in database
    $query = "SELECT ls.user_id, u.name, u.email 
              FROM login_sessions ls 
              JOIN users u ON ls.user_id = u.id 
              WHERE ls.token = :token AND ls.is_active = TRUE";
    
    $stmt = $conn->prepare($query);
    $stmt->bindParam(':token', $token);
    $stmt->execute();

    if ($stmt->rowCount() === 0) {
        http_response_code(401);
        echo json_encode([
            "status" => "error",
            "message" => "Token tidak valid atau sudah expired. Silakan login kembali."
        ]);
        exit;
    }

    $user = $stmt->fetch();
    return $user;
}
