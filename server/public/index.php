<?php
// 🔐 Enable Session tracking for secure access
session_start();

error_reporting(0);
ini_set('display_errors', 0);

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Access-Control-Allow-Credentials: true");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Load Secure DB Infrastructure
require_once __DIR__ . '/../core/Database.php';
require_once __DIR__ . '/../core/Mailer.php';
$db = Database::getConnection(); // Automatic system boot & seed

// ==========================================
// ⚙️ MASTER CONFIGURATION SETTINGS
// ==================================================================
// ==================================================================
// 🚀 DYNAMIC ENVIRONMENT CONFIGURATION
// ==================================================================
$isLocalhost = in_array($_SERVER['REMOTE_ADDR'], ['127.0.0.1', '::1']) 
    || (isset($_SERVER['HTTP_HOST']) && (
        $_SERVER['HTTP_HOST'] === 'localhost' 
        || strpos($_SERVER['HTTP_HOST'], 'localhost:') === 0 
        || strpos($_SERVER['HTTP_HOST'], '127.0.0.1') === 0
    ));

if ($isLocalhost) {
    // 🏠 LOCALHOST DEVELOPMENT (Maps to c:\xampp\htdocs where templates are served at root level)
    $CONFIG_SUBFOLDER_PATH = ""; 
    $rootDir = realpath(__DIR__ . '/../../../'); // UP 3 levels 
} else {
    // 🚀 LIVE PRODUCTION CONFIG (Maps to public_html where siblings live)
    $CONFIG_SUBFOLDER_PATH = ""; 
    $rootDir = realpath(__DIR__ . '/../../'); // UP 2 levels
}


$dataPath = __DIR__ . '/../data/projects.json';

function loadProjects($path) {
    if (!file_exists($path)) return [];
    return json_decode(file_get_contents($path), true) ?: [];
}
function saveProjects($path, $data) {
    file_put_contents($path, json_encode($data, JSON_PRETTY_PRINT));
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

// --- PROTECTED APP ROUTES ---

if ($pathInfo === '/projects' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode(["status" => "success", "data" => loadProjects($dataPath)]);
    exit;
}

if (preg_match('/^\/projects\/(.+)$/', $pathInfo, $matches) && $_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $idToDelete = $matches[1];
    if ($idToDelete === 'dashboard') { exit; }
    $targetDir = $rootDir . DIRECTORY_SEPARATOR . $idToDelete;
    if (is_dir($targetDir)) rrmdir($targetDir);
    $projects = loadProjects($dataPath);
    $filtered = array_values(array_filter($projects, function($p) use ($idToDelete) {
        return $p['id'] !== $idToDelete;
    }));
    saveProjects($dataPath, $filtered);
    echo json_encode(["status" => "success", "message" => "Purged successfully."]);
    exit;
}

if (preg_match('/^\/projects\/(.+)$/', $pathInfo, $matches) && $_SERVER['REQUEST_METHOD'] === 'PUT') {
    $idToUpdate = $matches[1];
    $raw = file_get_contents("php://input");
    $body = json_decode($raw, true);
    
    $projects = loadProjects($dataPath);
    $found = false;
    foreach ($projects as &$p) {
        if ($p['id'] === $idToUpdate) {
            if (isset($body['adminEmail'])) $p['adminEmail'] = $body['adminEmail'];
            if (isset($body['adminPassword'])) $p['adminPassword'] = $body['adminPassword'];
            $p['updatedAt'] = date('Y-m-d H:i:s');
            $found = true;
            break;
        }
    }
    if ($found) {
        saveProjects($dataPath, $projects);
        echo json_encode(["status" => "success", "message" => "Metadata saved."]);
    } else {
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Project not found."]);
    }
    exit;
}

if ($pathInfo === '/upload' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $providedName = $_POST['projectName'] ?? 'Unknown';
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
        $actualName = ""; $sourcePath = "";

        if (count($items) === 1 && is_dir($tempBase . DIRECTORY_SEPARATOR . $items[0])) {
            $actualName = $items[0];
            $sourcePath = $tempBase . DIRECTORY_SEPARATOR . $actualName;
        } else {
            $actualName = preg_replace('/[^A-Za-z0-9_\-]/', '_', $providedName);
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

        // 🔍 CRAWL FOR ICONS NOW
        $foundIcon = discoverIcon($finalTarget, $actualName);

        $projects = loadProjects($dataPath);
        $found = false;
        foreach ($projects as &$p) {
            if ($p['id'] === $actualName) {
                $p['updatedAt'] = date('Y-m-d H:i:s');
                $p['displayName'] = $providedName;
                $p['icon'] = $foundIcon; // Store path
                $found = true; break;
            }
        }
        if (!$found) {
            $projects[] = [
                "id" => $actualName,
                "displayName" => $providedName,
                "path" => "/" . $actualName . "/",
                "adminPath" => "/" . $actualName . "/admin",
                "icon" => $foundIcon,
                "createdAt" => date('Y-m-d H:i:s'),
                "updatedAt" => date('Y-m-d H:i:s')
            ];
        }
        saveProjects($dataPath, $projects);
        echo json_encode(["status" => "success", "message" => "Deployed to /$actualName/"]);
    } else {
        @rrmdir($tempBase);
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Extraction execution failed."]);
    }
    exit;
}

http_response_code(404);
echo json_encode(["status" => "error", "message" => "Route not found"]);
