# Dokumentasi Teknis HealthSync

Dokumen ini dibuat sebagai referensi pribadi untuk memahami keseluruhan arsitektur, teknologi, dan logika (function) yang berjalan di balik aplikasi **HealthSync**.

---

## 1. Teknologi & Bahasa Pemrograman
Aplikasi ini dibangun menggunakan arsitektur web modern yang memisahkan antara *Frontend* (antarmuka pengguna) dan *Backend* (server & database) untuk performa dan keamanan terbaik.

*   **Frontend (Antarmuka Pengguna):**
    *   **JavaScript (React.js + Vite):** Digunakan untuk membangun komponen halaman web interaktif (seperti Dashboard, Form, Chart). Vite digunakan sebagai tool build yang sangat cepat.
    *   **CSS (Vanilla):** Digunakan untuk mendesain gaya UI (warna emerald, glassmorphism, animasi) secara independen tanpa library agar kode lebih bersih.
    *   **HTML:** Struktur dasar kerangka web.
*   **Backend (Server REST API):**
    *   **PHP (Versi 8.0+):** Bahasa server utama yang bertugas menerima *request* dari React, memproses logika keamanan (login/token), dan berkomunikasi dengan Database. Menggunakan protokol PDO (*PHP Data Objects*) yang aman dari serangan *SQL Injection*.
*   **Database:**
    *   **MySQL / MariaDB:** Database relasional yang tidak hanya menyimpan data, tapi juga memproses logika komputasi otomatis (seperti hitung BMI) melalui teknologi *Stored Procedure* dan *SQL Functions*.

---

## 2. Struktur Database
Database bernama `healthsync` terdiri dari 4 tabel utama yang saling berelasi:

### A. Tabel Utama (Tables)
1.  **`users`**: Menyimpan data rahasia pendaftar.
    *   *Field penting:* `id` (Primary Key), `name`, `email`, `password` (disandikan/hashed).
2.  **`login_sessions`**: Menyimpan token keamanan (kunci sandi acak). Setiap kali user login, token dibuat di sini agar user tetap masuk tanpa perlu ketik sandi berulang kali.
    *   *Field penting:* `token`, `user_id` (berelasi ke `users`), `is_active` (status valid token).
3.  **`health_data`**: Tabel krusial penyimpan rekam jejak kesehatan harian pasien.
    *   *Field input:* `tinggi_badan`, `berat_badan`, `tekanan_sistolik`, `tekanan_diastolik`, `detak_jantung`.
    *   *Field otomatis:* `bmi`, `bmi_status` (diisi secara otomatis oleh database).
4.  **`health_articles`**: Data statis untuk artikel edukatif.
    *   *Field penting:* `title`, `category`, `content`.

---

## 3. Logika Otomatisasi (Database Functions & Procedures)
Kelebihan utama aplikasi ini adalah menggunakan kemampuan MySQL untuk menghitung matematika secara mandiri, sehingga meringankan beban server PHP.

### A. SQL Functions (Fungsi Rumus)
Function adalah rumus paten di dalam database yang dipanggil untuk menghasilkan satu nilai pasti:
1.  **`calculate_bmi(berat, tinggi)`**: 
    Fungsi matematika yang mengubah tinggi CM ke Meter, lalu membagi berat dengan kuadrat tinggi untuk mendapatkan angka BMI (contoh: `22.5`).
2.  **`get_bmi_status(bmi)`**: 
    Logika percabangan (IF-ELSE) yang mengubah angka BMI menjadi label: "Kurus", "Normal", "Kelebihan Berat", atau "Obesitas" berdasarkan standar WHO.
3.  **`validate_health_data(...)`**: 
    Fungsi pengawas. Jika user menginput nilai yang tidak masuk akal (contoh: tinggi 500cm atau detak jantung 10bpm), fungsi ini akan menolak dan menghentikan proses save.
4.  **`get_avg_blood_pressure(user_id)`**: 
    Secara otomatis mencari dan merata-ratakan seluruh nilai tekanan darah history dari satu pengguna menjadi format baca yang enak "120/80".

### B. Stored Procedures (Buku Resep Eksekusi)
Procedure adalah kumpulan fungsi dan rutinitas langkah demi langkah untuk melakukan rutinitas yang panjang:
1.  **`sp_insert_health_data`**: 
    *(Ini adalah otak utama saat user klik "Simpan Data")*
    *   **Langkah 1:** Memanggil `validate_health_data()` untuk mengecek kewajaran input.
    *   **Langkah 2:** Memanggil `calculate_bmi()` untuk mendapat nilai otomatis.
    *   **Langkah 3:** Memanggil `get_bmi_status()` untuk merekam status.
    *   **Langkah 4:** Memasukkan semua data akhir tersebut secara permanen ke tabel `health_data`.
2.  **`sp_get_health_summary`**:
    *(Ini adalah otak utama untuk halaman Dashboard)*
    *   Mengambil total data record.
    *   Menghitung rata-rata semua nilai kesehatan (BMI dan Detak Jantung) seorang pengguna dari awal hingga akhir.

---

## 4. Keamanan & Alur Kerja (Workflow)

Bagaimana sistem saling terkunci rapat secara keamanan? Kita menggunakan sistem otentikasi **Token Bearer berbasis Header**.

1.  **Registrasi:** PHP menerima data dari React. PHP mengacak (Hasing) *password* via algoritma `bcrypt` lalu menyimpannya ke MySQL.
2.  **Login:** Saat berhasil login, PHP mengeluarkan **64-karakter huruf/angka acak (Token)**. Token disimpan di `login_sessions` dan dikirim kembali ke React.
3.  **Local Storage:** React menyimpan token tersebut ke memory browser user (`localStorage`).
4.  **Perlindungan Data (Middleware):** Saat React mau ambil data Dashboard, React menitipkan Token tersebut ke kurir (dalam format `Authorization Header`). Sebelum PHP melayani permintaan, file `middleware/auth.php` bertugas sebagai satpam; ia mencocokkan Token tersebut dengan yang ada di MySQL. Jika sah, baru data dikembalikan.

### Fungsi Utama di Frontend (React)
*   **`services/api.js`**: File ini adalah jembatan *kurir* yang bertugas menghubungkan React dengan PHP. Jika API berubah, kita cukup merubah setingan pusat di file ini. Ini dilengkapi *proxy Vite* untuk menghindari bentrok URL domain (CORS).
*   **`AuthContext.jsx`**: Layanan *State Global*. Ia bertugas merekam apakah "Saya sedang masuk atau belum" sehingga halaman diatur secara logika (Route Guard / ProtectedRoute), melindungi user acak yang mencoba masuk link `/dashboard` tanpa login.
