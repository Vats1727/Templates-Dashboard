<?php
// Enable full error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

require_once __DIR__ . '/../helpers/Mailer.php';
require_once __DIR__ . '/../helpers/PHPMailer/Exception.php';
require_once __DIR__ . '/../helpers/PHPMailer/PHPMailer.php';
require_once __DIR__ . '/../helpers/PHPMailer/SMTP.php';


?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>SMTP Mailer Diagnostics</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: #0f172a;
            color: #e2e8f0;
            padding: 40px 20px;
            margin: 0;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            background: #1e293b;
            border-radius: 12px;
            padding: 30px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            border: 1px solid #334155;
        }
        h1 {
            color: #38bdf8;
            margin-top: 0;
            font-size: 24px;
            border-bottom: 1px solid #334155;
            padding-bottom: 15px;
        }
        .info {
            background: #0f172a;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
            font-family: monospace;
            border-left: 4px solid #38bdf8;
        }
        .log-container {
            background: #090d16;
            padding: 20px;
            border-radius: 8px;
            font-family: 'Courier New', Courier, monospace;
            font-size: 14px;
            line-height: 1.5;
            overflow-x: auto;
            white-space: pre-wrap;
            border: 1px solid #1e293b;
        }
        .status-badge {
            display: inline-block;
            padding: 6px 12px;
            border-radius: 20px;
            font-weight: bold;
            font-size: 14px;
            margin-bottom: 20px;
        }
        .status-success {
            background: #10b981;
            color: #ffffff;
        }
        .status-failed {
            background: #ef4444;
            color: #ffffff;
        }
    </style>
</head>
<body>
<div class="container">
    <h1>📧 SMTP Mailer Live Diagnostics</h1>
    <?php
    // Load env variables if they exist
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

    $host = getenv('SMTP_HOST') ?: 'smtp.gmail.com';
    $port = getenv('SMTP_PORT') ? intval(getenv('SMTP_PORT')) : 587;
    $smtpUser = getenv('SMTP_USER');
    $user = ($smtpUser !== false) ? trim($smtpUser) : 'test.allysoftsolutions@gmail.com';
    $pass = getenv('SMTP_PASS') !== false ? trim(getenv('SMTP_PASS')) : 'bveb wzci hqev erwt';
    $fromEmail = !empty($user) ? $user : 'test.allysoftsolutions@gmail.com';
    
    $secure = getenv('SMTP_SECURE');
    if ($secure !== false) {
        $secure = strtolower(trim($secure));
        if ($secure === 'ssl' || $secure === 'smtps') {
            $smtpSecure = PHPMailer::ENCRYPTION_SMTPS;
        } elseif ($secure === 'tls' || $secure === 'starttls') {
            $smtpSecure = PHPMailer::ENCRYPTION_STARTTLS;
        } else {
            $smtpSecure = '';
        }
    } else {
        $smtpSecure = ($port === 465) ? PHPMailer::ENCRYPTION_SMTPS : PHPMailer::ENCRYPTION_STARTTLS;
    }
    ?>

    <div class="info">
        <strong>Host:</strong> <?= htmlspecialchars($host) ?> <br>
        <strong>Port:</strong> <?= htmlspecialchars($port) ?> (<?= htmlspecialchars($secure ?: 'automatic') ?>)<br>
        <strong>Sender Account:</strong> <?= htmlspecialchars($user) ?><br>
        <strong>Target Receiver:</strong> <?= htmlspecialchars($user) ?> (Self-Test)
    </div>

    <?php
    $success = Mailer::sendOTP($fromEmail, '123456');
    $debugLog = Mailer::$smtpDebugLog;

    if ($success) {
        echo '<div class="status-badge status-success">✅ DIAGNOSTICS SUCCESSFUL: EMAIL SENT!</div>';
    } else {
        echo '<div class="status-badge status-failed">❌ DIAGNOSTICS FAILED</div>';
        $debugLog .= "\n\nMailer Error Details: " . htmlspecialchars(Mailer::$lastError) . "\n";
    }
    ?>

    <h3>SMTP Protocol Log:</h3>
    <div class="log-container"><?= empty($debugLog) ? 'No logs generated.' : $debugLog ?></div>
</div>
</body>
</html>
