<?php

class Payment {
    private $conn;
    private $table = "payments";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function create($templateId, $name, $email, $phone, $paymentId, $licenseKey, $paymentMode = 'online') {
        $stmt = $this->conn->prepare("INSERT INTO $this->table (template_id, name, email, phone, payment_id, license_key, payment_mode) VALUES (?, ?, ?, ?, ?, ?, ?)");
        return $stmt->execute([$templateId, $name, $email, $phone, $paymentId, $licenseKey, $paymentMode]);
    }

    public function findByLicenseKey($licenseKey) {
        $stmt = $this->conn->prepare("SELECT * FROM $this->table WHERE license_key = ? LIMIT 1");
        $stmt->execute([$licenseKey]);
        return $stmt->fetch();
    }

    public function updateActivation($domain, $id) {
        $stmt = $this->conn->prepare("UPDATE $this->table SET license_used = 1, license_domain = ?, license_activated_at = ? WHERE id = ?");
        return $stmt->execute([$domain, date('Y-m-d H:i:s'), $id]);
    }

    public function checkAuthorization($templateId, $email, $paymentId) {
        $stmt = $this->conn->prepare("SELECT COUNT(*) FROM $this->table WHERE template_id = ? AND email = ? AND payment_id = ?");
        $stmt->execute([$templateId, $email, $paymentId]);
        return $stmt->fetchColumn() > 0;
    }

    public function deleteAuthorization($templateId, $email, $paymentId) {
        $stmt = $this->conn->prepare("DELETE FROM $this->table WHERE template_id = ? AND email = ? AND payment_id = ?");
        return $stmt->execute([$templateId, $email, $paymentId]);
    }

    public function getAll() {
        $stmt = $this->conn->prepare("SELECT * FROM $this->table ORDER BY created_at ASC");
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function update($id, $templateId, $name, $email, $phone, $paymentId, $licenseKey, $licenseUsed, $licenseDomain, $licenseActivatedAt, $paymentMode = 'online') {
        $stmt = $this->conn->prepare("UPDATE $this->table SET template_id = ?, name = ?, email = ?, phone = ?, payment_id = ?, license_key = ?, license_used = ?, license_domain = ?, license_activated_at = ?, payment_mode = ? WHERE id = ?");
        return $stmt->execute([$templateId, $name, $email, $phone, $paymentId, $licenseKey, $licenseUsed, $licenseDomain, $licenseActivatedAt, $paymentMode, $id]);
    }

    public function delete($id) {
        $stmt = $this->conn->prepare("DELETE FROM $this->table WHERE id = ?");
        return $stmt->execute([$id]);
    }
}
