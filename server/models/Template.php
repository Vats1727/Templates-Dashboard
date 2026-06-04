<?php

class Template {
    private $conn;
    private $table = "templates";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function getAll() {
        $stmt = $this->conn->query("SELECT * FROM $this->table ORDER BY created_at DESC");
        return $stmt->fetchAll();
    }

    public function getAllIdAndCategory() {
        $stmt = $this->conn->query("SELECT id, category FROM $this->table");
        return $stmt->fetchAll();
    }

    public function find($id) {
        $stmt = $this->conn->prepare("SELECT * FROM $this->table WHERE id = ? LIMIT 1");
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    public function exists($id) {
        $stmt = $this->conn->prepare("SELECT id FROM $this->table WHERE id = ? LIMIT 1");
        $stmt->execute([$id]);
        return $stmt->fetch() ? true : false;
    }

    public function getScreenshots($id) {
        $stmt = $this->conn->prepare("SELECT screenshots FROM $this->table WHERE id = ? LIMIT 1");
        $stmt->execute([$id]);
        return $stmt->fetchColumn();
    }

    public function getPreviewImage($id) {
        $stmt = $this->conn->prepare("SELECT preview_image FROM $this->table WHERE id = ? LIMIT 1");
        $stmt->execute([$id]);
        return $stmt->fetchColumn();
    }

    public function updateDetails($description, $features, $id) {
        $stmt = $this->conn->prepare("UPDATE $this->table SET description = ?, features = ?, updated_at = ? WHERE id = ?");
        return $stmt->execute([$description, $features, date('Y-m-d H:i:s'), $id]);
    }

    public function updateScreenshots($screenshotsJson, $id) {
        $stmt = $this->conn->prepare("UPDATE $this->table SET screenshots = ? WHERE id = ?");
        return $stmt->execute([$screenshotsJson, $id]);
    }

    public function updatePreviewImage($previewImage, $id) {
        $stmt = $this->conn->prepare("UPDATE $this->table SET preview_image = ?, updated_at = ? WHERE id = ?");
        return $stmt->execute([$previewImage, date('Y-m-d H:i:s'), $id]);
    }

    public function updateCategory($category, $id) {
        $stmt = $this->conn->prepare("UPDATE $this->table SET category = ? WHERE id = ?");
        return $stmt->execute([$category, $id]);
    }

    public function updateMetadata($displayName, $price, $adminEmail, $adminPassword, $category, $screenshotsVal, $id) {
        $stmt = $this->conn->prepare("UPDATE $this->table SET display_name = ?, price = ?, admin_email = ?, admin_password = ?, category = ?, screenshots = ?, updated_at = ? WHERE id = ?");
        return $stmt->execute([$displayName, $price, $adminEmail, $adminPassword, $category, $screenshotsVal, date('Y-m-d H:i:s'), $id]);
    }

    public function create($id, $displayName, $path, $adminPath, $icon, $previewImage, $category, $price) {
        $stmt = $this->conn->prepare("INSERT INTO $this->table (id, display_name, path, admin_path, icon, preview_image, category, is_paid, price, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)");
        $now = date('Y-m-d H:i:s');
        return $stmt->execute([$id, $displayName, $path, $adminPath, $icon, $previewImage, $category, $price, $now, $now]);
    }

    public function updateUpload($providedName, $foundIcon, $foundPreview, $category, $price, $actualName) {
        $stmt = $this->conn->prepare("UPDATE $this->table SET display_name = ?, icon = ?, preview_image = ?, category = ?, price = ?, updated_at = ? WHERE id = ?");
        return $stmt->execute([$providedName, $foundIcon, $foundPreview, $category, $price, date('Y-m-d H:i:s'), $actualName]);
    }

    public function delete($id) {
        $stmt = $this->conn->prepare("DELETE FROM $this->table WHERE id = ?");
        return $stmt->execute([$id]);
    }
}
