<?php
require_once __DIR__ . '/../server/core/Database.php';
$db = Database::getConnection();

echo "--- TEMPLATES ---\n";
$templates = $db->query("SELECT id, display_name, is_paid, price FROM templates")->fetchAll();
print_r($templates);

echo "--- PAYMENTS ---\n";
$payments = $db->query("SELECT * FROM payments ORDER BY id DESC LIMIT 5")->fetchAll();
print_r($payments);
