# Diagram Sistem HealthSync

Berikut adalah diagram Usecase, Entity Relationship Diagram (ERD), dan Activity Diagram untuk aplikasi HealthSync.

## 1. Usecase Diagram

Diagram ini menggambarkan interaksi antara pengguna (User) dengan sistem HealthSync.

```mermaid
usecaseDiagram
    actor User

    rectangle HealthSync {
        usecase "Registrasi Akun" as UC1
        usecase "Login / Autentikasi" as UC2
        usecase "Melihat Dashboard" as UC3
        usecase "Input Data Kesehatan" as UC4
        usecase "Melihat Riwayat Kesehatan" as UC5
        usecase "Mendapatkan Saran AI" as UC6
        usecase "Logout" as UC7
    }

    User --> UC1
    User --> UC2
    User --> UC3
    User --> UC4
    User --> UC5
    User --> UC6
    User --> UC7

    UC3 ..> UC2 : include
    UC4 ..> UC2 : include
    UC5 ..> UC2 : include
    UC6 ..> UC4 : include
    UC7 ..> UC2 : include
```

## 2. Entity Relationship Diagram (ERD)

Diagram ini menunjukkan struktur tabel pada database `healthsync` beserta relasinya.

```mermaid
erDiagram
    USERS ||--o{ LOGIN_SESSIONS : "memiliki"
    USERS ||--o{ HEALTH_DATA : "mencatat"

    USERS {
        int id PK
        varchar(100) name
        varchar(100) email
        varchar(255) password
        datetime created_at
    }

    LOGIN_SESSIONS {
        int id PK
        int user_id FK
        varchar(64) token
        datetime login_at
        datetime logout_at
        varchar(45) ip_address
        boolean is_active
    }

    HEALTH_DATA {
        int id PK
        int user_id FK
        float tinggi_badan
        float berat_badan
        float jam_tidur
        int detak_jantung
        text ai_advice
        float bmi
        varchar(30) bmi_status
        datetime created_at
    }
```

## 3. Activity Diagram (Input Data Kesehatan + Saran AI)

Diagram ini menjelaskan alur sistem dari sisi pengguna maupun sisi server (termasuk validasi, otomasi database MySQL, dan integrasi AI Hugging Face) ketika pengguna menyimpan data kesehatan baru.

```mermaid
stateDiagram-v2
    [*] --> FormInput : User Membuka Form
    FormInput --> IsiData : User Mengisi Data (Tinggi, Berat, Jam Tidur, Detak Jantung)
    IsiData --> Submit : Klik "Simpan & Dapatkan Saran AI"
    
    Submit --> API : Frontend Mengirim Request ke Backend (PHP)
    API --> ValidasiToken : Cek Token Auth (Middleware)
    
    state if_token <<choice>>
    ValidasiToken --> if_token
    
    if_token --> ErrorAuth : Token Tidak Valid / Expired
    if_token --> DatabaseProcedure : Token Valid (Panggil sp_insert_health_data)
    
    DatabaseProcedure --> ValidasiDB : validate_health_data()
    
    state if_valid <<choice>>
    ValidasiDB --> if_valid
    
    if_valid --> HitungBMI : Data Masuk Akal
    if_valid --> ErrorValidasi : Nilai Tidak Wajar
    
    HitungBMI --> StatusBMI : calculate_bmi() & get_bmi_status()
    StatusBMI --> SimpanDB : INSERT ke tabel health_data
    
    SimpanDB --> ResponseSuccess : Mengembalikan Data Baru (termasuk ID)
    ResponseSuccess --> RequestAI : Frontend Memanggil generate_advice.php
    
    RequestAI --> HuggingFace : Backend Mengirim Prompt ke Hugging Face API
    HuggingFace --> SaveAdvice : Saran AI Diterima & Disimpan ke Database
    SaveAdvice --> TampilSaran : Frontend Menampilkan Modal Saran AI
    TampilSaran --> Dashboard : User Kembali ke Dashboard
    
    ErrorAuth --> Login : Redirect ke Halaman Login
    ErrorValidasi --> TampilError : Mengirim Pesan Error
    TampilError --> FormInput : Menampilkan Pesan Error di Form
    
    Dashboard --> [*]
    Login --> [*]
```
