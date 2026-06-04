<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/Mailer.php';
require_once __DIR__ . '/../models/User.php';

class UserController {
    private $db;
    private $user;

    public function __construct() {
        $database = new Database();
        $this->db = $database->connect();
        $this->user = new User($this->db);
    }

    public function register() {
        $raw = file_get_contents("php://input");
        $body = json_decode($raw, true);
        
        $name = trim($body['name'] ?? '');
        $email = trim($body['email'] ?? '');
        $pass = $body['password'] ?? '';

        if (empty($name) || empty($email) || strlen($pass) < 6) {
            jsonResponse(["status" => "error", "message" => "Valid Name, Email, and strong password required."], 400);
            return;
        }

        if ($this->user->exists($email)) {
            jsonResponse(["status" => "error", "message" => "Email address is already registered."], 409);
            return;
        }

        try {
            $hash = password_hash($pass, PASSWORD_DEFAULT);
            if ($this->user->create($name, $email, $hash)) {
                $userId = $this->user->lastInsertId();
                $_SESSION['user_id'] = $userId;
                $_SESSION['user_name'] = $name;
                jsonResponse(["status" => "success", "message" => "Profile created successfully!"]);
            } else {
                jsonResponse(["status" => "error", "message" => "Server failed to write to storage."], 500);
            }
        } catch (PDOException $e) {
            jsonResponse(["status" => "error", "message" => "Server failed to write to storage."], 500);
        }
    }

    public function login() {
        $raw = file_get_contents("php://input");
        $body = json_decode($raw, true);
        
        $email = $body['email'] ?? '';
        $pass = $body['password'] ?? '';

        $user = $this->user->findByEmail($email);

        if ($user && password_verify($pass, $user['password'])) {
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['user_name'] = $user['name'];
            jsonResponse(["status" => "success", "message" => "Access Granted", "user" => ["name" => $user['name']]]);
        } else {
            jsonResponse(["status" => "error", "message" => "Invalid credentials"], 401);
        }
    }

    public function forgotPassword() {
        $raw = file_get_contents("php://input");
        $body = json_decode($raw, true);
        $email = $body['email'] ?? '';

        $user = $this->user->findByEmail($email);

        if (!$user) {
            jsonResponse(["status" => "error", "message" => "Email address not recognized."]);
            return;
        }

        // Generate 4-digit OTP
        $otp = str_pad(rand(0, 9999), 4, '0', STR_PAD_LEFT);
        $expiry = date('Y-m-d H:i:s', strtotime('+15 minutes'));

        // Save to DB
        $this->user->updateOTP($otp, $expiry, $user['id']);

        // Send Email
        $mailSent = Mailer::sendOTP($email, $otp);

        if ($mailSent) {
            jsonResponse(["status" => "success", "message" => "Verification code sent to inbox."]);
        } else {
            jsonResponse(["status" => "error", "message" => "Failed to deliver email. Check SMTP server settings in Mailer.php."], 500);
        }
    }

    public function resetPassword() {
        $raw = file_get_contents("php://input");
        $body = json_decode($raw, true);
        
        $email = $body['email'] ?? '';
        $otp = $body['otp'] ?? '';
        $newPass = $body['password'] ?? '';

        if (strlen($newPass) < 4) {
            jsonResponse(["status" => "error", "message" => "Password too weak."]);
            return;
        }

        $user = $this->user->findByEmail($email);

        if (!$user) {
            jsonResponse(["status" => "error", "message" => "Process invalid."]);
            return;
        }

        // Validate OTP & Expiry
        $now = date('Y-m-d H:i:s');
        if ($user['reset_otp'] === $otp && $user['otp_expires'] > $now) {
            $hash = password_hash($newPass, PASSWORD_DEFAULT);
            $this->user->updatePassword($hash, $user['id']);
            jsonResponse(["status" => "success", "message" => "Password secured successfully."]);
        } else {
            jsonResponse(["status" => "error", "message" => "Invalid or expired verification code."]);
        }
    }

    public function changePasswordDirect() {
        $raw = file_get_contents("php://input");
        $body = json_decode($raw, true);

        $email = trim($body['email'] ?? '');
        $oldPass = $body['oldPassword'] ?? '';
        $newPass = $body['newPassword'] ?? '';

        if (empty($email) || empty($oldPass) || empty($newPass)) {
            jsonResponse(["status" => "error", "message" => "All fields are required."], 400);
            return;
        }

        if (strlen($newPass) < 6) {
            jsonResponse(["status" => "error", "message" => "New password must be at least 6 characters."], 400);
            return;
        }

        $user = $this->user->findByEmail($email);

        if ($user && password_verify($oldPass, $user['password'])) {
            $hash = password_hash($newPass, PASSWORD_DEFAULT);
            $this->user->updatePassword($hash, $user['id']);
            jsonResponse(["status" => "success", "message" => "Password updated successfully."]);
        } else {
            jsonResponse(["status" => "error", "message" => "Invalid email or old password."], 401);
        }
    }

    public function checkAuth() {
        if (isset($_SESSION['user_id'])) {
            jsonResponse(["status" => "success", "isLoggedIn" => true, "user" => $_SESSION['user_name']]);
        } else {
            jsonResponse(["status" => "success", "isLoggedIn" => false]);
        }
    }

    public function logout() {
        session_destroy();
        jsonResponse(["status" => "success", "message" => "Logged out"]);
    }

    public function getUsers() {
        $users = $this->user->getAll();
        jsonResponse(["status" => "success", "data" => $users]);
    }

    public function createUser() {
        $raw = file_get_contents("php://input");
        $body = json_decode($raw, true);
        
        $name = $body['name'] ?? '';
        $email = $body['email'] ?? '';
        $pass = $body['password'] ?? '';

        if (empty($name) || empty($email) || empty($pass)) {
            jsonResponse(["status" => "error", "message" => "All fields are required."], 400);
            return;
        }

        try {
            $hash = password_hash($pass, PASSWORD_DEFAULT);
            $this->user->create($name, $email, $hash);
            jsonResponse(["status" => "success", "message" => "User created."]);
        } catch (PDOException $e) {
            jsonResponse(["status" => "error", "message" => "Email might already exist or DB error."], 500);
        }
    }

    public function updateUser($id) {
        $raw = file_get_contents("php://input");
        $body = json_decode($raw, true);

        $name = $body['name'] ?? '';
        $email = $body['email'] ?? '';
        $newPass = $body['password'] ?? '';

        if (empty($name) || empty($email)) {
            jsonResponse(["status" => "error", "message" => "Name and Email required."], 400);
            return;
        }

        try {
            if (!empty($newPass)) {
                $hash = password_hash($newPass, PASSWORD_DEFAULT);
                $this->user->updateWithPassword($name, $email, $hash, $id);
            } else {
                $this->user->update($name, $email, $id);
            }
            jsonResponse(["status" => "success", "message" => "User modified."]);
        } catch (PDOException $e) {
            jsonResponse(["status" => "error", "message" => "Failed to update user."], 500);
        }
    }

    public function deleteUser($id) {
        $count = $this->user->count();
        if ($count <= 1) {
            jsonResponse(["status" => "error", "message" => "Cannot delete the last remaining user."], 400);
            return;
        }
        $this->user->delete($id);
        jsonResponse(["status" => "success", "message" => "User removed."]);
    }
}
