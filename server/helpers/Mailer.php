<?php

class Mailer {
    public static $lastError = '';
    public static $smtpDebugLog = '';

    private static $defaultEmail = 'test.allysoftsolutions@gmail.com';
    private static $defaultPasskey = 'sowm fxar lzhf endf';
    private static $defaultUrl = 'https://silverapi.allysoftsolutions.com/email/email-service';
    private static $defaultFromName = 'DashboardHub';

    private static function loadEnv() {
        if (empty(getenv('EMAIL_SERVICE_EMAIL'))) {
            $envPath = dirname(__DIR__) . '/.env';
            if (file_exists($envPath)) {
                $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
                foreach ($lines as $line) {
                    $line = trim($line);
                    if (empty($line) || strpos($line, '#') === 0) {
                        continue;
                    }
                    $parts = explode('=', $line, 2);
                    if (count($parts) === 2) {
                        $name = trim($parts[0]);
                        $value = trim($parts[1]);
                        putenv("{$name}={$value}");
                        $_ENV[$name] = $value;
                        $_SERVER[$name] = $value;
                    }
                }
            }
        }
    }

    private static function sendEmail($toEmail, $subject, $body) {
        self::loadEnv();
        self::$smtpDebugLog = '';
        self::$lastError = '';

        $apiUrl = getenv('EMAIL_SERVICE_URL') ?: self::$defaultUrl;
        $email = getenv('EMAIL_SERVICE_EMAIL') ?: self::$defaultEmail;
        $passkey = getenv('EMAIL_SERVICE_PASSKEY') ?: self::$defaultPasskey;
        $senderName = self::$defaultFromName;

        // Build public logo URL to avoid large base64 payload which triggers "request entity too large" (500) on the API side
        $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https://" : "http://";
        $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
        
        $hostParts = explode(':', $host);
        $cleanHost = strtolower(trim($hostParts[0]));
        $isLocal = ($cleanHost === 'localhost' || $cleanHost === '127.0.0.1' || substr($cleanHost, -6) === '.local' || substr($cleanHost, -5) === '.test');
        
        if ($isLocal) {
            $logoUrl = 'https://template.allysoftsolutions.com/server/assets/Favicon_Logo.png';
        } else if (php_sapi_name() === 'cli') {
            $logoUrl = $protocol . $host . '/Templates-Dashboard/server/assets/Favicon_Logo.png';
        } else {
            $scriptName = $_SERVER['SCRIPT_NAME'] ?? '';
            $serverDir = preg_replace('/public\/.*$/', '', $scriptName);
            if (substr($serverDir, -1) !== '/') {
                $serverDir .= '/';
            }
            $logoUrl = $protocol . $host . $serverDir . 'assets/Favicon_Logo.png';
        }
        $body = str_replace('cid:logo_img', $logoUrl, $body);

        $postData = [
            'To' => $toEmail,
            'subject' => $subject,
            'body' => $body,
            'senderName' => $senderName
        ];

        $headers = [
            "email: " . $email,
            "passkey: " . $passkey,
            "Content-Type: application/json"
        ];

        self::$smtpDebugLog .= "[API Send] Initiating request to: " . $apiUrl . "\n";
        self::$smtpDebugLog .= "[API Send] Headers: email=" . $email . ", passkey=********, Content-Type=application/json\n";
        self::$smtpDebugLog .= "[API Send] Target: " . $toEmail . "\n";

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $apiUrl);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($postData));
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        
        $timeout = getenv('EMAIL_SERVICE_TIMEOUT') ? intval(getenv('EMAIL_SERVICE_TIMEOUT')) : 15;
        curl_setopt($ch, CURLOPT_TIMEOUT, $timeout);

        $verifyPeer = getenv('EMAIL_SERVICE_VERIFY_PEER');
        if ($verifyPeer === false || strcasecmp(trim($verifyPeer), 'false') === 0 || $verifyPeer === '') {
            curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
            curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);
        }

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error = curl_error($ch);
        curl_close($ch);

        if ($error) {
            self::$lastError = "API Connection Error: " . $error;
            self::$smtpDebugLog .= "ERROR: " . self::$lastError . "\n";
            error_log(self::$lastError);
            return false;
        }

        self::$smtpDebugLog .= "HTTP Code: " . $httpCode . "\n";
        self::$smtpDebugLog .= "Response: " . $response . "\n";

        if ($httpCode >= 200 && $httpCode < 300) {
            $decoded = json_decode($response, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                if (isset($decoded['status']) && strtolower($decoded['status']) === 'error') {
                    self::$lastError = $decoded['message'] ?? 'API responded with error';
                    self::$smtpDebugLog .= "ERROR: " . self::$lastError . "\n";
                    return false;
                }
            }
            return true;
        } else {
            self::$lastError = "API Error (HTTP " . $httpCode . "): " . $response;
            self::$smtpDebugLog .= "ERROR: " . self::$lastError . "\n";
            error_log(self::$lastError);
            return false;
        }
    }

    public static function sendOTP($toEmail, $otp) {
        $subject = "Your Password Reset Code - DashboardHub";
        $body = "
        <div style='font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif; max-width: 520px; margin: auto; padding: 40px; border: 1px solid #dbeafe; border-radius: 16px; background: #ffffff; box-shadow: 0 4px 16px rgba(24,95,165,0.08);'>

            <!-- Header -->
            <div style='text-align: center; margin-bottom: 24px; padding-bottom: 20px; border-bottom: 1px solid #dbeafe;'>
                <div style='display: inline-flex; align-items: center; gap: 10px; margin-bottom: 6px;'>
                    <img src='cid:logo_img' alt='Logo' style='width: 36px; height: 36px; border-radius: 8px; vertical-align: middle;' />
                    <span style='color: #185fa5; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; vertical-align: middle;'>DashboardHub</span>
                </div>
                <br>
                <span style='color: #64748b; font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px;'>Security Verification</span>
            </div>

            <!-- Body -->
            <p style='font-size: 16px; color: #1e293b; font-weight: 500; margin: 8px 0;'>Hello Admin,</p>
            <p style='color: #475569; font-size: 15px; line-height: 1.6; margin: 12px 0;'>
                A password reset request was initiated for your DashboardHub account. Enter the verification code below to confirm your identity:
            </p>

            <!-- OTP Box -->
            <div style='background: #e6f1fb; border: 1.5px dashed #378add; padding: 22px; text-align: center; font-size: 36px; font-weight: 800; letter-spacing: 10px; color: #185fa5; border-radius: 12px; margin: 28px 0; font-family: monospace;'>
                $otp
            </div>

            <!-- Warning -->
            <div style='background: #fffbeb; border-radius: 8px; padding: 12px 16px; border-left: 4px solid #f59e0b; margin-bottom: 24px;'>
                <p style='margin: 0; font-size: 13px; color: #92400e;'>
                    <strong style='color: #78350f;'>Notice:</strong> This code will expire in 15 minutes. Ignore this email if you did not request a password reset.
                </p>
            </div>

            <hr style='border: 0; border-top: 1px solid #e8f0fe; margin: 24px 0;'>
            <p style='font-size: 11px; color: #94a3b8; text-align: center; letter-spacing: 0.5px; text-transform: uppercase;'>DashboardHub &bull; Secure Account Services</p>
        </div>
        ";
        return self::sendEmail($toEmail, $subject, $body);
    }

    public static function sendTemplateLink($toEmail, $templateName, $downloadUrl, $licenseKey) {
        $subject = "Your Purchased Template: " . $templateName . " - DashboardHub";
        $body = "
        <div style='font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif; max-width: 520px; margin: auto; padding: 40px; border: 1px solid #dbeafe; border-radius: 16px; background: #ffffff; box-shadow: 0 4px 16px rgba(24,95,165,0.08);'>

            <!-- Header -->
            <div style='text-align: center; margin-bottom: 24px; padding-bottom: 20px; border-bottom: 1px solid #dbeafe;'>
                <div style='display: inline-flex; align-items: center; gap: 10px; margin-bottom: 6px;'>
                    <img src='cid:logo_img' alt='Logo' style='width: 36px; height: 36px; border-radius: 8px; vertical-align: middle;' />
                    <span style='color: #185fa5; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; vertical-align: middle;'>DashboardHub</span>
                </div>
                <br>
                <span style='color: #64748b; font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px;'>Purchase Confirmation</span>
            </div>

            <!-- Body -->
            <h3 style='color: #0c447c; font-size: 18px; margin: 16px 0 8px;'>Payment Verified Successfully!</h3>
            <p style='color: #475569; font-size: 15px; line-height: 1.6; margin: 12px 0;'>
                Thank you for your purchase. Your payment for <strong>$templateName</strong> has been processed successfully.
            </p>

            <!-- License Key -->
            <div style='background: #e6f1fb; border: 1px solid #b5d4f4; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0;'>
                <p style='margin: 0 0 8px 0; font-size: 13px; color: #185fa5; font-weight: 600;'>Your Deployment License Key (Single-Use)</p>
                <span style='color: #0c447c; font-size: 20px; font-weight: 800; font-family: monospace; letter-spacing: 2px;'>$licenseKey</span>
            </div>

            <p style='color: #475569; font-size: 15px; line-height: 1.6; margin: 12px 0;'>
                Your template ZIP is ready for secure one-time download:
            </p>

            <!-- Download Button -->
            <div style='text-align: center; margin: 28px 0;'>
                <a href='$downloadUrl' style='display: inline-block; background: #185fa5; color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 50px; font-weight: 600; font-size: 15px;'>
                    &#x2B07; Download Template ZIP
                </a>
            </div>

            <!-- Info Notice -->
            <div style='background: #e6f1fb; border-radius: 8px; padding: 12px 16px; border-left: 4px solid #378add; margin-bottom: 24px;'>
                <p style='margin: 0; font-size: 13px; color: #0c447c;'>
                    <strong>Important:</strong> This is a single-use download link — it expires immediately after use. The license key can only be activated on one domain.
                </p>
            </div>

            <hr style='border: 0; border-top: 1px solid #e8f0fe; margin: 24px 0;'>
            <p style='font-size: 11px; color: #94a3b8; text-align: center; letter-spacing: 0.5px; text-transform: uppercase;'>DashboardHub &bull; Secure Template Delivery</p>
        </div>
        ";
        return self::sendEmail($toEmail, $subject, $body);
    }
}

class MailHelper extends Mailer {}