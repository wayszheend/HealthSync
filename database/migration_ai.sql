-- ============================================
-- Migration: Replace Tekanan Darah with Jam Tidur + Add AI Advice
-- ============================================
USE healthsync;

-- Step 1: Alter table
ALTER TABLE health_data 
  DROP COLUMN IF EXISTS tekanan_sistolik,
  DROP COLUMN IF EXISTS tekanan_diastolik,
  ADD COLUMN IF NOT EXISTS jam_tidur FLOAT NOT NULL DEFAULT 0 AFTER berat_badan,
  ADD COLUMN IF NOT EXISTS ai_advice TEXT NULL AFTER detak_jantung;

-- Step 2: Drop old function
DROP FUNCTION IF EXISTS get_avg_blood_pressure;

-- Step 3: Create new sleep duration function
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

-- Step 4: Update validate function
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

-- Step 5: Update stored procedure for insert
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
    
    SET v_valid = validate_health_data(p_tinggi, p_berat, p_jam_tidur, p_detak);
    
    IF v_valid = FALSE THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Data kesehatan tidak valid. Pastikan semua nilai dalam range yang benar.';
    END IF;
    
    SET v_bmi = calculate_bmi(p_tinggi, p_berat);
    SET v_status = get_bmi_status(v_bmi);
    
    INSERT INTO health_data (user_id, tinggi_badan, berat_badan, jam_tidur, detak_jantung, bmi, bmi_status)
    VALUES (p_user_id, p_tinggi, p_berat, p_jam_tidur, p_detak, v_bmi, v_status);
    
    SELECT * FROM health_data WHERE id = LAST_INSERT_ID();
END //
DELIMITER ;

-- Step 6: Update summary procedure
DROP PROCEDURE IF EXISTS sp_get_health_summary;
DELIMITER //
CREATE PROCEDURE sp_get_health_summary(IN p_user_id INT)
BEGIN
    SELECT * FROM health_data 
    WHERE user_id = p_user_id 
    ORDER BY created_at DESC 
    LIMIT 1;
    
    SELECT 
        COUNT(*) as total_records,
        get_avg_sleep_duration(p_user_id) as avg_sleep_duration,
        ROUND(AVG(detak_jantung)) as avg_heart_rate,
        ROUND(AVG(bmi), 1) as avg_bmi
    FROM health_data
    WHERE user_id = p_user_id;
END //
DELIMITER ;
