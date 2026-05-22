-- ============================================
-- Migration: Admin Panel (Doctor Dashboard)
-- Tabel baru: doctors, doctor_advice
-- ============================================
USE healthsync;

-- ============================================
-- TABEL: doctors
-- Akun admin/dokter terpisah dari users
-- ============================================
CREATE TABLE IF NOT EXISTS doctors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    specialization VARCHAR(100) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================
-- TABEL: doctor_sessions
-- Session login dokter
-- ============================================
CREATE TABLE IF NOT EXISTS doctor_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    doctor_id INT NOT NULL,
    token VARCHAR(64) NOT NULL UNIQUE,
    login_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    logout_at DATETIME NULL,
    ip_address VARCHAR(45) NULL,
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- TABEL: doctor_advice
-- Saran dari dokter per health record
-- ============================================
CREATE TABLE IF NOT EXISTS doctor_advice (
    id INT AUTO_INCREMENT PRIMARY KEY,
    health_data_id INT NOT NULL,
    doctor_id INT NOT NULL,
    advice TEXT NOT NULL,
    recommended_activities VARCHAR(500) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (health_data_id) REFERENCES health_data(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- Insert dokter default untuk testing
-- Password: admin123 (bcrypt hash)
-- ============================================
INSERT INTO doctors (name, email, password, specialization) VALUES
('Dr. Admin', 'admin@healthsync.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Umum');
