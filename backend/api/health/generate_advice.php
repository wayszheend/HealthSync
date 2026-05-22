<?php
/**
 * HealthSync - Generate AI Health Advice
 * POST: Menggunakan Hugging Face Inference API untuk saran kesehatan
 */

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method not allowed"]);
    exit;
}

// Include database, auth, and env loader
include_once '../../config/database.php';
include_once '../../middleware/auth.php';
include_once '../../config/env.php';

// Load .env file from root
loadEnv(__DIR__ . '/../../../.env');

$database = new Database();
$conn = $database->getConnection();

// Validate token
$auth_user = validateToken($conn);

// Get posted data
$data = json_decode(file_get_contents("php://input"));

if (empty($data->health_id)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "health_id diperlukan"]);
    exit;
}

$health_id = intval($data->health_id);

// Fetch health data
$query = "SELECT * FROM health_data WHERE id = :id AND user_id = :user_id";
$stmt = $conn->prepare($query);
$stmt->bindParam(':id', $health_id);
$stmt->bindParam(':user_id', $auth_user['user_id']);
$stmt->execute();
$health = $stmt->fetch();

if (!$health) {
    http_response_code(404);
    echo json_encode(["status" => "error", "message" => "Data kesehatan tidak ditemukan."]);
    exit;
}

// Groq API Configuration
// TODO: Gunakan file .env atau environment variable untuk menyimpan token API. Jangan hardcode!
$GROQ_TOKEN = getenv("GROQ_TOKEN") ?: "your_groq_api_key_here";
$GROQ_MODEL = "llama-3.1-8b-instant";
$GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

// Build the prompt
$tinggi = $health['tinggi_badan'];
$berat = $health['berat_badan'];
$bmi = $health['bmi'];
$bmi_status = $health['bmi_status'];
$jam_tidur = $health['jam_tidur'];
$detak = $health['detak_jantung'];

$system_prompt = "Kamu adalah asisten kesehatan AI yang ramah dan profesional. Berikan saran kesehatan singkat (3-4 kalimat) dalam Bahasa Indonesia berdasarkan data pengguna. Berikan saran yang spesifik, memotivasi, dan praktis. Langsung berikan sarannya saja tanpa kalimat pembuka.";

$user_message = "Data kesehatan saya:\n- Tinggi Badan: {$tinggi} cm\n- Berat Badan: {$berat} kg\n- BMI: {$bmi} ({$bmi_status})\n- Jam Tidur: {$jam_tidur} jam/hari\n- Detak Jantung: {$detak} bpm\nBerikan saran kesehatan.";

$postData = [
    "model" => $GROQ_MODEL,
    "messages" => [
        ["role" => "system", "content" => $system_prompt],
        ["role" => "user", "content" => $user_message]
    ],
    "max_tokens" => 250,
    "temperature" => 0.7,
    "stream" => false
];

try {
    // Call Hugging Face API
    $ch = curl_init();
    curl_setopt_array($ch, [
        CURLOPT_URL => $GROQ_URL,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_HTTPHEADER => [
            "Authorization: Bearer " . $GROQ_TOKEN,
            "Content-Type: application/json",
            "Accept: application/json"
        ],
        CURLOPT_POSTFIELDS => json_encode($postData),
        CURLOPT_TIMEOUT => 60,
        CURLOPT_SSL_VERIFYPEER => false,
    ]);

    $response = curl_exec($ch);
    $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curl_error = curl_error($ch);
    curl_close($ch);

    if ($curl_error) {
        throw new Exception("Gagal menghubungi AI: " . $curl_error);
    }

    $result = json_decode($response, true);

    // Handle various response formats
    $advice = "";
    if (is_array($result) && isset($result['choices'][0]['message']['content'])) {
        $advice = trim($result['choices'][0]['message']['content']);
    } elseif (isset($result['error'])) {
        // Log error for debugging
        error_log("Groq API Error: " . json_encode($result));
        throw new Exception("Groq API Error: " . ($result['error']['message'] ?? 'Unknown Error'));
    } else {
        // Log unexpected response for debugging
        error_log("Groq unexpected response (HTTP {$http_code}): " . $response);
        $advice = "Maaf, AI tidak dapat memberikan saran saat ini. Silakan coba lagi nanti.";
    }

    // Clean up the advice text
    $advice = trim($advice);

    // If advice is empty or contains error message, use fallback
    if (empty($advice) || strpos($advice, 'Maaf') !== false || strpos($advice, 'Model AI') !== false) {
        throw new Exception("Fallback to local rules");
    }

    // Save advice to database
    $update_query = "UPDATE health_data SET ai_advice = :advice WHERE id = :id";
    $update_stmt = $conn->prepare($update_query);
    $update_stmt->bindParam(':advice', $advice);
    $update_stmt->bindParam(':id', $health_id);
    $update_stmt->execute();

    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "advice" => $advice,
        "health_id" => $health_id,
    ]);

} catch (Exception $e) {
    // FALLBACK: Rule-based Advice if AI fails (for demo purposes)
    $fallback_advice = "Kesehatan Anda adalah prioritas. ";
    
    if ($health['bmi'] >= 25) {
        $fallback_advice .= "Untuk menurunkan berat badan secara perlahan, kurangi asupan gula dan karbohidrat olahan, serta rutinkan olahraga ringan seperti jalan kaki 30 menit sehari. ";
    } elseif ($health['bmi'] < 18.5) {
        $fallback_advice .= "Tingkatkan asupan protein dan kalori sehat seperti kacang-kacangan dan alpukat untuk mencapai berat badan ideal. ";
    } else {
        $fallback_advice .= "Pertahankan berat badan ideal Anda dengan pola makan seimbang. ";
    }

    if ($health['jam_tidur'] < 7) {
        $fallback_advice .= "Usahakan menambah jam tidur Anda (minimal 7-8 jam) agar tubuh bisa memulihkan energi dengan maksimal.";
    } elseif ($health['detak_jantung'] > 100) {
        $fallback_advice .= "Detak jantung Anda cukup tinggi saat istirahat, perbanyak relaksasi dan kurangi konsumsi kafein.";
    } else {
        $fallback_advice .= "Tetap aktif dan jaga kualitas tidur Anda setiap hari.";
    }

    // Save fallback advice to database
    $update_query = "UPDATE health_data SET ai_advice = :advice WHERE id = :id";
    $update_stmt = $conn->prepare($update_query);
    $update_stmt->bindParam(':advice', $fallback_advice);
    $update_stmt->bindParam(':id', $health_id);
    $update_stmt->execute();

    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "advice" => $fallback_advice,
        "health_id" => $health_id,
        "note" => "Fallback mode activated"
    ]);
}
