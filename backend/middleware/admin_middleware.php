<?php
/**
 * HealthSync - Admin Auth Middleware
 * Validasi token dokter dari header Authorization
 */

function validateAdminToken($conn) {
    // Get Authorization header
    $auth_header = '';
    
    if (function_exists('getallheaders')) {
        $headers = getallheaders();
        foreach ($headers as $key => $value) {
            if (strtolower($key) === 'authorization') {
                $auth_header = $value;
                break;
            }
        }
    }
    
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

    $token = str_replace('Bearer ', '', $auth_header);

    if (empty($token)) {
        http_response_code(401);
        echo json_encode([
            "status" => "error",
            "message" => "Format token tidak valid."
        ]);
        exit;
    }

    // Check token in doctor_sessions
    $query = "SELECT ds.doctor_id, d.name, d.email, d.specialization 
              FROM doctor_sessions ds 
              JOIN doctors d ON ds.doctor_id = d.id 
              WHERE ds.token = :token AND ds.is_active = TRUE";
    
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

    $doctor = $stmt->fetch();
    return $doctor;
}
