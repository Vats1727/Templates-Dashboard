<?php

require_once __DIR__ . '/../helpers/response.php';

class GuideController {
    public function getGuide() {
        $gPath = __DIR__ . '/../data/guide.json';
        if (file_exists($gPath)) {
            header("Content-Type: application/json");
            echo file_get_contents($gPath);
        } else {
            jsonResponse(["status" => "error", "message" => "Guide data missing."], 404);
        }
    }

    public function saveGuide() {
        $raw = file_get_contents("php://input");
        $body = json_decode($raw, true);
        if ($body === null) {
            jsonResponse(["status" => "error", "message" => "Invalid JSON payload."], 400);
            return;
        }
        
        $gPath = __DIR__ . '/../data/guide.json';
        $success = file_put_contents($gPath, json_encode($body, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
        if ($success !== false) {
            jsonResponse(["status" => "success", "message" => "Setup guide data updated successfully."]);
        } else {
            jsonResponse(["status" => "error", "message" => "Failed to write data."], 500);
        }
    }
}
