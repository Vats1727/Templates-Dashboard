<?php

class Category {
    private $conn;
    private $table = "categories";

    public function __construct($db) {
        $this->conn = $db;
    }

    public function getAll() {
        $stmt = $this->conn->query("SELECT * FROM $this->table ORDER BY id ASC");
        return $stmt->fetchAll();
    }

    public function find($id) {
        $stmt = $this->conn->prepare("SELECT * FROM $this->table WHERE id = ? LIMIT 1");
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    public function getName($id) {
        $stmt = $this->conn->prepare("SELECT name FROM $this->table WHERE id = ? LIMIT 1");
        $stmt->execute([$id]);
        return $stmt->fetchColumn();
    }

    public function getFallbackId() {
        $stmt = $this->conn->query("SELECT id FROM $this->table WHERE LOWER(TRIM(name)) = 'general' LIMIT 1");
        return $stmt->fetchColumn();
    }

    public function create($name) {
        $stmt = $this->conn->prepare("INSERT INTO $this->table (name) VALUES (?)");
        return $stmt->execute([$name]);
    }

    public function update($name, $id) {
        $stmt = $this->conn->prepare("UPDATE $this->table SET name = ? WHERE id = ?");
        return $stmt->execute([$name, $id]);
    }

    public function delete($id) {
        $stmt = $this->conn->prepare("DELETE FROM $this->table WHERE id = ?");
        return $stmt->execute([$id]);
    }
}
