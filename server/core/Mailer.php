<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require_once __DIR__ . '/PHPMailer/Exception.php';
require_once __DIR__ . '/PHPMailer/PHPMailer.php';
require_once __DIR__ . '/PHPMailer/SMTP.php';

class Mailer {
    public static $lastError = '';
    public static $smtpDebugLog = '';

    // ⚙️ SMTP CONFIGURATION DEFAULTS (Fallback if not overridden in server/.env)
    private static $host = 'ssl://smtp.gmail.com';
    private static $username = 'test.allysoftsolutions@gmail.com';
    private static $password = 'dqkq hxxb scte btvm';
    private static $port = 465;
    private static $fromName = 'Triveni Brass Admin';

    private static function loadEnv() {
        // Ensure env variables are loaded if Mailer is invoked standalone
        if (getenv('SMTP_USER') === false) {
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

    private static function sendRawSMTP($toEmail, $subject, $body) {
        self::loadEnv();
        self::$smtpDebugLog = '';
        self::$lastError = '';

        // Load configs dynamically from environment, with fallbacks
        $host = getenv('SMTP_HOST') ?: self::$host;
        $port = getenv('SMTP_PORT') ? intval(getenv('SMTP_PORT')) : self::$port;
        $username = getenv('SMTP_USER') ?: self::$username;
        $password = getenv('SMTP_PASS') ?: self::$password;
        $fromName = getenv('SMTP_FROM_NAME') ?: self::$fromName;

        // Ensure host has correct prefix for SSL port 465
        if ($port === 465 && strpos($host, 'ssl://') === false && strpos($host, 'tls://') === false) {
            $host = 'ssl://' . $host;
        }

        $timeout = getenv('SMTP_TIMEOUT') ? intval(getenv('SMTP_TIMEOUT')) : 30;
        
        self::$smtpDebugLog .= "Connecting to {$host}:{$port} (timeout={$timeout})...\n";
        $socket = @fsockopen($host, $port, $errno, $errstr, $timeout);

        if (!$socket) {
            self::$lastError = "SMTP Connection Error: $errstr ($errno)";
            self::$smtpDebugLog .= "ERROR: " . self::$lastError . "\n";
            error_log(self::$lastError);
            return false;
        }

        $readResponse = function($socket) {
            $res = fgets($socket, 1024);
            self::$smtpDebugLog .= "SERVER: " . trim($res) . "\n";
            return $res;
        };

        $sendCommand = function($socket, $cmd) {
            self::$smtpDebugLog .= "CLIENT: " . trim($cmd) . "\n";
            fputs($socket, $cmd . "\r\n");
        };

        try {
            // Read initial greeting
            $response = $readResponse($socket);

            // Helo
            $serverName = isset($_SERVER['SERVER_NAME']) && !empty($_SERVER['SERVER_NAME']) ? $_SERVER['SERVER_NAME'] : 'localhost';
            $sendCommand($socket, "HELO " . $serverName);
            $response = $readResponse($socket);

            // Auth Login (only if username and password are provided)
            if (!empty($username) && !empty($password)) {
                $sendCommand($socket, "AUTH LOGIN");
                $response = $readResponse($socket);

                $sendCommand($socket, base64_encode($username));
                $response = $readResponse($socket);

                $sendCommand($socket, base64_encode($password));
                $response = $readResponse($socket);

                if (strpos($response, '235') === false) {
                    self::$lastError = "SMTP Auth Failed: " . trim($response);
                    self::$smtpDebugLog .= "ERROR: " . self::$lastError . "\n";
                    error_log(self::$lastError);
                    $sendCommand($socket, "QUIT");
                    fclose($socket);
                    return false;
                }
            }

            // Mail From
            $senderEmail = !empty($username) ? $username : 'test.allysoftsolutions@gmail.com';
            $sendCommand($socket, "MAIL FROM: <" . $senderEmail . ">");
            $response = $readResponse($socket);

            // Rcpt To
            $sendCommand($socket, "RCPT TO: <$toEmail>");
            $response = $readResponse($socket);

            // Data
            $sendCommand($socket, "DATA");
            $response = $readResponse($socket);

            // Construct headers
            $headers = "MIME-Version: 1.0\r\n";
            $headers .= "Content-type: text/html; charset=UTF-8\r\n";
            $headers .= "From: " . $fromName . " <" . $senderEmail . ">\r\n";
            $headers .= "To: <$toEmail>\r\n";
            $headers .= "Subject: " . $subject . "\r\n";

            // Send actual email body terminated with \r\n.\r\n
            self::$smtpDebugLog .= "CLIENT: [Sending Headers & HTML Body Data]\n";
            fputs($socket, $headers . "\r\n" . $body . "\r\n.\r\n");
            $response = $readResponse($socket);

            // Quit
            $sendCommand($socket, "QUIT");
            $response = $readResponse($socket);
            fclose($socket);

            return true;
        } catch (Exception $e) {
            self::$lastError = "Mailer Exception: " . $e->getMessage();
            self::$smtpDebugLog .= "ERROR: " . self::$lastError . "\n";
            error_log(self::$lastError);
            @fclose($socket);
            return false;
        }
    }

    public static function sendOTP($toEmail, $otp) {
        $subject = "Your Password Reset Code - Triveni Brass";
        $body = "
            <div style='font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif; max-width: 520px; margin: auto; padding: 40px; border: 1px solid #e2e8f0; border-radius: 16px; background: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.05);'>
                <div style='text-align: center; margin-bottom: 24px;'>
                    <h2 style='color: #0ea5e9; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;'>Triveni Brass</h2>
                    <span style='color: #64748b; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;'>Security Verification Protocol</span>
                </div>
                <p style='font-size: 16px; color: #334155; margin-top: 24px;'>Hello Admin,</p>
                <p style='color: #64748b; font-size: 15px; line-height: 1.6;'>A password reset request was initiated for your administrator dashboard account. Please enter the verification code below to verify your identity:</p>
                <div style='background: #f8fafc; border: 1px dashed #cbd5e1; padding: 20px; text-align: center; font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #0284c7; border-radius: 12px; margin: 30px 0; font-family: monospace;'>
                    $otp
                </div>
                <div style='background: #fffbeb; border-radius: 8px; padding: 12px 16px; border-left: 4px solid #f59e0b; margin-bottom: 25px;'>
                    <p style='margin: 0; font-size: 13px; color: #92400e;'><strong>Notice:</strong> This authorization code will expire in precisely 15 minutes. Disregard this email if you did not make this request.</p>
                </div>
                <hr style='border: 0; border-top: 1px solid #f1f5f9; margin: 30px 0;'>
                <p style='font-size: 11px; color: #94a3b8; text-align: center; letter-spacing: 0.5px; text-transform: uppercase;'>Protected Dashboard Engine &bull; System Identity Protocol</p>
            </div>
        ";
        return self::sendRawSMTP($toEmail, $subject, $body);
    }

    public static function sendTemplateLink($toEmail, $templateName, $downloadUrl, $licenseKey) {
        $subject = "Your Purchased Template: " . $templateName;
        $body = "
            <div style='font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif; max-width: 520px; margin: auto; padding: 40px; border: 1px solid #e2e8f0; border-radius: 16px; background: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.05);'>
                <div style='text-align: center; margin-bottom: 24px;'>
                    <h2 style='color: #10b981; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;'>Triveni Brass</h2>
                    <span style='color: #64748b; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;'>Purchase Confirmation</span>
                </div>
                <h3 style='color: #0f172a; font-size: 18px; margin-top: 24px;'>Payment Verified Successfully!</h3>
                <p style='color: #475569; font-size: 15px; line-height: 1.6;'>Thank you for your purchase. We have successfully processed your payment for the template: <strong>$templateName</strong>.</p>
                
                <div style='background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 25px 0; text-align: center;'>
                    <p style='margin: 0 0 10px 0; font-size: 14px; color: #64748b; font-weight: 600;'>Your Deployment License Key (Single-Use):</p>
                    <span style='color: #059669; font-size: 22px; font-weight: 800; font-family: monospace; letter-spacing: 1px;'>$licenseKey</span>
                </div>

                <p style='color: #475569; font-size: 15px; line-height: 1.6;'>Your template ZIP file is available for secure one-time download via the private link below:</p>
                
                <div style='text-align: center; margin: 30px 0;'>
                    <a href='$downloadUrl' style='display: inline-block; background: #10b981; color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 50px; font-weight: 600; font-size: 15px; box-shadow: 0 10px 20px rgba(16, 185, 129, 0.25);'>
                        📥 Download Template ZIP
                    </a>
                </div>
                
                <div style='background: #fffbeb; border-radius: 8px; padding: 12px 16px; border-left: 4px solid #f59e0b; margin-bottom: 25px;'>
                    <p style='margin: 0; font-size: 13px; color: #92400e;'><strong>Notice:</strong> This is a secure, single-use link. For security, it will expire immediately after your download begins. The license key can only be activated once on one domain during deployment.</p>
                </div>

                <hr style='border: 0; border-top: 1px solid #f1f5f9; margin: 30px 0;'>
                <p style='font-size: 11px; color: #94a3b8; text-align: center; letter-spacing: 0.5px; text-transform: uppercase;'>Triveni Brass Admin &bull; Secure Payment Delivery</p>
            </div>
        ";
        return self::sendRawSMTP($toEmail, $subject, $body);
    }
}

// Alias class for structure requested by user
class MailHelper extends Mailer {}
