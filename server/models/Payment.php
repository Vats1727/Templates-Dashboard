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

    public function bindInstallation($id, $installationId, $registeredHost, $rootDomain, $installationType, $status = 'Activated') {
        $now = date('Y-m-d H:i:s');
        $stmt = $this->conn->prepare("UPDATE $this->table SET 
            license_used = 1,
            license_domain = ?,
            license_activated_at = ?,
            installation_id = ?,
            registered_host = ?,
            root_domain = ?,
            installation_type = ?,
            activated_at = ?,
            last_verified_at = ?,
            status = ?
            WHERE id = ?");
        return $stmt->execute([
            $registeredHost,
            $now,
            $installationId,
            $registeredHost,
            $rootDomain,
            $installationType,
            $now,
            $now,
            $status,
            $id
        ]);
    }

    public function updateVerificationTime($id) {
        $stmt = $this->conn->prepare("UPDATE $this->table SET last_verified_at = ? WHERE id = ?");
        return $stmt->execute([date('Y-m-d H:i:s'), $id]);
    }

    public function checkAuthorization($templateId, $email, $paymentId) {
        $stmt = $this->conn->prepare("SELECT COUNT(*) FROM $this->table WHERE template_id = ? AND email = ? AND payment_id = ?");
        $stmt->execute([$templateId, $email, $paymentId]);
        return $stmt->fetchColumn() > 0;
    }

    public function incrementDownloadCount($templateId, $email, $paymentId) {
        $stmt = $this->conn->prepare("UPDATE $this->table SET download_count = COALESCE(download_count, 0) + 1 WHERE template_id = ? AND email = ? AND payment_id = ?");
        return $stmt->execute([$templateId, $email, $paymentId]);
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

    public function update($id, $templateId, $name, $email, $phone, $paymentId, $licenseKey, $licenseUsed, $licenseDomain, $licenseActivatedAt, $paymentMode = 'online', $installationId = null, $registeredHost = null, $rootDomain = null, $installationType = null, $status = 'Pending') {
        $stmt = $this->conn->prepare("UPDATE $this->table SET template_id = ?, name = ?, email = ?, phone = ?, payment_id = ?, license_key = ?, license_used = ?, license_domain = ?, license_activated_at = ?, payment_mode = ?, installation_id = ?, registered_host = ?, root_domain = ?, installation_type = ?, status = ? WHERE id = ?");
        return $stmt->execute([$templateId, $name, $email, $phone, $paymentId, $licenseKey, $licenseUsed, $licenseDomain, $licenseActivatedAt, $paymentMode, $installationId, $registeredHost, $rootDomain, $installationType, $status, $id]);
    }

    public function delete($id) {
        $stmt = $this->conn->prepare("DELETE FROM $this->table WHERE id = ?");
        return $stmt->execute([$id]);
    }
}
