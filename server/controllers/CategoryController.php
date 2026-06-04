<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../models/Category.php';
require_once __DIR__ . '/../models/Template.php';

class CategoryController {
    private $db;
    private $category;
    private $template;

    public function __construct() {
        $database = new Database();
        $this->db = $database->connect();
        $this->category = new Category($this->db);
        $this->template = new Template($this->db);
    }

    public function getCategories() {
        $categories = $this->category->getAll();
        jsonResponse(["status" => "success", "data" => $categories]);
    }

    public function createCategory() {
        $raw = file_get_contents("php://input");
        $body = json_decode($raw, true);
        $name = trim($body['name'] ?? '');

        if (empty($name)) {
            jsonResponse(["status" => "error", "message" => "Category name cannot be empty."], 400);
            return;
        }

        try {
            $this->category->create($name);
            jsonResponse(["status" => "success", "message" => "Category created successfully."]);
        } catch (PDOException $e) {
            jsonResponse(["status" => "error", "message" => "Category name already exists or database error."], 500);
        }
    }

    public function updateCategory($id) {
        $raw = file_get_contents("php://input");
        $body = json_decode($raw, true);
        $name = trim($body['name'] ?? '');

        if (empty($name)) {
            jsonResponse(["status" => "error", "message" => "Category name cannot be empty."], 400);
            return;
        }

        try {
            $this->category->update($name, $id);
            jsonResponse(["status" => "success", "message" => "Category updated successfully."]);
        } catch (PDOException $e) {
            jsonResponse(["status" => "error", "message" => "Category name already exists or database error."], 500);
        }
    }

    public function deleteCategory($id) {
        $catName = $this->category->getName($id);

        if (!$catName) {
            jsonResponse(["status" => "error", "message" => "Category not found."], 404);
            return;
        }

        if (strtolower(trim($catName)) === 'general') {
            jsonResponse(["status" => "error", "message" => "Cannot delete the default fallback 'General' category."], 400);
            return;
        }

        $fallbackId = $this->category->getFallbackId();

        $templates = $this->template->getAllIdAndCategory();
        foreach ($templates as $t) {
            $currentCat = trim($t['category'] ?? '');
            if (empty($currentCat)) continue;
            
            $parts = explode(',', $currentCat);
            $newIds = [];
            foreach ($parts as $p) {
                $pClean = trim($p);
                if ($pClean != $id && !empty($pClean)) {
                    $newIds[] = $pClean;
                }
            }
            
            if (empty($newIds)) {
                $newIds[] = $fallbackId;
            }
            
            $newIdsStr = implode(', ', $newIds);
            $this->template->updateCategory($newIdsStr, $t['id']);
        }

        $this->category->delete($id);
        jsonResponse(["status" => "success", "message" => "Category removed and templates updated."]);
    }
}
