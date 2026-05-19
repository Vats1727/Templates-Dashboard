<?php

class Database {
    private static $pdo = null;

    public static function getConnection() {
        if (self::$pdo === null) {
            $dbPath = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'data' . DIRECTORY_SEPARATOR . 'database.sqlite';
            $dsn = "sqlite:" . $dbPath;
            
            try {
                self::$pdo = new PDO($dsn);
                self::$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
                self::$pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
                self::initialize();
            } catch (PDOException $e) {
                error_log("DB Connection Failure: " . $e->getMessage());
                http_response_code(500);
                echo json_encode(["status" => "error", "message" => "Database unreachable."]);
                exit;
            }
        }
        return self::$pdo;
    }

    private static function initialize() {
        // 1. Ensure User Table Exists
        self::$pdo->exec("CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            reset_otp TEXT DEFAULT NULL,
            otp_expires DATETIME DEFAULT NULL
        )");

        // Migration for existing users table (SQLite handles this gracefully with TRY/CATCH if column exists error happens, 
        // but it's safer to check if column exists first)
        try {
            self::$pdo->exec("ALTER TABLE users ADD COLUMN reset_otp TEXT DEFAULT NULL");
        } catch (Exception $e) { /* column probably exists */ }

        try {
            self::$pdo->exec("ALTER TABLE users ADD COLUMN otp_expires DATETIME DEFAULT NULL");
        } catch (Exception $e) { /* column probably exists */ }

        // 2. Seed Default Admin User if not exists
        $check = self::$pdo->query("SELECT COUNT(*) FROM users")->fetchColumn();
        if ($check == 0) {
            // Target password: admin123# (hashed strictly)
            $passHash = password_hash("admin123#", PASSWORD_DEFAULT);
            $stmt = self::$pdo->prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)");
            $stmt->execute(['Admin', 'admin@gmail.com', $passHash]);
        }
    }
}
