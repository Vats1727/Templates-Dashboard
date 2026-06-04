<?php
require_once __DIR__ . '/../server/core/Database.php';

$db = Database::getConnection();

// Clean SQLite tables
$db->exec("DELETE FROM payments");
$db->exec("DELETE FROM templates");
echo "✅ SQLite DB tables cleaned successfully.\n";

// Remove test template ZIP
$zipPath = __DIR__ . '/../server/data/zips/DRP_Doctor.zip';
if (file_exists($zipPath)) {
    unlink($zipPath);
    echo "✅ Removed generated DRP_Doctor template ZIP.\n";
}
