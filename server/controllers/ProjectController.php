<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/project.php';
require_once __DIR__ . '/../helpers/Mailer.php';
require_once __DIR__ . '/../models/Template.php';
require_once __DIR__ . '/../models/Payment.php';

class ProjectController {
    private $db;
    private $template;

    public function __construct() {
        $database = new Database();
        $this->db = $database->connect();
        $this->template = new Template($this->db);
    }

    public function updateDetails($id) {
        $raw = file_get_contents("php://input");
        $body = json_decode($raw, true);
        
        $description = $body['description'] ?? 'No description provided.';
        $features = isset($body['features']) ? json_encode($body['features']) : '[]';
        
        $this->template->updateDetails($description, $features, $id);
        
        jsonResponse(["status" => "success", "message" => "Details updated."]);
    }

    public function uploadScreenshot($id) {
        if (!isset($_FILES['screenshotFile']) || $_FILES['screenshotFile']['error'] !== UPLOAD_ERR_OK) {
            jsonResponse(["status" => "error", "message" => "Invalid screenshot file."], 400);
            return;
        }
        
        $screenshotsDir = __DIR__ . '/../public/uploads/screenshots/' . $id;
        if (!is_dir($screenshotsDir)) {
            @mkdir($screenshotsDir, 0777, true);
        }
        
        $fileName = uniqid() . '_' . preg_replace('/[^A-Za-z0-9_\.]/', '_', $_FILES['screenshotFile']['name']);
        $targetPath = $screenshotsDir . '/' . $fileName;
        
        if (@move_uploaded_file($_FILES['screenshotFile']['tmp_name'], $targetPath)) {
            $currentScreenshotsJson = $this->template->getScreenshots($id) ?: '[]';
            $screenshots = json_decode($currentScreenshotsJson, true) ?: [];
            
            $relativeUrl = "/server/public/uploads/screenshots/" . $id . "/" . $fileName;
            $newObject = ["url" => $relativeUrl, "description" => ""];
            $screenshots[] = $newObject;
            
            $this->template->updateScreenshots(json_encode($screenshots), $id);
            
            jsonResponse(["status" => "success", "message" => "Screenshot uploaded.", "screenshot" => $newObject]);
        } else {
            jsonResponse(["status" => "error", "message" => "Failed to save file."], 500);
        }
    }

    public function deleteScreenshot($id) {
        $raw = file_get_contents("php://input");
        $body = json_decode($raw, true);
        $urlToDelete = $body['url'] ?? '';
        
        if (empty($urlToDelete)) {
            jsonResponse(["status" => "error", "message" => "URL to delete is required."], 400);
            return;
        }
        
        $currentScreenshotsJson = $this->template->getScreenshots($id) ?: '[]';
        $screenshots = json_decode($currentScreenshotsJson, true) ?: [];
        
        $newScreenshots = array_values(array_filter($screenshots, function($item) use ($urlToDelete) {
            if (is_array($item)) {
                return ($item['url'] ?? '') !== $urlToDelete;
            }
            return $item !== $urlToDelete;
        }));
        
        $filePath = __DIR__ . '/../..' . str_replace('/server', '', $urlToDelete);
        if (file_exists($filePath)) {
            @unlink($filePath);
        }
        
        $this->template->updateScreenshots(json_encode($newScreenshots), $id);
        
        jsonResponse(["status" => "success", "message" => "Screenshot removed."]);
    }

    public function updateScreenshotDescriptions($id) {
        $raw = file_get_contents("php://input");
        $body = json_decode($raw, true);
        $updatedScreenshots = $body['screenshots'] ?? null;
        
        if ($updatedScreenshots === null || !is_array($updatedScreenshots)) {
            jsonResponse(["status" => "error", "message" => "Screenshots list array is required."], 400);
            return;
        }
        
        $cleanList = [];
        foreach ($updatedScreenshots as $s) {
            if (is_array($s)) {
                $cleanList[] = [
                    "url" => $s['url'] ?? '',
                    "description" => trim($s['description'] ?? '')
                ];
            }
        }
        
        // Original logic updates both screenshots and updated_at
        $stmt = $this->db->prepare("UPDATE templates SET screenshots = ?, updated_at = ? WHERE id = ?");
        $stmt->execute([json_encode($cleanList), date('Y-m-d H:i:s'), $id]);
        
        jsonResponse(["status" => "success", "message" => "Screenshot descriptions saved."]);
    }

    public function uploadPreviewImage($id) {
        if (!isset($_FILES['previewImageFile']) || $_FILES['previewImageFile']['error'] !== UPLOAD_ERR_OK) {
            jsonResponse(["status" => "error", "message" => "Invalid cover image file."], 400);
            return;
        }
        
        $previewsDir = __DIR__ . '/../public/uploads/previews/' . $id;
        if (!is_dir($previewsDir)) {
            @mkdir($previewsDir, 0777, true);
        }
        
        $fileName = uniqid() . '_' . preg_replace('/[^A-Za-z0-9_\.]/', '_', $_FILES['previewImageFile']['name']);
        $targetPath = $previewsDir . '/' . $fileName;
        
        if (@move_uploaded_file($_FILES['previewImageFile']['tmp_name'], $targetPath)) {
            $relativeUrl = "/server/public/uploads/previews/" . $id . "/" . $fileName;
            
            // Purge old previews from disk to save space
            $oldPreview = $this->template->getPreviewImage($id);
            if ($oldPreview && strpos($oldPreview, '/server/public/uploads/previews/') === 0) {
                $oldPath = __DIR__ . '/../..' . str_replace('/server', '', $oldPreview);
                if (file_exists($oldPath)) @unlink($oldPath);
            }
            
            $this->template->updatePreviewImage($relativeUrl, $id);
            
            jsonResponse(["status" => "success", "message" => "Cover image uploaded.", "url" => $relativeUrl]);
        } else {
            jsonResponse(["status" => "error", "message" => "Failed to save file."], 500);
        }
    }

    public function deletePreviewImage($id) {
        $oldPreview = $this->template->getPreviewImage($id);
        if ($oldPreview && strpos($oldPreview, '/server/public/uploads/previews/') === 0) {
            $oldPath = __DIR__ . '/../..' . str_replace('/server', '', $oldPreview);
            if (file_exists($oldPath)) @unlink($oldPath);
        }
        
        $stmt = $this->db->prepare("UPDATE templates SET preview_image = NULL, updated_at = ? WHERE id = ?");
        $stmt->execute([date('Y-m-d H:i:s'), $id]);
        
        jsonResponse(["status" => "success", "message" => "Cover image deleted."]);
    }

    public function getProjects() {
        $rows = $this->template->getAll();
        $mapped = array_map('mapTemplateRow', $rows);
        jsonResponse(["status" => "success", "data" => $mapped]);
    }

    public function deleteProject($id) {
        global $rootDir;
        $id = rawurldecode($id);
        if ($id === 'dashboard') { return; }

        $targetDir = $rootDir . DIRECTORY_SEPARATOR . $id;
        if (is_dir($targetDir)) rrmdir($targetDir);
        
        // Also remove the secure ZIP backup if it exists
        $zipBackup = __DIR__ . '/../data/zips/' . $id . '.zip';
        if (file_exists($zipBackup)) @unlink($zipBackup);

        // Robustly remove all uploaded screenshots folders of its related images
        $screenshotsDir = __DIR__ . '/../public/uploads/screenshots/' . $id;
        if (is_dir($screenshotsDir)) rrmdir($screenshotsDir);

        // Fallback for sanitized variant if folder was created with clean name
        $sanitizedId = preg_replace('/[^A-Za-z0-9_-]/', '_', $id);
        if ($sanitizedId !== $id) {
            $sanitizedTarget = $rootDir . DIRECTORY_SEPARATOR . $sanitizedId;
            if (is_dir($sanitizedTarget)) rrmdir($sanitizedTarget);
            $sanitizedBackup = __DIR__ . '/../data/zips/' . $sanitizedId . '.zip';
            if (file_exists($sanitizedBackup)) @unlink($sanitizedBackup);
            $this->template->delete($sanitizedId);
        }
        
        $this->template->delete($id);
        jsonResponse(["status" => "success", "message" => "Purged successfully."]);
    }

    public function updateProject($id) {
        $raw = file_get_contents("php://input");
        $body = json_decode($raw, true);
        
        $existing = $this->template->find($id);
        
        if ($existing) {
            $adminEmail = $body['adminEmail'] ?? '';
            $adminPassword = $body['adminPassword'] ?? '';
            $displayName = $body['displayName'] ?? $existing['display_name'];
            $price = isset($body['price']) ? floatval($body['price']) : floatval($existing['price']);
            $category = $body['category'] ?? $existing['category'];
            
            $screenshotsVal = $existing['screenshots'] ?? '[]';
            if (isset($body['screenshots']) && is_array($body['screenshots'])) {
                $cleanList = [];
                foreach ($body['screenshots'] as $s) {
                    if (is_array($s)) {
                        $cleanList[] = [
                            "url" => $s['url'] ?? '',
                            "description" => trim($s['description'] ?? '')
                        ];
                    }
                }
                $screenshotsVal = json_encode($cleanList);
            }
            
            $this->template->updateMetadata($displayName, $price, $adminEmail, $adminPassword, $category, $screenshotsVal, $id);
            jsonResponse(["status" => "success", "message" => "Metadata saved."]);
        } else {
            jsonResponse(["status" => "error", "message" => "Project not found."], 404);
        }
    }

    public function upload() {
        global $rootDir, $CONFIG_SUBFOLDER_PATH;
        $providedName = $_POST['projectName'] ?? 'Unknown';
        $category = $_POST['category'] ?? 'General';
        $price = isset($_POST['price']) ? floatval($_POST['price']) : 19.99;
        
        if (!isset($_FILES['zipFile']) || $_FILES['zipFile']['error'] !== UPLOAD_ERR_OK) {
            jsonResponse(["status" => "error", "message" => "File error"], 400);
            return;
        }
        $tempBase = $rootDir . DIRECTORY_SEPARATOR . 'dashboard' . DIRECTORY_SEPARATOR . 'server' . DIRECTORY_SEPARATOR . 'temp_' . uniqid();
        @mkdir($tempBase, 0777, true);
        
        $zip = new ZipArchive;
        if ($zip->open($_FILES['zipFile']['tmp_name']) === TRUE) {
            $zip->extractTo($tempBase);
            $zip->close();
      
            $items = array_values(array_diff(scandir($tempBase), array('.', '..')));
            $rawZipName = pathinfo($_FILES['zipFile']['name'], PATHINFO_FILENAME);
            
            // Strictly sanitize project ID to remove spaces & special characters for clean folder naming & URL routing
            $actualName = preg_replace('/[^A-Za-z0-9_-]/', '_', $rawZipName);
            $actualName = trim(preg_replace('/_+/', '_', $actualName), '_');

            if (empty($actualName)) {
                @rrmdir($tempBase);
                jsonResponse(["status" => "error", "message" => "ZIP filename must contain valid letters or numbers."], 400);
                return;
            }

            // If user did not provide a display name, fallback to a clean readable name from the zip
            if (empty($providedName) || $providedName === 'Unknown') {
                $providedName = trim(str_replace(['_', '-'], ' ', $rawZipName));
            }

            $sourcePath = "";
      
            if (count($items) === 1 && is_dir($tempBase . DIRECTORY_SEPARATOR . $items[0])) {
                $sourcePath = $tempBase . DIRECTORY_SEPARATOR . $items[0];
            } else {
                $sourcePath = $tempBase;
            }
      
            $finalTarget = $rootDir . DIRECTORY_SEPARATOR . $actualName;
            if (is_dir($finalTarget)) rrmdir($finalTarget);
            if (!is_dir($finalTarget)) @mkdir($finalTarget, 0777, true);
      
            if (is_dir($sourcePath)) {
                $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($sourcePath, RecursiveDirectoryIterator::SKIP_DOTS), RecursiveIteratorIterator::SELF_FIRST);
                foreach ($iterator as $item) {
                    $dest = $finalTarget . DIRECTORY_SEPARATOR . $iterator->getSubPathName();
                    if ($item->isDir()){
                        if (!is_dir($dest)) @mkdir($dest, 0777, true);
                    } else {
                        @copy($item, $dest);
                    }
                }
            }
            @rrmdir($tempBase);

            // Post-process the extracted template to fix hardcoded base paths dynamically
            $indexHtmlPath = $finalTarget . DIRECTORY_SEPARATOR . 'index.html';
            if (file_exists($indexHtmlPath)) {
                $htmlContent = file_get_contents($indexHtmlPath);
                
                // Match the base path in index.html, e.g. src="/anything/assets/index-..."
                if (preg_match('/(src|href)="([^"]*)\/assets\//i', $htmlContent, $matches)) {
                    $detectedBase = $matches[2]; // e.g. "/Localhost/Spa/spa_v1" or "/Club_Folder_hijama_trivenibrass_v2/spa_v1"
                    
                    if (!empty($detectedBase) && $detectedBase !== "/" && $detectedBase !== ".") {
                        $targetBase = $CONFIG_SUBFOLDER_PATH . "/" . $actualName; // e.g. "/spa_v1" or "/Club_Folder_hijama_trivenibrass_v2/spa_v1"
                        
                        // Replace in index.html
                        $htmlContent = str_replace($detectedBase . '/', $targetBase . '/', $htmlContent);
                        file_put_contents($indexHtmlPath, $htmlContent);
                        
                        // Also replace in JS and CSS files inside finalTarget
                        $dirIterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($finalTarget));
                        foreach ($dirIterator as $file) {
                            if ($file->isFile()) {
                                $filePath = $file->getPathname();
                                $ext = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));
                                if ($ext === 'js' || $ext === 'css') {
                                    $fileContent = file_get_contents($filePath);
                                    if (strpos($fileContent, $detectedBase . '/') !== false) {
                                        $fileContent = str_replace($detectedBase . '/', $targetBase . '/', $fileContent);
                                        file_put_contents($filePath, $fileContent);
                                    }
                                }
                            }
                        }
                    }
                }
            }
      
            // 🔍 CRAWL FOR ICONS & PREVIEWS NOW
            $foundIcon = discoverIcon($finalTarget, $actualName);
            $foundPreview = discoverPreviewImage($finalTarget, $actualName);
      
            // Save the uploaded ZIP file securely
            $zipsDir = __DIR__ . '/../data/zips';
            if (!is_dir($zipsDir)) {
                @mkdir($zipsDir, 0777, true);
            }
            @copy($_FILES['zipFile']['tmp_name'], $zipsDir . DIRECTORY_SEPARATOR . $actualName . '.zip');
      
            // Check if template exists in SQLite
            if ($this->template->exists($actualName)) {
                $this->template->updateUpload($providedName, $foundIcon, $foundPreview, $category, $price, $actualName);
            } else {
                $this->template->create($actualName, $providedName, "/" . $actualName . "/", "/" . $actualName . "/admin", $foundIcon, $foundPreview, $category, $price);
            }
      
            jsonResponse(["status" => "success", "message" => "Deployed to /$actualName/"]);
        } else {
            @rrmdir($tempBase);
            jsonResponse(["status" => "error", "message" => "Extraction execution failed."], 500);
        }
    }

    public function pay() {
        global $rootDir;
        $raw = file_get_contents("php://input");
        $body = json_decode($raw, true);
        $id = $body['id'] ?? '';
        $name = trim($body['name'] ?? '');
        $email = trim($body['email'] ?? '');
        $phone = trim($body['phone'] ?? '');
        $paymentId = $body['payment_id'] ?? '';
        $paymentMode = trim($body['payment_mode'] ?? 'online');
        
        error_log("[Dashboard /pay] Endpoint reached. Template ID: '$id', Name: '$name', Email: '$email', Phone: '$phone', Payment ID: '$paymentId', Mode: '$paymentMode'");
        
        if (empty($id)) {
            error_log("[Dashboard /pay] Bad request: Template ID is missing.");
            jsonResponse(["status" => "error", "message" => "Template ID is required."], 400);
            return;
        }

        if ($paymentMode === 'cash') {
            if (!isset($_SESSION['user_id'])) {
                error_log("[Dashboard /pay] Unauthorized: Cash payment requested but no admin session active.");
                jsonResponse(["status" => "error", "message" => "Unauthorized access to register cash payments."], 403);
                return;
            }
            if (empty($name)) {
                $name = 'Direct Cash Buyer';
            }
            if (empty($phone)) {
                $phone = 'N/A';
            }
            if (empty($paymentId)) {
                $paymentId = 'CASH-' . strtoupper(bin2hex(random_bytes(5)));
            }
        }
        
        if (empty($name) || empty($phone)) {
            error_log("[Dashboard /pay] Bad request: billing name or phone is empty.");
            jsonResponse(["status" => "error", "message" => "Billing Name and Contact Number are required."], 400);
            return;
        }
        
        if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            error_log("[Dashboard /pay] Bad request: invalid or empty email '$email'.");
            jsonResponse(["status" => "error", "message" => "A valid email address is required for delivery."], 400);
            return;
        }

        $template = $this->template->find($id);

        if (!$template) {
            error_log("[Dashboard /pay] Template '$id' not found in database.");
            jsonResponse(["status" => "error", "message" => "Template not found."], 404);
            return;
        }

        $price = isset($template['price']) ? floatval($template['price']) : 19.99;
        $amountInPaise = (int)round($price * 100);

        if ($paymentMode !== 'cash') {
            if (empty($paymentId)) {
                error_log("[Dashboard /pay] Bad request: Payment ID is missing.");
                jsonResponse(["status" => "error", "message" => "Payment ID is required for priced templates."], 400);
                return;
            }

            $captureResult = $this->captureRazorpayPayment($paymentId, $amountInPaise);
            if ($captureResult !== true) {
                error_log("[Dashboard /pay] Payment capture failed for payment ID '$paymentId'. Reason: " . $captureResult);
                jsonResponse(["status" => "error", "message" => "Payment capture failed: " . $captureResult], 400);
                return;
            }
        }

        $displayName = $template['display_name'] ?? $id;

        $paymentModel = new Payment($this->db);
        $inserted = false;
        $retries = 0;
        $maxRetries = 5;
        $licenseKey = '';

        while (!$inserted) {
            $licenseKey = generateUniqueLicenseKey($this->db);
            try {
                $paymentModel->create($id, $name, $email, $phone, $paymentId, $licenseKey, $paymentMode);
                $inserted = true;
                error_log("[Dashboard /pay] Successfully stored payment record in database.");
            } catch (PDOException $e) {
                $retries++;
                error_log("[Dashboard /pay] SQLite payment insert failed (Attempt $retries): " . $e->getMessage());
                if ($retries >= $maxRetries) {
                    error_log("[Dashboard /pay] SQLite payment insert failed permanently after $maxRetries attempts.");
                    jsonResponse(["status" => "error", "message" => "An internal database conflict occurred while processing your license key. Please contact support."], 500);
                    return;
                }
            }
        }

        // Construct the secure, expiring private download URL
        $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https://" : "http://";
        $host = $_SERVER['HTTP_HOST'];
        $subDir = rtrim(dirname($_SERVER['SCRIPT_NAME']), '/\\');
        $downloadUrl = $protocol . $host . $subDir . '/download/' . $id . '?email=' . urlencode($email) . '&pay_id=' . urlencode($paymentId);

        error_log("[Dashboard /pay] Generated secure download URL: '$downloadUrl'");

        // Deliver the secure download link via PHPMailer SMTP
        $logFile = __DIR__ . '/../data/mail_log.txt';
        $logMsg = "[" . date('Y-m-d H:i:s') . "] Attempting template email to $email. Key: $licenseKey. URL: $downloadUrl\n";
        file_put_contents($logFile, $logMsg, FILE_APPEND);

        error_log("[Dashboard /pay] Initiating Mailer::sendTemplateLink to '$email'...");
        $mailSent = Mailer::sendTemplateLink($email, $displayName, $downloadUrl, $licenseKey);

        if ($mailSent) {
            $successMsg = "[" . date('Y-m-d H:i:s') . "] SUCCESS: Email sent to $email\n";
            $successMsg .= "--- SMTP Debug Log ---\n" . Mailer::$smtpDebugLog . "\n=====================\n";
            file_put_contents($logFile, $successMsg, FILE_APPEND);
            error_log("[Dashboard /pay] SUCCESS: Email sent successfully to '$email'.");
            jsonResponse([
                "status" => "success",
                "message" => "Payment successful! Template download link has been sent to your email.",
                "license_key" => $licenseKey,
                "download_url" => $downloadUrl
            ]);
        } else {
            $failMsg = "[" . date('Y-m-d H:i:s') . "] FAILURE: Email failed to send. Error: " . Mailer::$lastError . "\n";
            $failMsg .= "--- SMTP Debug Log ---\n" . Mailer::$smtpDebugLog . "\n=====================\n";
            file_put_contents($logFile, $failMsg, FILE_APPEND);
            error_log("[Dashboard /pay] FAILURE: Email failed to send to '$email'. Error: " . Mailer::$lastError);
            jsonResponse([
                "status" => "success",
                "message" => "Payment succeeded, but template email delivery failed. You can copy your license key and download your ZIP file directly from this page.",
                "license_key" => $licenseKey,
                "download_url" => $downloadUrl,
                "email_failed" => true
            ]);
        }
    }

    public function verifyLicense() {
        $raw = file_get_contents("php://input");
        $body = json_decode($raw, true);
        $licenseKey = trim($body['license_key'] ?? '');
        $domain = trim($body['domain'] ?? '');
        $clientInstallationId = trim($body['installation_id'] ?? '');
        
        if (empty($licenseKey) || empty($domain)) {
            jsonResponse(["status" => "error", "message" => "License key and domain are required for verification."], 400);
            return;
        }
        
        $paymentModel = new Payment($this->db);
        $payment = $paymentModel->findByLicenseKey($licenseKey);
        
        if (!$payment) {
            jsonResponse(["status" => "error", "message" => "Invalid license key. Please check your purchase receipt."], 404);
            return;
        }

        // Check if license is blocked
        if (isset($payment['status']) && $payment['status'] === 'Blocked') {
            jsonResponse(["status" => "error", "message" => "This license key has been suspended. Please contact support."], 403);
            return;
        }
        
        $cleanNewDomain = normalizeHost($domain);
        $rootNewDomain = extractRootDomain($domain);
        $type = ($cleanNewDomain === 'localhost') ? 'localhost' : 'domain';
        
        $used = (int)$payment['license_used'];
        $storedInstallationId = $payment['installation_id'] ?? '';
        $storedHost = $payment['registered_host'] ?? $payment['license_domain'] ?? '';
        
        // 1. Automatic Migration for Legacy Licenses
        if ($used === 1 && empty($storedInstallationId)) {
            $storedInstallationId = generateInstallationId();
            $paymentModel->bindInstallation(
                $payment['id'],
                $storedInstallationId,
                $domain,
                $rootNewDomain,
                $type,
                'Activated'
            );
            // Refresh payment data
            $payment = $paymentModel->findByLicenseKey($licenseKey);
            $used = (int)$payment['license_used'];
            $storedHost = $payment['registered_host'] ?? $payment['license_domain'] ?? '';
        }
        
        // 2. First Activation
        if ($used === 0) {
            $newInstallationId = generateInstallationId();
            $paymentModel->bindInstallation(
                $payment['id'],
                $newInstallationId,
                $domain,
                $rootNewDomain,
                $type,
                'Activated'
            );
            
            jsonResponse([
                "status" => "success", 
                "message" => "License key activated successfully.", 
                "installation_id" => $newInstallationId,
                "activation_token" => md5($licenseKey . $cleanNewDomain)
            ]);
            return;
        }
        
        // 3. Subsequent Verifications
        $cleanStoredHost = normalizeHost($storedHost);
        $storedRoot = $payment['root_domain'] ?? extractRootDomain($storedHost);
        
        $isMatch = false;
        
        // Match by Installation ID (timing-safe comparison)
        if (!empty($clientInstallationId) && !empty($storedInstallationId)) {
            if (hash_equals($storedInstallationId, $clientInstallationId)) {
                $isMatch = true;
            }
        }
        
        // Match by domain/host normalization (backup & auto-repair)
        if (!$isMatch) {
            if ($cleanNewDomain === $cleanStoredHost) {
                $isMatch = true;
            } elseif ($type === 'domain' && $cleanStoredHost !== 'localhost') {
                // If they share the same root domain
                if ($rootNewDomain === $storedRoot) {
                    $isMatch = true;
                }
            } elseif ($cleanNewDomain === 'localhost' && $cleanStoredHost === 'localhost') {
                $isMatch = true;
            }
        }
        
        if (!$isMatch) {
            jsonResponse([
                "status" => "error", 
                "message" => "This license key has already been activated on another installation/domain: " . $storedHost
            ], 403);
            return;
        }
        
        // Successful verification - update verification timestamp
        $paymentModel->updateVerificationTime($payment['id']);
        
        jsonResponse([
            "status" => "success", 
            "message" => "License key verified.", 
            "installation_id" => $storedInstallationId,
            "activation_token" => md5($licenseKey . $cleanNewDomain)
        ]);
    }

    public function download($id) {
        global $rootDir;
        $template = $this->template->find($id);
        
        if (!$template) {
            jsonResponse(["status" => "error", "message" => "Template not found."], 404);
            return;
        }
        
        $isAdmin = isset($_SESSION['user_id']) || 
                   (isset($_SERVER['HTTP_HOST']) && 
                    (strpos($_SERVER['HTTP_HOST'], 'localhost') === 0 || 
                     strpos($_SERVER['HTTP_HOST'], '127.0.0.1') === 0));
        
        $paymentModel = new Payment($this->db);

        $email = $_GET['email'] ?? '';
        $payId = $_GET['pay_id'] ?? '';

        if (!$isAdmin) {
            if (empty($email) || empty($payId)) {
                jsonResponse(["status" => "error", "message" => "Authorization parameters missing."], 403);
                return;
            }

            $isAuthorized = $paymentModel->checkAuthorization($id, $email, $payId);

            if (!$isAuthorized) {
                jsonResponse(["status" => "error", "message" => "Invalid or expired secure download link."], 403);
                return;
            }
        }

        // Use a unique temporary ZIP file to prevent concurrent access lock conflicts on Windows XAMPP
        $tempZipName = $id . '_' . bin2hex(random_bytes(8)) . '.zip';
        $zipPath = __DIR__ . '/../data/zips/' . $tempZipName;
        
        // Always dynamically create/update the zip on download to inject the current domain name
        $sourceDir = realpath($rootDir . DIRECTORY_SEPARATOR . $id);
        if (is_dir($sourceDir)) {
            $zipsDir = __DIR__ . '/../data/zips';
            if (!is_dir($zipsDir)) {
                @mkdir($zipsDir, 0777, true);
            }
            
            $zip = new ZipArchive();
            if ($zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) === TRUE) {
                $files = new RecursiveIteratorIterator(
                    new RecursiveDirectoryIterator($sourceDir, RecursiveDirectoryIterator::SKIP_DOTS),
                    RecursiveIteratorIterator::LEAVES_ONLY
                );
                foreach ($files as $name => $file) {
                    if (!$file->isDir()) {
                        $filePath = $file->getRealPath();
                        if (strpos($filePath, $rootDir . DIRECTORY_SEPARATOR . 'dashboard') === 0) {
                            continue;
                        }
                        $relativePath = substr($filePath, strlen($sourceDir) + 1);
                        // Ensure ZIP standard forward slashes on Windows for cross-platform compatibility
                        $relativePath = str_replace('\\', '/', $relativePath);
                        
                        // Dynamically update server API endpoints in index.html/index.php to point to the current downloader's domain
                        if ($relativePath === 'index.html' || $relativePath === 'index.php') {
                            $content = file_get_contents($filePath);
                            $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https://" : "http://";
                            $host = $_SERVER['HTTP_HOST'];
                            $subDir = rtrim(dirname($_SERVER['SCRIPT_NAME']), '/\\');
                            $currentServerPublicUrl = $protocol . $host . $subDir;

                            // Robust pattern to match host with or without nested directories (e.g. subfolders like Club_Folder_hijama_trivenibrass_v2)
                            $pattern = '/https?:\/\/[^\/]+(?:\/[^\/]+)*\/dashboard\/server\/public/i';
                            $content = preg_replace($pattern, $currentServerPublicUrl, $content);
                            
                            $zip->addFromString($relativePath, $content);
                        } else {
                            $zip->addFile($filePath, $relativePath);
                        }
                    }
                }
                $zip->close();
            }
        }
        
        if (!file_exists($zipPath)) {
            jsonResponse(["status" => "error", "message" => "ZIP file not found."], 404);
            return;
        }
        
        header('Content-Description: File Transfer');
        header('Content-Type: application/zip');
        header('Content-Disposition: attachment; filename="' . $id . '.zip"');
        header('Expires: 0');
        header('Cache-Control: must-revalidate');
        header('Pragma: public');
        header('Content-Length: ' . filesize($zipPath));
        readfile($zipPath);
        
        if (!$isAdmin) {
            $paymentModel->incrementDownloadCount($id, $email, $payId);
        }
        @unlink($zipPath);
        exit;
    }

    private function getRazorpayPaymentDetails($paymentId) {
        $keyId = $_ENV['RAZORPAY_KEY_ID'] ?? $_SERVER['RAZORPAY_KEY_ID'] ?? getenv('RAZORPAY_KEY_ID');
        $keySecret = $_ENV['RAZORPAY_KEY_SECRET'] ?? $_SERVER['RAZORPAY_KEY_SECRET'] ?? getenv('RAZORPAY_KEY_SECRET');

        if (empty($keyId) || empty($keySecret)) {
            error_log("[Razorpay Details Error] RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is not set in environment.");
            return null;
        }

        $url = "https://api.razorpay.com/v1/payments/" . urlencode($paymentId);

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_USERPWD, $keyId . ":" . $keySecret);
        curl_setopt($ch, CURLOPT_TIMEOUT, 30);

        // Bypass SSL peer verification to prevent handshake errors on servers lacking CA cert configurations
        $verifyPeer = $_ENV['EMAIL_SERVICE_VERIFY_PEER'] ?? $_SERVER['EMAIL_SERVICE_VERIFY_PEER'] ?? getenv('EMAIL_SERVICE_VERIFY_PEER');
        if ($verifyPeer === null || $verifyPeer === false || strcasecmp(trim($verifyPeer), 'true') !== 0 || $verifyPeer === '') {
            curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
            curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);
        }

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlError = curl_error($ch);
        curl_close($ch);

        if ($response === false) {
            error_log("[Razorpay Details Error] cURL failure: " . $curlError);
            return null;
        }

        $data = json_decode($response, true);
        if ($httpCode === 200) {
            return $data;
        }

        error_log("[Razorpay Details Error] HTTP Code: " . $httpCode . " Response: " . $response);
        return null;
    }

    private function captureRazorpayPayment($paymentId, $amountInPaise, $currency = 'INR') {
        // 1. Fetch payment details to check status and handle automatic capture scenarios
        $details = $this->getRazorpayPaymentDetails($paymentId);
        if ($details) {
            $status = $details['status'] ?? '';
            if ($status === 'captured') {
                error_log("[Razorpay Capture Notice] Payment already captured on Razorpay.");
                return true;
            }
            if ($status === 'refunded') {
                error_log("[Razorpay Capture Error] Payment already refunded on Razorpay.");
                return "Payment has already been refunded on Razorpay.";
            }
            if ($status === 'failed') {
                error_log("[Razorpay Capture Error] Payment failed on Razorpay.");
                return "Payment failed on Razorpay.";
            }
            // Use the actual authorized amount and currency from Razorpay to avoid mismatch errors
            if (isset($details['amount'])) {
                $amountInPaise = (int)$details['amount'];
            }
            if (isset($details['currency'])) {
                $currency = $details['currency'];
            }
        }

        $keyId = $_ENV['RAZORPAY_KEY_ID'] ?? $_SERVER['RAZORPAY_KEY_ID'] ?? getenv('RAZORPAY_KEY_ID');
        $keySecret = $_ENV['RAZORPAY_KEY_SECRET'] ?? $_SERVER['RAZORPAY_KEY_SECRET'] ?? getenv('RAZORPAY_KEY_SECRET');

        if (empty($keyId) || empty($keySecret)) {
            error_log("[Razorpay Capture Error] RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is not set in environment.");
            return "Server configuration error: Razorpay API credentials are not set.";
        }

        // Razorpay Payment Capture API endpoint
        $url = "https://api.razorpay.com/v1/payments/" . urlencode($paymentId) . "/capture";

        $fields = [
            'amount' => $amountInPaise,
            'currency' => $currency
        ];
        $payload = json_encode($fields);

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);
        curl_setopt($ch, CURLOPT_USERPWD, $keyId . ":" . $keySecret);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: application/json',
            'Content-Length: ' . strlen($payload)
        ]);
        curl_setopt($ch, CURLOPT_TIMEOUT, 30);

        // Bypass SSL peer verification to prevent handshake errors on servers lacking CA cert configurations
        $verifyPeer = $_ENV['EMAIL_SERVICE_VERIFY_PEER'] ?? $_SERVER['EMAIL_SERVICE_VERIFY_PEER'] ?? getenv('EMAIL_SERVICE_VERIFY_PEER');
        if ($verifyPeer === null || $verifyPeer === false || strcasecmp(trim($verifyPeer), 'true') !== 0 || $verifyPeer === '') {
            curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
            curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);
        }

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlError = curl_error($ch);
        curl_close($ch);

        if ($response === false) {
            error_log("[Razorpay Capture Error] cURL failure: " . $curlError);
            return "Network transport failure: " . $curlError;
        }

        error_log("[Razorpay Capture Response] HTTP Code: " . $httpCode . " Response: " . $response);

        $data = json_decode($response, true);
        if ($httpCode === 200) {
            if (isset($data['status']) && $data['status'] === 'captured') {
                return true;
            }
        } else {
            // Check if it is already captured
            if (isset($data['error']['description']) && (stripos($data['error']['description'], 'already') !== false || stripos($data['error']['description'], 'captured') !== false)) {
                error_log("[Razorpay Capture Notice] Payment already captured.");
                return true;
            }
            if (isset($data['error']['description'])) {
                return "Razorpay API error: " . $data['error']['description'];
            }
            return "Razorpay API returned HTTP " . $httpCode . ". Response: " . $response;
        }

        return "Unexpected payment status: " . ($data['status'] ?? 'unknown');
    }
}
