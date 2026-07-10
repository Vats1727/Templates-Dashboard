<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/project.php';
require_once __DIR__ . '/../models/Payment.php';

class PaymentController {
    private $db;
    private $payment;

    public function __construct() {
        $database = new Database();
        $this->db = $database->connect();
        $this->payment = new Payment($this->db);
    }

    private function checkAuth() {
        if (!isset($_SESSION['user_id'])) {
            jsonResponse(["status" => "error", "message" => "Unauthorized access."], 403);
            exit;
        }
    }

    public function getPayments() {
        $this->checkAuth();
        $payments = $this->payment->getAll();
        jsonResponse(["status" => "success", "data" => $payments]);
    }

    public function createPayment() {
        $this->checkAuth();
        $raw = file_get_contents("php://input");
        $body = json_decode($raw, true);

        $templateId = trim($body['template_id'] ?? '');
        $name = trim($body['name'] ?? '');
        $email = trim($body['email'] ?? '');
        $phone = trim($body['phone'] ?? '');
        $paymentId = trim($body['payment_id'] ?? '');
        $licenseKey = trim($body['license_key'] ?? '');
        $paymentMode = trim($body['payment_mode'] ?? 'online');

        if (empty($templateId) || empty($name) || empty($email) || empty($phone) || empty($paymentId)) {
            jsonResponse(["status" => "error", "message" => "Template ID, Customer Name, Email, Contact, and Payment ID are required."], 400);
            return;
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonResponse(["status" => "error", "message" => "Invalid email address formatting."], 400);
            return;
        }

        $isGenerated = false;
        if (empty($licenseKey)) {
            $licenseKey = generateUniqueLicenseKey($this->db);
            $isGenerated = true;
        }

        $inserted = false;
        $retries = 0;
        $maxRetries = 5;

        while (!$inserted) {
            try {
                $success = $this->payment->create($templateId, $name, $email, $phone, $paymentId, $licenseKey, $paymentMode);
                if ($success) {
                    jsonResponse(["status" => "success", "message" => "Payment record logged successfully."]);
                    return;
                } else {
                    jsonResponse(["status" => "error", "message" => "Failed to record payment in database."], 500);
                    return;
                }
            } catch (PDOException $e) {
                if ($isGenerated && $retries < $maxRetries) {
                    $retries++;
                    error_log("[PaymentController create] Unique constraint retry $retries: " . $e->getMessage());
                    $licenseKey = generateUniqueLicenseKey($this->db);
                    continue;
                }
                error_log("[PaymentController create] Database error: " . $e->getMessage());
                jsonResponse(["status" => "error", "message" => "Database conflict: The license key or payment ID already exists."], 409);
                return;
            }
        }
    }

    public function updatePayment($id) {
        $this->checkAuth();
        $raw = file_get_contents("php://input");
        $body = json_decode($raw, true);

        $templateId = trim($body['template_id'] ?? '');
        $name = trim($body['name'] ?? '');
        $email = trim($body['email'] ?? '');
        $phone = trim($body['phone'] ?? '');
        $paymentId = trim($body['payment_id'] ?? '');
        $licenseKey = trim($body['license_key'] ?? '');
        $licenseUsed = intval($body['license_used'] ?? 0);
        $licenseDomain = trim($body['license_domain'] ?? '');
        $licenseActivatedAt = trim($body['license_activated_at'] ?? '');
        $paymentMode = trim($body['payment_mode'] ?? 'online');

        if (empty($templateId) || empty($name) || empty($email) || empty($phone) || empty($paymentId) || empty($licenseKey)) {
            jsonResponse(["status" => "error", "message" => "Template ID, Customer Name, Email, Contact, Payment ID, and License Key are required."], 400);
            return;
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonResponse(["status" => "error", "message" => "Invalid email address formatting."], 400);
            return;
        }

        $formattedActivatedAt = null;
        if (!empty($licenseActivatedAt)) {
            $formattedActivatedAt = date('Y-m-d H:i:s', strtotime($licenseActivatedAt));
        }

        try {
            $success = $this->payment->update($id, $templateId, $name, $email, $phone, $paymentId, $licenseKey, $licenseUsed, $licenseDomain, $formattedActivatedAt, $paymentMode);
            if ($success) {
                jsonResponse(["status" => "success", "message" => "Payment record revised successfully."]);
            } else {
                jsonResponse(["status" => "error", "message" => "Failed to update payment record."], 500);
            }
        } catch (PDOException $e) {
            jsonResponse(["status" => "error", "message" => "Database conflict or error: " . $e->getMessage()], 500);
        }
    }

    public function deletePayment($id) {
        $this->checkAuth();
        try {
            $success = $this->payment->delete($id);
            if ($success) {
                jsonResponse(["status" => "success", "message" => "Payment record removed from database."]);
            } else {
                jsonResponse(["status" => "error", "message" => "Failed to remove payment record."], 500);
            }
        } catch (PDOException $e) {
            jsonResponse(["status" => "error", "message" => "Database error: " . $e->getMessage()], 500);
        }
    }
}
