<?php
require_once __DIR__ . '/../core/Database.php';
$db = Database::getConnection();

try {
    $stmt = $db->prepare("INSERT INTO payments (template_id, name, email, phone, payment_id, license_key) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute(['salon', 'Test Buyer', 'test@buyer.com', '9876543210', 'pay_test123', 'LIC-TEST-1234']);
    echo "<h3>Success!</h3><p>Mock license key created in database:</p><strong>LIC-TEST-1234</strong>";
} catch (Exception $e) {
    echo "<h3>Info/Error</h3><p>Database says: " . htmlspecialchars($e->getMessage()) . "</p>";
}
