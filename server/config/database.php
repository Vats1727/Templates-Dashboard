<?php

class Database {
    private static $pdo = null;

    public function connect() {
        if (self::$pdo === null) {
            $dbPath = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'data' . DIRECTORY_SEPARATOR . 'database.sqlite';
            $dsn = "sqlite:" . $dbPath;
            
            try {
                self::$pdo = new PDO($dsn);
                self::$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
                self::$pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
                $this->initialize();
            } catch (PDOException $e) {
                error_log("DB Connection Failure: " . $e->getMessage());
                http_response_code(500);
                echo json_encode(["status" => "error", "message" => "Database unreachable."]);
                exit;
            }
        }
        return self::$pdo;
    }

    public static function getConnection() {
        $db = new Database();
        return $db->connect();
    }

    private function initialize() {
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

        try {
            self::$pdo->exec("ALTER TABLE users ADD COLUMN reset_otp TEXT DEFAULT NULL");
        } catch (Exception $e) { /* column probably exists */ }

        try {
            self::$pdo->exec("ALTER TABLE users ADD COLUMN otp_expires DATETIME DEFAULT NULL");
        } catch (Exception $e) { /* column probably exists */ }

        // 2. Seed Default Admin User if not exists
        $check = self::$pdo->query("SELECT COUNT(*) FROM users")->fetchColumn();
        if ($check == 0) {
            $passHash = password_hash("vatsal123", PASSWORD_DEFAULT);
            $stmt = self::$pdo->prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)");
            $stmt->execute(['Vatsal Parmar', 'vatsalparmar1742002@gmail.com', $passHash]);
        }

        // 3. Ensure Categories Table Exists
        self::$pdo->exec("CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )");

        // Seed default fallback category if table is empty
        $cCheck = self::$pdo->query("SELECT COUNT(*) FROM categories")->fetchColumn();
        if ($cCheck == 0) {
            $stmt = self::$pdo->prepare("INSERT INTO categories (name) VALUES (?)");
            try {
                $stmt->execute(['General']);
            } catch (Exception $e) {}
        }

        // 4. Ensure Templates Table Exists
        self::$pdo->exec("CREATE TABLE IF NOT EXISTS templates (
            id TEXT PRIMARY KEY,
            display_name TEXT NOT NULL,
            path TEXT NOT NULL,
            admin_path TEXT NOT NULL,
            icon TEXT DEFAULT NULL,
            preview_image TEXT DEFAULT NULL,
            category TEXT DEFAULT 'General',
            is_paid INTEGER DEFAULT 0,
            price REAL DEFAULT 19.99,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            admin_email TEXT DEFAULT '',
            admin_password TEXT DEFAULT '',
            description TEXT DEFAULT 'No description provided.',
            features TEXT DEFAULT '[]',
            screenshots TEXT DEFAULT '[]'
        )");

        // 5. Ensure Payments Table Exists
        self::$pdo->exec("CREATE TABLE IF NOT EXISTS payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            template_id TEXT NOT NULL,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            phone TEXT NOT NULL,
            payment_id TEXT NOT NULL,
            payment_mode TEXT DEFAULT 'online',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )");

        // Migrations for payments table license keys
        try {
            self::$pdo->exec("ALTER TABLE payments ADD COLUMN license_key TEXT DEFAULT NULL");
        } catch (Exception $e) { /* column exists */ }

        try {
            self::$pdo->exec("ALTER TABLE payments ADD COLUMN license_used INTEGER DEFAULT 0");
        } catch (Exception $e) { /* column exists */ }

        try {
            self::$pdo->exec("ALTER TABLE payments ADD COLUMN license_domain TEXT DEFAULT NULL");
        } catch (Exception $e) { /* column exists */ }

        try {
            self::$pdo->exec("ALTER TABLE payments ADD COLUMN license_activated_at DATETIME DEFAULT NULL");
        } catch (Exception $e) { /* column exists */ }

        try {
            self::$pdo->exec("ALTER TABLE payments ADD COLUMN payment_mode TEXT DEFAULT 'online'");
        } catch (Exception $e) { /* column exists */ }

        try {
            self::$pdo->exec("ALTER TABLE payments ADD COLUMN download_count INTEGER DEFAULT 0");
        } catch (Exception $e) { /* column exists */ }

        try {
            self::$pdo->exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_payments_license_key ON payments (license_key)");
        } catch (Exception $e) { /* index exists */ }

        try {
            self::$pdo->exec("ALTER TABLE payments ADD COLUMN installation_id TEXT DEFAULT NULL");
        } catch (Exception $e) { /* column exists */ }

        try {
            self::$pdo->exec("ALTER TABLE payments ADD COLUMN registered_host TEXT DEFAULT NULL");
        } catch (Exception $e) { /* column exists */ }

        try {
            self::$pdo->exec("ALTER TABLE payments ADD COLUMN root_domain TEXT DEFAULT NULL");
        } catch (Exception $e) { /* column exists */ }

        try {
            self::$pdo->exec("ALTER TABLE payments ADD COLUMN installation_type TEXT DEFAULT NULL");
        } catch (Exception $e) { /* column exists */ }

        try {
            self::$pdo->exec("ALTER TABLE payments ADD COLUMN activated_at DATETIME DEFAULT NULL");
        } catch (Exception $e) { /* column exists */ }

        try {
            self::$pdo->exec("ALTER TABLE payments ADD COLUMN last_verified_at DATETIME DEFAULT NULL");
        } catch (Exception $e) { /* column exists */ }

        try {
            self::$pdo->exec("ALTER TABLE payments ADD COLUMN status TEXT DEFAULT 'Pending'");
        } catch (Exception $e) { /* column exists */ }

        // Clean up any test payment residues from global templates
        self::$pdo->exec("UPDATE templates SET is_paid = 0");

        // Auto-migrations for template details columns
        try {
            self::$pdo->exec("ALTER TABLE templates ADD COLUMN description TEXT DEFAULT 'No description provided.'");
        } catch (Exception $e) { /* column exists */ }

        try {
            self::$pdo->exec("ALTER TABLE templates ADD COLUMN features TEXT DEFAULT '[]'");
        } catch (Exception $e) { /* column exists */ }

        try {
            self::$pdo->exec("ALTER TABLE templates ADD COLUMN screenshots TEXT DEFAULT '[]'");
        } catch (Exception $e) { /* column exists */ }

        // Auto-migration from projects.json if table is empty
        $tCheck = self::$pdo->query("SELECT COUNT(*) FROM templates")->fetchColumn();
        $jsonPath = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'data' . DIRECTORY_SEPARATOR . 'projects.json';
        if ($tCheck == 0 && file_exists($jsonPath)) {
            $jsonContent = file_get_contents($jsonPath);
            $projects = json_decode($jsonContent, true) ?: [];
            foreach ($projects as $p) {
                $id = $p['id'] ?? '';
                if (empty($id)) continue;
                $displayName = $p['displayName'] ?? '';
                $path = $p['path'] ?? '/' . $id . '/';
                $adminPath = $p['adminPath'] ?? '/' . $id . '/admin';
                $icon = $p['icon'] ?? null;
                $previewImage = $p['preview_image'] ?? null;
                $category = $p['category'] ?? 'General';
                $isPaid = $p['is_paid'] ?? 0;
                $price = $p['price'] ?? 19.99;
                $createdAt = $p['createdAt'] ?? date('Y-m-d H:i:s');
                $updatedAt = $p['updatedAt'] ?? date('Y-m-d H:i:s');
                $adminEmail = $p['adminEmail'] ?? '';
                $adminPassword = $p['adminPassword'] ?? '';
                $description = $p['description'] ?? 'No description provided.';
                $features = isset($p['features']) ? json_encode($p['features']) : '[]';
                $screenshots = isset($p['screenshots']) ? json_encode($p['screenshots']) : '[]';
                
                try {
                    $stmt = self::$pdo->prepare("INSERT INTO templates (id, display_name, path, admin_path, icon, preview_image, category, is_paid, price, created_at, updated_at, admin_email, admin_password, description, features, screenshots) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
                    $stmt->execute([$id, $displayName, $path, $adminPath, $icon, $previewImage, $category, $isPaid, $price, $createdAt, $updatedAt, $adminEmail, $adminPassword, $description, $features, $screenshots]);
                } catch (Exception $e) {
                    error_log("Failed migrating template $id: " . $e->getMessage());
                }
            }
            @rename($jsonPath, $jsonPath . '.bak');
        }

        // Live Auto-migration: Convert existing text categories inside DB rows to dynamic numeric Category IDs lists
        try {
            $templatesList = self::$pdo->query("SELECT id, category FROM templates")->fetchAll();
            $categoriesList = self::$pdo->query("SELECT id, name FROM categories")->fetchAll();
            $catMap = [];
            foreach ($categoriesList as $c) {
                $catMap[strtolower(trim($c['name']))] = $c['id'];
            }

            $generalId = $catMap['general'] ?? '';

            foreach ($templatesList as $t) {
                $currentCat = trim($t['category'] ?? '');
                
                if (empty($currentCat)) {
                    if ($generalId) {
                        $stmt = self::$pdo->prepare("UPDATE templates SET category = ? WHERE id = ?");
                        $stmt->execute([$generalId, $t['id']]);
                    }
                    continue;
                }

                $parts = explode(',', $currentCat);
                $newIds = [];
                $hasName = false;
                foreach ($parts as $p) {
                    $pClean = strtolower(trim($p));
                    if (isset($catMap[$pClean])) {
                        $newIds[] = $catMap[$pClean];
                        $hasName = true;
                    } else if (is_numeric($pClean)) {
                        $newIds[] = intval($pClean);
                    }
                }

                if ($hasName && !empty($newIds)) {
                    $idsStr = implode(', ', $newIds);
                    $stmt = self::$pdo->prepare("UPDATE templates SET category = ? WHERE id = ?");
                    $stmt->execute([$idsStr, $t['id']]);
                }
            }
        } catch (Exception $e) {
            error_log("Auto Category migration error: " . $e->getMessage());
        }
    }
}
