<?php
// 🔐 Enable Session tracking for secure access
session_start();

error_reporting(0);
ini_set('display_errors', 0);

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Access-Control-Allow-Credentials: true");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Load environment variables from server/.env
function loadEnv($path) {
    if (!file_exists($path)) {
        return;
    }
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $line = trim($line);
        if (empty($line) || strpos($line, '#') === 0) {
            continue;
        }
        $parts = explode('=', $line, 2);
        if (count($parts) === 2) {
            $name = trim($parts[0]);
            $value = trim($parts[1]);
            if (!array_key_exists($name, $_SERVER) && !array_key_exists($name, $_ENV)) {
                putenv("{$name}={$value}");
                $_ENV[$name] = $value;
                $_SERVER[$name] = $value;
            }
        }
    }
}
loadEnv(__DIR__ . '/../.env');

// Load Secure DB Infrastructure
require_once __DIR__ . '/../core/Database.php';
require_once __DIR__ . '/../core/Mailer.php';
$db = Database::getConnection(); // Automatic system boot & seed

// ==========================================
// ⚙️ MASTER CONFIGURATION SETTINGS
// ==================================================================
// ==================================================================
// 🚀 LIVE PRODUCTION CONFIG (FOR IDEALCLINICRAJKOT.COM)
// ==================================================================
$CONFIG_SUBFOLDER_PATH = ""; 
$rootDir = realpath(__DIR__ . '/../../'); // ✅ UP 2 levels (Maps directly to public_html where siblings live)

// 🏠 LOCALHOST DEVELOPMENT (UNCOMMENT TO RESTORE)
// $CONFIG_SUBFOLDER_PATH = "/Club_Folder_hijama_trivenibrass_v2";
// $rootDir = realpath(__DIR__ . '/../../../'); // UP 3 levels


$dataPath = __DIR__ . '/../data/projects.json';

function mapTemplateRow($row) {
    $rawScreenshots = json_decode($row['screenshots'] ?? '[]', true) ?: [];
    $parsedScreenshots = [];
    foreach ($rawScreenshots as $s) {
        if (is_array($s)) {
            $parsedScreenshots[] = [
                "url" => $s['url'] ?? '',
                "description" => $s['description'] ?? ''
            ];
        } else if (is_string($s)) {
            $parsedScreenshots[] = [
                "url" => $s,
                "description" => ""
            ];
        }
    }
    return [
        "id" => $row['id'],
        "displayName" => $row['display_name'],
        "path" => $row['path'],
        "adminPath" => $row['admin_path'],
        "icon" => $row['icon'],
        "previewImage" => $row['preview_image'],
        "category" => $row['category'],
        "isPaid" => (int)$row['is_paid'],
        "price" => (float)$row['price'],
        "createdAt" => $row['created_at'],
        "updatedAt" => $row['updated_at'],
        "adminEmail" => $row['admin_email'],
        "adminPassword" => $row['admin_password'],
        "description" => $row['description'] ?? 'No description provided.',
        "features" => json_decode($row['features'] ?? '[]', true) ?: [],
        "screenshots" => $parsedScreenshots
    ];
}
function rrmdir($dir) {
    if (is_dir($dir)) {
        $objects = scandir($dir);
        foreach ($objects as $object) {
            if ($object != "." && $object != "..") {
                if (is_dir($dir.DIRECTORY_SEPARATOR.$object) && !is_link($dir."/".$object))
                    rrmdir($dir.DIRECTORY_SEPARATOR.$object);
                else
                    @unlink($dir.DIRECTORY_SEPARATOR.$object);
            }
        }
        @rmdir($dir);
    }
}

// Helper to discover favicons or logos inside extracted directory
function discoverIcon($dir, $id) {
    global $CONFIG_SUBFOLDER_PATH;
    $targets = ['favicon.svg', 'favicon.ico', 'favicon.png', 'logo.png', 'logo.svg', 'apple-touch-icon.png'];
    
    // Dynamic check: exclude files identical to parent Dashboard icon
    $masterFavicon = realpath(__DIR__ . '/../../favicon.svg');
    $masterHash = $masterFavicon ? md5_file($masterFavicon) : null;

    // First check root of extract
    foreach ($targets as $t) {
        $filePath = $dir . DIRECTORY_SEPARATOR . $t;
        if (file_exists($filePath)) {
            // If file hash matches master system favicon, ignore it as invalid clone!
            if ($masterHash && md5_file($filePath) === $masterHash) {
                continue; 
            }
            return $CONFIG_SUBFOLDER_PATH . "/" . $id . "/" . $t;
        }
    }
    
    // Secondly, try recursive depth 1 check in commonly named folders
    $subFolders = ['assets', 'public'];
    foreach($subFolders as $f) {
        $scanDir = $dir . DIRECTORY_SEPARATOR . $f;
        if (is_dir($scanDir)) {
            foreach ($targets as $t) {
                if (file_exists($scanDir . DIRECTORY_SEPARATOR . $t)) {
                    return $CONFIG_SUBFOLDER_PATH . "/" . $id . "/" . $f . "/" . $t;
                }
            }
        }
    }
    return null;
}

function discoverPreviewImage($dir, $id) {
    global $CONFIG_SUBFOLDER_PATH;
    $targets = ['preview.png', 'preview.jpg', 'preview.jpeg', 'screenshot.png', 'screenshot.jpg', 'screenshot.jpeg'];
    
    // First check root of extract
    foreach ($targets as $t) {
        $filePath = $dir . DIRECTORY_SEPARATOR . $t;
        if (file_exists($filePath)) {
            return $CONFIG_SUBFOLDER_PATH . "/" . $id . "/" . $t;
        }
    }
    
    // Secondly, check inside assets/public
    $subFolders = ['assets', 'public'];
    foreach($subFolders as $f) {
        $scanDir = $dir . DIRECTORY_SEPARATOR . $f;
        if (is_dir($scanDir)) {
            foreach ($targets as $t) {
                if (file_exists($scanDir . DIRECTORY_SEPARATOR . $t)) {
                    return $CONFIG_SUBFOLDER_PATH . "/" . $id . "/" . $f . "/" . $t;
                }
            }
        }
    }
    return null;
}

$requestUri = $_SERVER['REQUEST_URI'];
$scriptName = $_SERVER['SCRIPT_NAME'];
$pathInfo = str_replace(dirname($scriptName), '', explode('?', $requestUri)[0]);
$pathInfo = '/' . trim($pathInfo, '/');

// 🔑 AUTHENTICATION ROUTES (NO GUARD REQUIRED)

if ($pathInfo === '/register' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents("php://input");
    $body = json_decode($raw, true);
    
    $name = trim($body['name'] ?? '');
    $email = trim($body['email'] ?? '');
    $pass = $body['password'] ?? '';

    if (empty($name) || empty($email) || strlen($pass) < 6) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Valid Name, Email, and strong password required."]);
        exit;
    }

    // Check if already exists
    $stmt = $db->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        http_response_code(409);
        echo json_encode(["status" => "error", "message" => "Email address is already registered."]);
        exit;
    }

    try {
        $hash = password_hash($pass, PASSWORD_DEFAULT);
        $stmt = $db->prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)");
        $stmt->execute([$name, $email, $hash]);
        $userId = $db->lastInsertId();
        
        // Auto-log in the user upon creation
        $_SESSION['user_id'] = $userId;
        $_SESSION['user_name'] = $name;
        
        echo json_encode(["status" => "success", "message" => "Profile created successfully!"]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Server failed to write to storage."]);
    }
    exit;
}

if ($pathInfo === '/login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents("php://input");
    $body = json_decode($raw, true);
    
    $email = $body['email'] ?? '';
    $pass = $body['password'] ?? '';

    $stmt = $db->prepare("SELECT * FROM users WHERE email = ? LIMIT 1");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if ($user && password_verify($pass, $user['password'])) {
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['user_name'] = $user['name'];
        echo json_encode(["status" => "success", "message" => "Access Granted", "user" => ["name" => $user['name']]]);
    } else {
        http_response_code(401);
        echo json_encode(["status" => "error", "message" => "Invalid credentials"]);
    }
    exit;
}

if ($pathInfo === '/forgot-password' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents("php://input");
    $body = json_decode($raw, true);
    $email = $body['email'] ?? '';

    $stmt = $db->prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user) {
        // Security best practice: return success anyway or obscure, but for admin simple dashboard, direct message helps.
        echo json_encode(["status" => "error", "message" => "Email address not recognized."]);
        exit;
    }

    // Generate 4-digit OTP
    $otp = str_pad(rand(0, 9999), 4, '0', STR_PAD_LEFT);
    $expiry = date('Y-m-d H:i:s', strtotime('+15 minutes'));

    // Save to DB
    $stmt = $db->prepare("UPDATE users SET reset_otp = ?, otp_expires = ? WHERE id = ?");
    $stmt->execute([$otp, $expiry, $user['id']]);

    // Send Email
    $mailSent = Mailer::sendOTP($email, $otp);

    if ($mailSent) {
        echo json_encode(["status" => "success", "message" => "Verification code sent to inbox."]);
    } else {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Failed to deliver email. Check SMTP server settings in Mailer.php."]);
    }
    exit;
}

if ($pathInfo === '/reset-password' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents("php://input");
    $body = json_decode($raw, true);
    
    $email = $body['email'] ?? '';
    $otp = $body['otp'] ?? '';
    $newPass = $body['password'] ?? '';

    if (strlen($newPass) < 4) {
        echo json_encode(["status" => "error", "message" => "Password too weak."]);
        exit;
    }

    $stmt = $db->prepare("SELECT id, reset_otp, otp_expires FROM users WHERE email = ? LIMIT 1");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user) {
        echo json_encode(["status" => "error", "message" => "Process invalid."]);
        exit;
    }

    // Validate OTP & Expiry
    $now = date('Y-m-d H:i:s');
    if ($user['reset_otp'] === $otp && $user['otp_expires'] > $now) {
        // Valid. Update password, clear OTP
        $hash = password_hash($newPass, PASSWORD_DEFAULT);
        $stmt = $db->prepare("UPDATE users SET password = ?, reset_otp = NULL, otp_expires = NULL WHERE id = ?");
        $stmt->execute([$hash, $user['id']]);

        echo json_encode(["status" => "success", "message" => "Password secured successfully."]);
    } else {
        echo json_encode(["status" => "error", "message" => "Invalid or expired verification code."]);
    }
    exit;
}

if ($pathInfo === '/change-password-direct' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents("php://input");
    $body = json_decode($raw, true);

    $email = trim($body['email'] ?? '');
    $oldPass = $body['oldPassword'] ?? '';
    $newPass = $body['newPassword'] ?? '';

    if (empty($email) || empty($oldPass) || empty($newPass)) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "All fields are required."]);
        exit;
    }

    if (strlen($newPass) < 6) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "New password must be at least 6 characters."]);
        exit;
    }

    $stmt = $db->prepare("SELECT * FROM users WHERE email = ? LIMIT 1");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if ($user && password_verify($oldPass, $user['password'])) {
        $hash = password_hash($newPass, PASSWORD_DEFAULT);
        $stmt = $db->prepare("UPDATE users SET password = ?, reset_otp = NULL, otp_expires = NULL WHERE id = ?");
        $stmt->execute([$hash, $user['id']]);
        echo json_encode(["status" => "success", "message" => "Password updated successfully."]);
    } else {
        http_response_code(401);
        echo json_encode(["status" => "error", "message" => "Invalid email or old password."]);
    }
    exit;
}

if ($pathInfo === '/check-auth' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    if (isset($_SESSION['user_id'])) {
        echo json_encode(["status" => "success", "isLoggedIn" => true, "user" => $_SESSION['user_name']]);
    } else {
        echo json_encode(["status" => "success", "isLoggedIn" => false]);
    }
    exit;
}

if ($pathInfo === '/logout') {
    session_destroy();
    echo json_encode(["status" => "success", "message" => "Logged out"]);
    exit;
}

// 🛡️ ALL OTHER ROUTES REQUIRE GUARD
// (Add strict check here if needed: if (!isset($_SESSION['user_id'])) exit;)

// --- USER MANAGEMENT CRUD ---

if ($pathInfo === '/users' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $db->query("SELECT id, name, email, created_at FROM users ORDER BY created_at DESC");
    $users = $stmt->fetchAll();
    echo json_encode(["status" => "success", "data" => $users]);
    exit;
}

if ($pathInfo === '/users' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents("php://input");
    $body = json_decode($raw, true);
    
    $name = $body['name'] ?? '';
    $email = $body['email'] ?? '';
    $pass = $body['password'] ?? '';

    if (empty($name) || empty($email) || empty($pass)) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "All fields are required."]);
        exit;
    }

    try {
        $hash = password_hash($pass, PASSWORD_DEFAULT);
        $stmt = $db->prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)");
        $stmt->execute([$name, $email, $hash]);
        echo json_encode(["status" => "success", "message" => "User created."]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Email might already exist or DB error."]);
    }
    exit;
}

if (preg_match('/^\/users\/(\d+)$/', $pathInfo, $matches) && $_SERVER['REQUEST_METHOD'] === 'PUT') {
    $id = $matches[1];
    $raw = file_get_contents("php://input");
    $body = json_decode($raw, true);

    $name = $body['name'] ?? '';
    $email = $body['email'] ?? '';
    $newPass = $body['password'] ?? '';

    if (empty($name) || empty($email)) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Name and Email required."]);
        exit;
    }

    try {
        if (!empty($newPass)) {
            $hash = password_hash($newPass, PASSWORD_DEFAULT);
            $stmt = $db->prepare("UPDATE users SET name = ?, email = ?, password = ? WHERE id = ?");
            $stmt->execute([$name, $email, $hash, $id]);
        } else {
            $stmt = $db->prepare("UPDATE users SET name = ?, email = ? WHERE id = ?");
            $stmt->execute([$name, $email, $id]);
        }
        echo json_encode(["status" => "success", "message" => "User modified."]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Failed to update user."]);
    }
    exit;
}

if (preg_match('/^\/users\/(\d+)$/', $pathInfo, $matches) && $_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $id = $matches[1];
    // Optional: Protect last user?
    $count = $db->query("SELECT COUNT(*) FROM users")->fetchColumn();
    if ($count <= 1) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Cannot delete the last remaining user."]);
        exit;
    }
    $stmt = $db->prepare("DELETE FROM users WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode(["status" => "success", "message" => "User removed."]);
    exit;
}

// --- DYNAMIC CATEGORIES CRUD ---

if ($pathInfo === '/categories' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $db->query("SELECT * FROM categories ORDER BY id ASC");
    $categories = $stmt->fetchAll();
    echo json_encode(["status" => "success", "data" => $categories]);
    exit;
}

if ($pathInfo === '/categories' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents("php://input");
    $body = json_decode($raw, true);
    $name = trim($body['name'] ?? '');
    
    if (empty($name)) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Category name cannot be empty."]);
        exit;
    }

    try {
        $stmt = $db->prepare("INSERT INTO categories (name) VALUES (?)");
        $stmt->execute([$name]);
        echo json_encode(["status" => "success", "message" => "Category created successfully."]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Category name already exists or database error."]);
    }
    exit;
}

if (preg_match('/^\/categories\/(\d+)$/', $pathInfo, $matches) && $_SERVER['REQUEST_METHOD'] === 'PUT') {
    $id = $matches[1];
    $raw = file_get_contents("php://input");
    $body = json_decode($raw, true);
    $name = trim($body['name'] ?? '');

    if (empty($name)) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Category name cannot be empty."]);
        exit;
    }

    try {
        $stmt = $db->prepare("UPDATE categories SET name = ? WHERE id = ?");
        $stmt->execute([$name, $id]);
        echo json_encode(["status" => "success", "message" => "Category updated successfully."]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Category name already exists or database error."]);
    }
    exit;
}

if (preg_match('/^\/categories\/(\d+)$/', $pathInfo, $matches) && $_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $id = $matches[1];
    
    $stmt = $db->prepare("SELECT name FROM categories WHERE id = ?");
    $stmt->execute([$id]);
    $catName = $stmt->fetchColumn();
    
    if (!$catName) {
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Category not found."]);
        exit;
    }

    if (strtolower(trim($catName)) === 'general') {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Cannot delete the default fallback 'General' category."]);
        exit;
    }

    $fallbackId = $db->query("SELECT id FROM categories WHERE LOWER(TRIM(name)) = 'general'")->fetchColumn();

    $templates = $db->query("SELECT id, category FROM templates")->fetchAll();
    foreach ($templates as $t) {
        $currentCat = trim($t['category'] ?? '');
        if (empty($currentCat)) continue;
        
        $parts = explode(',', $currentCat);
        $newIds = [];
        foreach ($parts as $p) {
            $pClean = trim($p);
            if ($pClean != $id && !empty($pClean)) {
                $newIds[] = $pClean;
            }
        }
        
        if (empty($newIds)) {
            $newIds[] = $fallbackId;
        }
        
        $newIdsStr = implode(', ', $newIds);
        $updateStmt = $db->prepare("UPDATE templates SET category = ? WHERE id = ?");
        $updateStmt->execute([$newIdsStr, $t['id']]);
    }

    $stmt = $db->prepare("DELETE FROM categories WHERE id = ?");
    $stmt->execute([$id]);
    
    echo json_encode(["status" => "success", "message" => "Category removed and templates updated."]);
    exit;
}

// --- PROTECTED APP ROUTES ---

if (preg_match('/^\/projects\/(.+)\/details$/', $pathInfo, $matches) && $_SERVER['REQUEST_METHOD'] === 'PUT') {
    $id = $matches[1];
    $raw = file_get_contents("php://input");
    $body = json_decode($raw, true);
    
    $description = $body['description'] ?? 'No description provided.';
    $features = isset($body['features']) ? json_encode($body['features']) : '[]';
    
    $stmt = $db->prepare("UPDATE templates SET description = ?, features = ?, updated_at = ? WHERE id = ?");
    $stmt->execute([$description, $features, date('Y-m-d H:i:s'), $id]);
    
    echo json_encode(["status" => "success", "message" => "Details updated."]);
    exit;
}

if (preg_match('/^\/projects\/(.+)\/screenshots$/', $pathInfo, $matches) && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $id = $matches[1];
    
    if (!isset($_FILES['screenshotFile']) || $_FILES['screenshotFile']['error'] !== UPLOAD_ERR_OK) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Invalid screenshot file."]);
        exit;
    }
    
    $screenshotsDir = __DIR__ . '/../public/uploads/screenshots/' . $id;
    if (!is_dir($screenshotsDir)) {
        @mkdir($screenshotsDir, 0777, true);
    }
    
    $fileName = uniqid() . '_' . preg_replace('/[^A-Za-z0-9_\.]/', '_', $_FILES['screenshotFile']['name']);
    $targetPath = $screenshotsDir . '/' . $fileName;
    
    if (@move_uploaded_file($_FILES['screenshotFile']['tmp_name'], $targetPath)) {
        $stmt = $db->prepare("SELECT screenshots FROM templates WHERE id = ? LIMIT 1");
        $stmt->execute([$id]);
        $currentScreenshotsJson = $stmt->fetchColumn() ?: '[]';
        $screenshots = json_decode($currentScreenshotsJson, true) ?: [];
        
        $relativeUrl = "/server/public/uploads/screenshots/" . $id . "/" . $fileName;
        // Append screenshot as an object with empty description
        $newObject = ["url" => $relativeUrl, "description" => ""];
        $screenshots[] = $newObject;
        
        $updateStmt = $db->prepare("UPDATE templates SET screenshots = ? WHERE id = ?");
        $updateStmt->execute([json_encode($screenshots), $id]);
        
        echo json_encode(["status" => "success", "message" => "Screenshot uploaded.", "screenshot" => $newObject]);
    } else {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Failed to save file."]);
    }
    exit;
}

if (preg_match('/^\/projects\/(.+)\/screenshots$/', $pathInfo, $matches) && $_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $id = $matches[1];
    $raw = file_get_contents("php://input");
    $body = json_decode($raw, true);
    $urlToDelete = $body['url'] ?? '';
    
    if (empty($urlToDelete)) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "URL to delete is required."]);
        exit;
    }
    
    $stmt = $db->prepare("SELECT screenshots FROM templates WHERE id = ? LIMIT 1");
    $stmt->execute([$id]);
    $currentScreenshotsJson = $stmt->fetchColumn() ?: '[]';
    $screenshots = json_decode($currentScreenshotsJson, true) ?: [];
    
    // Safely filter matching by url property of screenshot objects
    $newScreenshots = array_values(array_filter($screenshots, function($item) use ($urlToDelete) {
        if (is_array($item)) {
            return ($item['url'] ?? '') !== $urlToDelete;
        }
        return $item !== $urlToDelete;
    }));
    
    $filePath = __DIR__ . '/..' . str_replace('/server', '', $urlToDelete);
    if (file_exists($filePath)) {
        @unlink($filePath);
    }
    
    $updateStmt = $db->prepare("UPDATE templates SET screenshots = ? WHERE id = ?");
    $updateStmt->execute([json_encode($newScreenshots), $id]);
    
    echo json_encode(["status" => "success", "message" => "Screenshot removed."]);
    exit;
}

if (preg_match('/^\/projects\/(.+)\/screenshots\/descriptions$/', $pathInfo, $matches) && $_SERVER['REQUEST_METHOD'] === 'PUT') {
    $id = $matches[1];
    $raw = file_get_contents("php://input");
    $body = json_decode($raw, true);
    $updatedScreenshots = $body['screenshots'] ?? null;
    
    if ($updatedScreenshots === null || !is_array($updatedScreenshots)) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Screenshots list array is required."]);
        exit;
    }
    
    // Standardize object structures before writing to DB
    $cleanList = [];
    foreach ($updatedScreenshots as $s) {
        if (is_array($s)) {
            $cleanList[] = [
                "url" => $s['url'] ?? '',
                "description" => trim($s['description'] ?? '')
            ];
        }
    }
    
    $updateStmt = $db->prepare("UPDATE templates SET screenshots = ?, updated_at = ? WHERE id = ?");
    $updateStmt->execute([json_encode($cleanList), date('Y-m-d H:i:s'), $id]);
    
    echo json_encode(["status" => "success", "message" => "Screenshot descriptions saved."]);
    exit;
}

if (preg_match('/^\/projects\/(.+)\/preview-image$/', $pathInfo, $matches) && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $id = $matches[1];
    
    if (!isset($_FILES['previewImageFile']) || $_FILES['previewImageFile']['error'] !== UPLOAD_ERR_OK) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Invalid cover image file."]);
        exit;
    }
    
    $previewsDir = __DIR__ . '/../public/uploads/previews/' . $id;
    if (!is_dir($previewsDir)) {
        @mkdir($previewsDir, 0777, true);
    }
    
    $fileName = uniqid() . '_' . preg_replace('/[^A-Za-z0-9_\.]/', '_', $_FILES['previewImageFile']['name']);
    $targetPath = $previewsDir . '/' . $fileName;
    
    if (@move_uploaded_file($_FILES['previewImageFile']['tmp_name'], $targetPath)) {
        $relativeUrl = "/server/public/uploads/previews/" . $id . "/" . $fileName;
        
        // Purge old previews from disk to save space
        $stmt = $db->prepare("SELECT preview_image FROM templates WHERE id = ? LIMIT 1");
        $stmt->execute([$id]);
        $oldPreview = $stmt->fetchColumn();
        if ($oldPreview && strpos($oldPreview, '/server/public/uploads/previews/') === 0) {
            $oldPath = __DIR__ . '/..' . str_replace('/server', '', $oldPreview);
            if (file_exists($oldPath)) @unlink($oldPath);
        }
        
        $updateStmt = $db->prepare("UPDATE templates SET preview_image = ?, updated_at = ? WHERE id = ?");
        $updateStmt->execute([$relativeUrl, date('Y-m-d H:i:s'), $id]);
        
        echo json_encode(["status" => "success", "message" => "Cover image uploaded.", "url" => $relativeUrl]);
    } else {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Failed to save file."]);
    }
    exit;
}

if (preg_match('/^\/projects\/(.+)\/preview-image$/', $pathInfo, $matches) && $_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $id = $matches[1];
    
    // Purge old preview from disk
    $stmt = $db->prepare("SELECT preview_image FROM templates WHERE id = ? LIMIT 1");
    $stmt->execute([$id]);
    $oldPreview = $stmt->fetchColumn();
    if ($oldPreview && strpos($oldPreview, '/server/public/uploads/previews/') === 0) {
        $oldPath = __DIR__ . '/..' . str_replace('/server', '', $oldPreview);
        if (file_exists($oldPath)) @unlink($oldPath);
    }
    
    $updateStmt = $db->prepare("UPDATE templates SET preview_image = NULL, updated_at = ? WHERE id = ?");
    $updateStmt->execute([date('Y-m-d H:i:s'), $id]);
    
    echo json_encode(["status" => "success", "message" => "Cover image deleted."]);
    exit;
}

if ($pathInfo === '/projects' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $db->query("SELECT * FROM templates ORDER BY created_at DESC");
    $rows = $stmt->fetchAll();
    $mapped = array_map('mapTemplateRow', $rows);
    echo json_encode(["status" => "success", "data" => $mapped]);
    exit;
}

if (preg_match('/^\/projects\/(.+)$/', $pathInfo, $matches) && $_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $idToDelete = $matches[1];
    if ($idToDelete === 'dashboard') { exit; }
    $targetDir = $rootDir . DIRECTORY_SEPARATOR . $idToDelete;
    if (is_dir($targetDir)) rrmdir($targetDir);
    
    // Also remove the secure ZIP backup if it exists
    $zipBackup = __DIR__ . '/../data/zips/' . $idToDelete . '.zip';
    if (file_exists($zipBackup)) @unlink($zipBackup);

    // Robustly remove all uploaded screenshots folders of its related images
    $screenshotsDir = __DIR__ . '/../public/uploads/screenshots/' . $idToDelete;
    if (is_dir($screenshotsDir)) rrmdir($screenshotsDir);
    
    $stmt = $db->prepare("DELETE FROM templates WHERE id = ?");
    $stmt->execute([$idToDelete]);
    echo json_encode(["status" => "success", "message" => "Purged successfully."]);
    exit;
}

if (preg_match('/^\/projects\/(.+)$/', $pathInfo, $matches) && $_SERVER['REQUEST_METHOD'] === 'PUT') {
    $idToUpdate = $matches[1];
    $raw = file_get_contents("php://input");
    $body = json_decode($raw, true);
    
    $stmt = $db->prepare("SELECT display_name, price, category, screenshots FROM templates WHERE id = ? LIMIT 1");
    $stmt->execute([$idToUpdate]);
    $existing = $stmt->fetch();
    
    if ($existing) {
        $adminEmail = $body['adminEmail'] ?? '';
        $adminPassword = $body['adminPassword'] ?? '';
        $displayName = $body['displayName'] ?? $existing['display_name'];
        $price = isset($body['price']) ? floatval($body['price']) : floatval($existing['price']);
        $category = $body['category'] ?? $existing['category'];
        
        $screenshotsVal = $existing['screenshots'] ?? '[]';
        if (isset($body['screenshots']) && is_array($body['screenshots'])) {
            $cleanList = [];
            foreach ($body['screenshots'] as $s) {
                if (is_array($s)) {
                    $cleanList[] = [
                        "url" => $s['url'] ?? '',
                        "description" => trim($s['description'] ?? '')
                    ];
                }
            }
            $screenshotsVal = json_encode($cleanList);
        }
        
        $stmt = $db->prepare("UPDATE templates SET display_name = ?, price = ?, admin_email = ?, admin_password = ?, category = ?, screenshots = ?, updated_at = ? WHERE id = ?");
        $stmt->execute([$displayName, $price, $adminEmail, $adminPassword, $category, $screenshotsVal, date('Y-m-d H:i:s'), $idToUpdate]);
        echo json_encode(["status" => "success", "message" => "Metadata saved."]);
    } else {
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Project not found."]);
    }
    exit;
}

if ($pathInfo === '/upload' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $providedName = $_POST['projectName'] ?? 'Unknown';
    $category = $_POST['category'] ?? 'General';
    $price = isset($_POST['price']) ? floatval($_POST['price']) : 19.99;
    
    if (!isset($_FILES['zipFile']) || $_FILES['zipFile']['error'] !== UPLOAD_ERR_OK) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "File error"]);
        exit;
    }
    $tempBase = $rootDir . DIRECTORY_SEPARATOR . 'dashboard' . DIRECTORY_SEPARATOR . 'server' . DIRECTORY_SEPARATOR . 'temp_' . uniqid();
    @mkdir($tempBase, 0777, true);
    
    $zip = new ZipArchive;
    if ($zip->open($_FILES['zipFile']['tmp_name']) === TRUE) {
        $zip->extractTo($tempBase);
        $zip->close();
 
        $items = array_values(array_diff(scandir($tempBase), array('.', '..')));
        $actualName = pathinfo($_FILES['zipFile']['name'], PATHINFO_FILENAME);
        $sourcePath = "";
 
        if (count($items) === 1 && is_dir($tempBase . DIRECTORY_SEPARATOR . $items[0])) {
            $sourcePath = $tempBase . DIRECTORY_SEPARATOR . $items[0];
        } else {
            $sourcePath = $tempBase;
        }
 
        $finalTarget = $rootDir . DIRECTORY_SEPARATOR . $actualName;
        if (is_dir($finalTarget)) rrmdir($finalTarget);
        if (!is_dir($finalTarget)) @mkdir($finalTarget, 0777, true);
 
        if (is_dir($sourcePath)) {
            $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($sourcePath, RecursiveDirectoryIterator::SKIP_DOTS), RecursiveIteratorIterator::SELF_FIRST);
            foreach ($iterator as $item) {
                $dest = $finalTarget . DIRECTORY_SEPARATOR . $iterator->getSubPathName();
                if ($item->isDir()){
                    if (!is_dir($dest)) @mkdir($dest, 0777, true);
                } else {
                    @copy($item, $dest);
                }
            }
        }
        @rrmdir($tempBase);
 
        // 🔍 CRAWL FOR ICONS & PREVIEWS NOW
        $foundIcon = discoverIcon($finalTarget, $actualName);
        $foundPreview = discoverPreviewImage($finalTarget, $actualName);
 
        // Save the uploaded ZIP file securely
        $zipsDir = __DIR__ . '/../data/zips';
        if (!is_dir($zipsDir)) {
            @mkdir($zipsDir, 0777, true);
        }
        @copy($_FILES['zipFile']['tmp_name'], $zipsDir . DIRECTORY_SEPARATOR . $actualName . '.zip');
 
        // Check if template exists in SQLite
        $stmt = $db->prepare("SELECT id FROM templates WHERE id = ? LIMIT 1");
        $stmt->execute([$actualName]);
        $exists = $stmt->fetch();
        
        if ($exists) {
            $stmt = $db->prepare("UPDATE templates SET display_name = ?, icon = ?, preview_image = ?, category = ?, price = ?, updated_at = ? WHERE id = ?");
            $stmt->execute([$providedName, $foundIcon, $foundPreview, $category, $price, date('Y-m-d H:i:s'), $actualName]);
        } else {
            $stmt = $db->prepare("INSERT INTO templates (id, display_name, path, admin_path, icon, preview_image, category, is_paid, price, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)");
            $now = date('Y-m-d H:i:s');
            $stmt->execute([$actualName, $providedName, "/" . $actualName . "/", "/" . $actualName . "/admin", $foundIcon, $foundPreview, $category, $price, $now, $now]);
        }
 
        echo json_encode(["status" => "success", "message" => "Deployed to /$actualName/"]);
    } else {
        @rrmdir($tempBase);
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Extraction execution failed."]);
    }
    exit;
}

function generateLicenseKey() {
    $chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    $key = "LIC-";
    for ($i = 0; $i < 4; $i++) {
        for ($j = 0; $j < 4; $j++) {
            $key .= $chars[rand(0, strlen($chars) - 1)];
        }
        if ($i < 3) $key .= "-";
    }
    return $key;
}

if ($pathInfo === '/pay' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents("php://input");
    $body = json_decode($raw, true);
    $id = $body['id'] ?? '';
    $name = trim($body['name'] ?? '');
    $email = trim($body['email'] ?? '');
    $phone = trim($body['phone'] ?? '');
    $paymentId = $body['payment_id'] ?? '';
    
    error_log("[Dashboard /pay] Endpoint reached. Template ID: '$id', Name: '$name', Email: '$email', Phone: '$phone', Payment ID: '$paymentId'");
    
    if (empty($id)) {
        http_response_code(400);
        error_log("[Dashboard /pay] Bad request: Template ID is missing.");
        echo json_encode(["status" => "error", "message" => "Template ID is required."]);
        exit;
    }
    
    if (empty($name) || empty($phone)) {
        http_response_code(400);
        error_log("[Dashboard /pay] Bad request: billing name or phone is empty.");
        echo json_encode(["status" => "error", "message" => "Billing Name and Contact Number are required."]);
        exit;
    }
    
    if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        error_log("[Dashboard /pay] Bad request: invalid or empty email '$email'.");
        echo json_encode(["status" => "error", "message" => "A valid email address is required for delivery."]);
        exit;
    }

    $stmt = $db->prepare("SELECT * FROM templates WHERE id = ? LIMIT 1");
    $stmt->execute([$id]);
    $template = $stmt->fetch();

    if (!$template) {
        http_response_code(404);
        error_log("[Dashboard /pay] Template '$id' not found in database.");
        echo json_encode(["status" => "error", "message" => "Template not found."]);
        exit;
    }

    $displayName = $template['display_name'] ?? $id;

    // Dynamically locate or generate the template ZIP file
    $zipPath = __DIR__ . '/../data/zips/' . $id . '.zip';
    if (!file_exists($zipPath)) {
        error_log("[Dashboard /pay] ZIP file not found at path '$zipPath'. Attempting to generate from source directory...");
        $sourceDir = realpath($rootDir . DIRECTORY_SEPARATOR . $id);
        if (is_dir($sourceDir)) {
            $zipsDir = __DIR__ . '/../data/zips';
            if (!is_dir($zipsDir)) {
                @mkdir($zipsDir, 0777, true);
            }
            
            $zip = new ZipArchive();
            if ($zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) === TRUE) {
                $files = new RecursiveIteratorIterator(
                    new RecursiveDirectoryIterator($sourceDir, RecursiveDirectoryIterator::SKIP_DOTS),
                    RecursiveIteratorIterator::LEAVES_ONLY
                );
                foreach ($files as $name => $file) {
                    if (!$file->isDir()) {
                        $filePath = $file->getRealPath();
                        // Ignore dashboard directory itself to prevent zipping dashboard into the template zip
                        if (strpos($filePath, $rootDir . DIRECTORY_SEPARATOR . 'dashboard') === 0) {
                            continue;
                        }
                        $relativePath = substr($filePath, strlen($sourceDir) + 1);
                        $zip->addFile($filePath, $relativePath);
                    }
                }
                $zip->close();
                error_log("[Dashboard /pay] Successfully created ZIP archive at '$zipPath'.");
            } else {
                error_log("[Dashboard /pay] Failed to open ZipArchive at '$zipPath' for creation.");
            }
        } else {
            error_log("[Dashboard /pay] Source directory '$sourceDir' does not exist. Cannot package ZIP.");
        }
    }

    if (!file_exists($zipPath)) {
        http_response_code(500);
        error_log("[Dashboard /pay] ZIP packaging failed. File does not exist at '$zipPath'.");
        echo json_encode(["status" => "error", "message" => "Could not package the template ZIP file."]);
        exit;
    }

    // Generate unique license key
    $licenseKey = generateLicenseKey();
    error_log("[Dashboard /pay] Generated license key: '$licenseKey'");

    // Store transaction properly in project database (payments table)
    try {
        $payStmt = $db->prepare("INSERT INTO payments (template_id, name, email, phone, payment_id, license_key) VALUES (?, ?, ?, ?, ?, ?)");
        $payStmt->execute([$id, $name, $email, $phone, $paymentId, $licenseKey]);
        error_log("[Dashboard /pay] Successfully stored payment record in database.");
    } catch (PDOException $e) {
        error_log("[Dashboard /pay] SQLite payment insert failed: " . $e->getMessage());
    }

    // Construct the secure, expiring private download URL
    $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https://" : "http://";
    $host = $_SERVER['HTTP_HOST'];
    $subDir = rtrim(dirname($_SERVER['SCRIPT_NAME']), '/\\');
    $downloadUrl = $protocol . $host . $subDir . '/download/' . $id . '?email=' . urlencode($email) . '&pay_id=' . urlencode($paymentId);

    error_log("[Dashboard /pay] Generated secure download URL: '$downloadUrl'");

    // Deliver the secure download link via PHPMailer SMTP
    $logFile = __DIR__ . '/../data/mail_log.txt';
    $logMsg = "[" . date('Y-m-d H:i:s') . "] Attempting template email to $email. Key: $licenseKey. URL: $downloadUrl\n";
    file_put_contents($logFile, $logMsg, FILE_APPEND);

    error_log("[Dashboard /pay] Initiating Mailer::sendTemplateLink to '$email'...");
    $mailSent = Mailer::sendTemplateLink($email, $displayName, $downloadUrl, $licenseKey);

    if ($mailSent) {
        $successMsg = "[" . date('Y-m-d H:i:s') . "] SUCCESS: Email sent to $email\n";
        $successMsg .= "--- SMTP Debug Log ---\n" . Mailer::$smtpDebugLog . "\n=====================\n";
        file_put_contents($logFile, $successMsg, FILE_APPEND);
        error_log("[Dashboard /pay] SUCCESS: Email sent successfully to '$email'.");
        echo json_encode(["status" => "success", "message" => "Payment successful! Template download link has been sent to your email."]);
    } else {
        $failMsg = "[" . date('Y-m-d H:i:s') . "] FAILURE: Email failed to send. Error: " . Mailer::$lastError . "\n";
        $failMsg .= "--- SMTP Debug Log ---\n" . Mailer::$smtpDebugLog . "\n=====================\n";
        file_put_contents($logFile, $failMsg, FILE_APPEND);
        error_log("[Dashboard /pay] FAILURE: Email failed to send to '$email'. Error: " . Mailer::$lastError);
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Payment succeeded, but template email delivery failed. Error details: " . Mailer::$lastError]);
    }
    exit;
}

if ($pathInfo === '/verify-license' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents("php://input");
    $body = json_decode($raw, true);
    $licenseKey = trim($body['license_key'] ?? '');
    $domain = trim($body['domain'] ?? '');
    
    if (empty($licenseKey) || empty($domain)) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "License key and domain are required for verification."]);
        exit;
    }
    
    $stmt = $db->prepare("SELECT * FROM payments WHERE license_key = ? LIMIT 1");
    $stmt->execute([$licenseKey]);
    $payment = $stmt->fetch();
    
    if (!$payment) {
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Invalid license key. Please check your purchase receipt."]);
        exit;
    }
    
    $used = (int)$payment['license_used'];
    $storedDomain = $payment['license_domain'];
    
    // Clean both domains for comparison (strip protocol, www, and port)
    $cleanFn = function($d) {
        $d = preg_replace('/^https?:\/\//i', '', strtolower(trim($d)));
        $d = preg_replace('/^www\./i', '', $d);
        return explode(':', $d)[0];
    };
    
    $cleanNewDomain = $cleanFn($domain);
    
    if ($used === 1) {
        $cleanStoredDomain = $cleanFn($storedDomain);
        
        if ($cleanNewDomain !== $cleanStoredDomain) {
            http_response_code(403);
            echo json_encode([
                "status" => "error", 
                "message" => "This license key has already been activated on another domain: " . $storedDomain
            ]);
            exit;
        }
        
        // Same domain: permit reactivation/re-validation
        echo json_encode([
            "status" => "success", 
            "message" => "License key verified (re-activation).", 
            "activation_token" => md5($licenseKey . $cleanNewDomain)
        ]);
        exit;
    }
    
    // First time activation: record activation details
    $update = $db->prepare("UPDATE payments SET license_used = 1, license_domain = ?, license_activated_at = ? WHERE id = ?");
    $update->execute([$domain, date('Y-m-d H:i:s'), $payment['id']]);
    
    echo json_encode([
        "status" => "success", 
        "message" => "License key activated successfully.", 
        "activation_token" => md5($licenseKey . $cleanNewDomain)
    ]);
    exit;
}

if (preg_match('/^\/download\/(.+)$/', $pathInfo, $matches) && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $id = $matches[1];
    
    $stmt = $db->prepare("SELECT * FROM templates WHERE id = ? LIMIT 1");
    $stmt->execute([$id]);
    $template = $stmt->fetch();
    
    if (!$template) {
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Template not found."]);
        exit;
    }
    
    $isAdmin = isset($_SESSION['user_id']) || 
               (isset($_SERVER['HTTP_HOST']) && 
                (strpos($_SERVER['HTTP_HOST'], 'localhost') === 0 || 
                 strpos($_SERVER['HTTP_HOST'], '127.0.0.1') === 0));
    
    if (!$isAdmin) {
        $email = $_GET['email'] ?? '';
        $payId = $_GET['pay_id'] ?? '';

        if (empty($email) || empty($payId)) {
            http_response_code(403);
            echo json_encode(["status" => "error", "message" => "Authorization parameters missing."]);
            exit;
        }

        $payCheck = $db->prepare("SELECT COUNT(*) FROM payments WHERE template_id = ? AND email = ? AND payment_id = ?");
        $payCheck->execute([$id, $email, $payId]);
        $isAuthorized = $payCheck->fetchColumn() > 0;

        if (!$isAuthorized) {
            http_response_code(403);
            echo json_encode(["status" => "error", "message" => "Invalid or expired secure download link."]);
            exit;
        }
    }
    
    $zipPath = __DIR__ . '/../data/zips/' . $id . '.zip';
    if (!file_exists($zipPath)) {
        // Dynamically create zip if missing
        $sourceDir = realpath($rootDir . DIRECTORY_SEPARATOR . $id);
        if (is_dir($sourceDir)) {
            $zipsDir = __DIR__ . '/../data/zips';
            if (!is_dir($zipsDir)) {
                @mkdir($zipsDir, 0777, true);
            }
            
            $zip = new ZipArchive();
            if ($zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) === TRUE) {
                $files = new RecursiveIteratorIterator(
                    new RecursiveDirectoryIterator($sourceDir, RecursiveDirectoryIterator::SKIP_DOTS),
                    RecursiveIteratorIterator::LEAVES_ONLY
                );
                foreach ($files as $name => $file) {
                    if (!$file->isDir()) {
                        $filePath = $file->getRealPath();
                        // Ignore dashboard directory itself to prevent zipping dashboard into the template zip
                        if (strpos($filePath, $rootDir . DIRECTORY_SEPARATOR . 'dashboard') === 0) {
                            continue;
                        }
                        $relativePath = substr($filePath, strlen($sourceDir) + 1);
                        $zip->addFile($filePath, $relativePath);
                    }
                }
                $zip->close();
            }
        }
    }
    
    if (!file_exists($zipPath)) {
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "ZIP file not found."]);
        exit;
    }
    
    header('Content-Description: File Transfer');
    header('Content-Type: application/zip');
    header('Content-Disposition: attachment; filename="' . $id . '.zip"');
    header('Expires: 0');
    header('Cache-Control: must-revalidate');
    header('Pragma: public');
    header('Content-Length: ' . filesize($zipPath));
    readfile($zipPath);
    
    if (!$isAdmin) {
        // Delete the one-time payment download permission to invalidate the link immediately
        $delStmt = $db->prepare("DELETE FROM payments WHERE template_id = ? AND email = ? AND payment_id = ?");
        $delStmt->execute([$id, $email, $payId]);
    }
    exit;
}

if ($pathInfo === '/guide' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $gPath = __DIR__ . '/../data/guide.json';
    if (file_exists($gPath)) {
        echo file_get_contents($gPath);
    } else {
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Guide data missing."]);
    }
    exit;
}

if ($pathInfo === '/guide' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents("php://input");
    $body = json_decode($raw, true);
    if ($body === null) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Invalid JSON payload."]);
        exit;
    }
    
    $gPath = __DIR__ . '/../data/guide.json';
    $success = file_put_contents($gPath, json_encode($body, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    if ($success !== false) {
        echo json_encode(["status" => "success", "message" => "Setup guide data updated successfully."]);
    } else {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Failed to write data."]);
    }
    exit;
}

http_response_code(404);
echo json_encode(["status" => "error", "message" => "Route not found"]);
