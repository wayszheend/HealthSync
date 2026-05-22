-- ============================================
-- HealthSync Database Schema
-- Aplikasi Monitoring Kesehatan
-- ============================================

-- Buat database
CREATE DATABASE IF NOT EXISTS healthsync;
USE healthsync;

-- ============================================
-- TABEL 1: users
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================
-- TABEL 2: login_sessions
-- ============================================
CREATE TABLE IF NOT EXISTS login_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(64) NOT NULL UNIQUE,
    login_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    logout_at DATETIME NULL,
    ip_address VARCHAR(45) NULL,
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- TABEL 3: health_data
-- ============================================
CREATE TABLE IF NOT EXISTS health_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    tinggi_badan FLOAT NOT NULL,
    berat_badan FLOAT NOT NULL,
    jam_tidur FLOAT NOT NULL,
    detak_jantung INT NOT NULL,
    ai_advice TEXT NULL,
    bmi FLOAT NULL,
    bmi_status VARCHAR(30) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;




-- ============================================
-- FUNCTION 1: calculate_bmi
-- Menghitung BMI = berat / (tinggi_m)^2
-- ============================================
DROP FUNCTION IF EXISTS calculate_bmi;
DELIMITER //
CREATE FUNCTION calculate_bmi(tinggi FLOAT, berat FLOAT)
RETURNS FLOAT
DETERMINISTIC
BEGIN
    DECLARE tinggi_m FLOAT;
    DECLARE bmi FLOAT;
    
    IF tinggi <= 0 OR berat <= 0 THEN
        RETURN NULL;
    END IF;
    
    SET tinggi_m = tinggi / 100;
    SET bmi = berat / (tinggi_m * tinggi_m);
    RETURN ROUND(bmi, 1);
END //
DELIMITER ;

-- ============================================
-- FUNCTION 2: get_bmi_status
-- Return status BMI berdasarkan klasifikasi WHO
-- ============================================
DROP FUNCTION IF EXISTS get_bmi_status;
DELIMITER //
CREATE FUNCTION get_bmi_status(bmi FLOAT)
RETURNS VARCHAR(30)
DETERMINISTIC
BEGIN
    IF bmi IS NULL THEN
        RETURN NULL;
    ELSEIF bmi < 18.5 THEN
        RETURN 'Kurus';
    ELSEIF bmi >= 18.5 AND bmi <= 24.9 THEN
        RETURN 'Normal';
    ELSEIF bmi >= 25.0 AND bmi <= 29.9 THEN
        RETURN 'Kelebihan Berat';
    ELSE
        RETURN 'Obesitas';
    END IF;
END //
DELIMITER ;

-- ============================================
-- FUNCTION 3: get_avg_sleep_duration
-- Rata-rata jam tidur user
-- ============================================
DROP FUNCTION IF EXISTS get_avg_sleep_duration;
DELIMITER //
CREATE FUNCTION get_avg_sleep_duration(p_user_id INT)
RETURNS FLOAT
READS SQL DATA
BEGIN
    DECLARE avg_sleep FLOAT;
    
    SELECT ROUND(AVG(jam_tidur), 1)
    INTO avg_sleep
    FROM health_data
    WHERE user_id = p_user_id;
    
    IF avg_sleep IS NULL THEN
        RETURN 0;
    END IF;
    
    RETURN avg_sleep;
END //
DELIMITER ;

-- ============================================
-- FUNCTION 4: validate_health_data
-- Validasi semua data dalam range valid
-- ============================================
DROP FUNCTION IF EXISTS validate_health_data;
DELIMITER //
CREATE FUNCTION validate_health_data(
    p_tinggi FLOAT,
    p_berat FLOAT,
    p_jam_tidur FLOAT,
    p_detak INT
)
RETURNS BOOLEAN
DETERMINISTIC
BEGIN
    IF p_tinggi < 50 OR p_tinggi > 250 THEN
        RETURN FALSE;
    END IF;
    IF p_berat < 10 OR p_berat > 300 THEN
        RETURN FALSE;
    END IF;
    IF p_jam_tidur < 0 OR p_jam_tidur > 24 THEN
        RETURN FALSE;
    END IF;
    IF p_detak < 30 OR p_detak > 220 THEN
        RETURN FALSE;
    END IF;
    RETURN TRUE;
END //
DELIMITER ;

-- ============================================
-- STORED PROCEDURE 1: sp_insert_health_data
-- Validasi → Hitung BMI → Insert
-- ============================================
DROP PROCEDURE IF EXISTS sp_insert_health_data;
DELIMITER //
CREATE PROCEDURE sp_insert_health_data(
    IN p_user_id INT,
    IN p_tinggi FLOAT,
    IN p_berat FLOAT,
    IN p_jam_tidur FLOAT,
    IN p_detak INT
)
BEGIN
    DECLARE v_bmi FLOAT;
    DECLARE v_status VARCHAR(30);
    DECLARE v_valid BOOLEAN;
    
    -- Validasi data
    SET v_valid = validate_health_data(p_tinggi, p_berat, p_jam_tidur, p_detak);
    
    IF v_valid = FALSE THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Data kesehatan tidak valid. Pastikan semua nilai dalam range yang benar.';
    END IF;
    
    -- Hitung BMI
    SET v_bmi = calculate_bmi(p_tinggi, p_berat);
    
    -- Tentukan status BMI
    SET v_status = get_bmi_status(v_bmi);
    
    -- Insert data
    INSERT INTO health_data (user_id, tinggi_badan, berat_badan, jam_tidur, detak_jantung, bmi, bmi_status)
    VALUES (p_user_id, p_tinggi, p_berat, p_jam_tidur, p_detak, v_bmi, v_status);
    
    -- Return inserted data
    SELECT * FROM health_data WHERE id = LAST_INSERT_ID();
END //
DELIMITER ;

-- ============================================
-- STORED PROCEDURE 2: sp_get_health_summary
-- Data terakhir + rata-rata + total record
-- ============================================
DROP PROCEDURE IF EXISTS sp_get_health_summary;
DELIMITER //
CREATE PROCEDURE sp_get_health_summary(IN p_user_id INT)
BEGIN
    -- Result 1: Data terakhir
    SELECT * FROM health_data 
    WHERE user_id = p_user_id 
    ORDER BY created_at DESC 
    LIMIT 1;
    
    -- Result 2: Summary
    SELECT 
        COUNT(*) as total_records,
        get_avg_sleep_duration(p_user_id) as avg_sleep_duration,
        ROUND(AVG(detak_jantung)) as avg_heart_rate,
        ROUND(AVG(bmi), 1) as avg_bmi
    FROM health_data
    WHERE user_id = p_user_id;
END //
DELIMITER ;



