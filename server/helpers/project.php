<?php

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

function generateLicenseKey() {
    $chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    $key = "LIC-";
    for ($i = 0; $i < 4; $i++) {
        for ($j = 0; $j < 4; $j++) {
            $key .= $chars[random_int(0, strlen($chars) - 1)];
        }
        if ($i < 3) $key .= "-";
    }
    return $key;
}

function generateUniqueLicenseKey($db) {
    require_once __DIR__ . '/../models/Payment.php';
    $paymentModel = new Payment($db);
    do {
        $key = generateLicenseKey();
        $exists = $paymentModel->findByLicenseKey($key);
    } while ($exists);
    return $key;
}

function normalizeHost($host) {
    $host = trim(strtolower($host));
    // Remove protocol
    $host = preg_replace('/^https?:\/\//i', '', $host);
    // Strip trailing slashes and paths
    $host = explode('/', $host)[0];
    // Remove port numbers
    $host = explode(':', $host)[0];
    // Remove leading www.
    $host = preg_replace('/^www\./i', '', $host);
    
    // Normalize localhost variations
    if ($host === '127.0.0.1' || $host === '::1' || $host === 'localhost') {
        return 'localhost';
    }
    return $host;
}

function extractRootDomain($host) {
    $host = normalizeHost($host);
    if ($host === 'localhost' || filter_var($host, FILTER_VALIDATE_IP)) {
        return $host;
    }
    
    $parts = explode('.', $host);
    $count = count($parts);
    if ($count <= 2) {
        return $host;
    }
    
    $doubleTlds = [
        'co.uk', 'com.au', 'co.in', 'net.uk', 'org.uk', 'net.au', 'gov.in', 'co.nz', 
        'co.za', 'com.br', 'com.sg', 'com.my', 'com.tw', 'com.hk', 'com.tr', 'com.mx', 
        'com.ar', 'com.co', 'com.pe', 'com.ve', 'com.ua', 'com.ro', 'com.gr', 'com.pt', 
        'com.pl', 'org.cn', 'gov.cn', 'edu.cn', 'ac.uk', 'org.nz', 'net.nz', 'ac.nz', 'govt.nz'
    ];
    
    $lastTwo = $parts[$count - 2] . '.' . $parts[$count - 1];
    if (in_array($lastTwo, $doubleTlds) && $count >= 3) {
        return $parts[$count - 3] . '.' . $lastTwo;
    }
    
    return $parts[$count - 2] . '.' . $parts[$count - 1];
}

function generateInstallationId() {
    return 'INSTALL-' . strtoupper(bin2hex(random_bytes(16)));
}
