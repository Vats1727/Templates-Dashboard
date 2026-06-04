<?php
// Ensure errors are printed
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once __DIR__ . '/../server/core/Database.php';

$db = Database::getConnection();

// 1. Seed template in the local SQLite database
$stmt = $db->prepare("INSERT OR REPLACE INTO templates (id, display_name, path, admin_path, category, is_paid, price) VALUES (?, ?, ?, ?, ?, ?, ?)");
$stmt->execute([
    'DRP_Doctor',
    'Dr. Aisha Malik Template',
    'DRP_Doctor',
    'DRP_Doctor',
    'Healthcare/Hospital',
    1,
    99.00
]);

echo "✅ [Database Seed] Seeded template DRP_Doctor into templates table.\n\n";

// 2. Send dummy pay POST request to local index.php
$url = 'http://localhost:8080/Club_Folder_hijama_trivenibrass_v2/dashboard/server/public/pay';
$payload = [
    'id' => 'DRP_Doctor',
    'name' => 'Test Dummy Buyer',
    'email' => 'test.allysoftsolutions@gmail.com', // Sending email to itself for self-test
    'phone' => '9876543210',
    'payment_id' => 'pay_TEST_DUMMY_12345'
];

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));

echo "📤 Sending POST request to $url...\n";
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

if ($response === false) {
    echo "❌ cURL Error: " . curl_error($ch) . "\n";
} else {
    echo "📥 HTTP Status Code: $httpCode\n";
    echo "📥 Response Body:\n";
    echo $response . "\n";
}
curl_close($ch);
