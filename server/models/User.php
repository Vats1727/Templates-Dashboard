<?php

class User {
    private $conn;
    private $table = "users";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function findByEmail($email) {
        $stmt = $this->conn->prepare("SELECT * FROM $this->table WHERE email = ? LIMIT 1");
        $stmt->execute([$email]);
        return $stmt->fetch();
    }

    public function findById($id) {
        $stmt = $this->conn->prepare("SELECT * FROM $this->table WHERE id = ? LIMIT 1");
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    public function exists($email) {
        $stmt = $this->conn->prepare("SELECT id FROM $this->table WHERE email = ?");
        $stmt->execute([$email]);
        return $stmt->fetch() ? true : false;
    }

    public function create($name, $email, $passwordHash) {
        $stmt = $this->conn->prepare("INSERT INTO $this->table (name, email, password) VALUES (?, ?, ?)");
        return $stmt->execute([$name, $email, $passwordHash]);
    }

    public function lastInsertId() {
        return $this->conn->lastInsertId();
    }

    public function updateOTP($otp, $expiry, $id) {
        $stmt = $this->conn->prepare("UPDATE $this->table SET reset_otp = ?, otp_expires = ? WHERE id = ?");
        return $stmt->execute([$otp, $expiry, $id]);
    }

    public function updatePassword($passwordHash, $id) {
        $stmt = $this->conn->prepare("UPDATE $this->table SET password = ?, reset_otp = NULL, otp_expires = NULL WHERE id = ?");
        return $stmt->execute([$passwordHash, $id]);
    }

    public function getAll() {
        $stmt = $this->conn->query("SELECT id, name, email, created_at FROM $this->table ORDER BY created_at DESC");
        return $stmt->fetchAll();
    }

    public function update($name, $email, $id) {
        $stmt = $this->conn->prepare("UPDATE $this->table SET name = ?, email = ? WHERE id = ?");
        return $stmt->execute([$name, $email, $id]);
    }

    public function updateWithPassword($name, $email, $passwordHash, $id) {
        $stmt = $this->conn->prepare("UPDATE $this->table SET name = ?, email = ?, password = ? WHERE id = ?");
        return $stmt->execute([$name, $email, $passwordHash, $id]);
    }

    public function count() {
        return $this->conn->query("SELECT COUNT(*) FROM $this->table")->fetchColumn();
    }

    public function delete($id) {
        $stmt = $this->conn->prepare("DELETE FROM $this->table WHERE id = ?");
        return $stmt->execute([$id]);
    }
}
