<?php
// Enable error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Boot DB & Mailer
require_once __DIR__ . '/../server/core/Database.php';
require_once __DIR__ . '/../server/core/Mailer.php';

$db = Database::getConnection();

// Let's check templates
$stmt = $db->query("SELECT * FROM templates LIMIT 1");
$template = $stmt->fetch();

if (!$template) {
    echo "No templates found in database! Please deploy a template first.\n";
    exit;
}

$id = $template['id'];
$displayName = $template['display_name'];
$rootDir = realpath(__DIR__ . '/../');

// Generate zip
$zipPath = __DIR__ . '/../server/data/zips/' . $id . '.zip';
echo "Checking ZIP path: $zipPath\n";

if (!file_exists($zipPath)) {
    echo "ZIP missing. Creating ZIP...\n";
    $sourceDir = realpath($rootDir . DIRECTORY_SEPARATOR . $id);
    if (is_dir($sourceDir)) {
        $zipsDir = __DIR__ . '/../server/data/zips';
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
                    if (strpos($filePath, $rootDir . DIRECTORY_SEPARATOR . 'dashboard') === 0) {
                        continue;
                    }
                    $relativePath = substr($filePath, strlen($sourceDir) + 1);
                    $zip->addFile($filePath, $relativePath);
                }
            }
            $zip->close();
            echo "ZIP created successfully!\n";
        } else {
            echo "Failed to create ZIP!\n";
            exit;
        }
    } else {
        echo "Source directory $sourceDir does not exist!\n";
        exit;
    }
}

$testEmail = 'allysoftsolutions@gmail.com'; 
echo "Sending template ZIP of '$displayName' to '$testEmail'...\n";

$downloadUrl = 'http://localhost/Club_Folder_hijama_trivenibrass_v2/dashboard/server/public/download/' . $id;
echo "Invoking Mailer::sendTemplateLink...\n";
$mailSent = Mailer::sendTemplateLink($testEmail, $displayName, $downloadUrl);

if ($mailSent) {
    echo "\nSUCCESS: Mail sent successfully via Mailer::sendTemplateLink!\n";
} else {
    echo "\nFAILURE: Mailer::sendTemplateLink failed!\n";
}
