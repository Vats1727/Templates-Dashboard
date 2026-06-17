<?php
// 🔐 Enable Session tracking for secure access
session_start();

error_reporting(0);
ini_set('display_errors', 0);

header("Content-Type: application/json");
if (isset($_SERVER['HTTP_ORIGIN'])) {
    header("Access-Control-Allow-Origin: " . $_SERVER['HTTP_ORIGIN']);
} else {
    header("Access-Control-Allow-Origin: *");
}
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
            putenv("{$name}={$value}");
            $_ENV[$name] = $value;
            $_SERVER[$name] = $value;
        }
    }
}
loadEnv(__DIR__ . '/../.env');

// ==========================================
// ⚙️ MASTER CONFIGURATION SETTINGS (Loaded dynamically from server/.env)
// ==========================================
global $CONFIG_SUBFOLDER_PATH, $rootDir;
$CONFIG_SUBFOLDER_PATH = getenv('CONFIG_SUBFOLDER_PATH') !== false ? getenv('CONFIG_SUBFOLDER_PATH') : "";

$depth = getenv('ROOT_DIR_DEPTH') ?: 'UP_2';
if ($depth === 'UP_3') {
    $rootDir = realpath(__DIR__ . '/../../../'); // UP 3 levels
} else {
    $rootDir = realpath(__DIR__ . '/../../');  // UP 2 levels
}


// Load Secure DB Infrastructure
require_once __DIR__ . '/../config/database.php';
$db = Database::getConnection(); // Automatic system boot & seed

// Load global project helper functions
require_once __DIR__ . '/../helpers/project.php';

// Load core
require_once __DIR__ . '/../core/Router.php';
require_once __DIR__ . '/../routes/api.php';
