<?php
// Enable error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

require_once __DIR__ . '/../server/core/Mailer.php';
require_once __DIR__ . '/../server/core/PHPMailer/Exception.php';
require_once __DIR__ . '/../server/core/PHPMailer/PHPMailer.php';
require_once __DIR__ . '/../server/core/PHPMailer/SMTP.php';

echo "Starting SMTP connection diagnostics...\n\n";

$mail = new PHPMailer(true);

try {
    // Server settings
    $mail->isSMTP();
    $mail->SMTPDebug = SMTP::DEBUG_SERVER; // Print full debug log
    $mail->Debugoutput = function($str, $level) {
        echo "[SMTP DEBUG] $str\n";
    };
    
    // We get settings from Mailer.php class or manually define them
    $mail->Host       = 'smtp.gmail.com'; 
    $mail->SMTPAuth   = true;
    $mail->Username   = 'allygithub@gmail.com'; 
    $mail->Password   = 'sdte yxar rulk mbxu'; 
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port       = 587; 

    // Recipients
    $mail->setFrom('allygithub@gmail.com', 'Secure Dashboard');
    $mail->addAddress('allysoftsolutions@gmail.com');

    // Content
    $mail->isHTML(true);
    $mail->Subject = 'SMTP Diagnostic Test';
    $mail->Body    = 'If you are reading this, SMTP is working perfectly from your current environment.';

    echo "Attempting to connect & send mail...\n";
    $mail->send();
    echo "\nSUCCESS: SMTP Diagnostics succeeded. Mail sent!\n";
} catch (Exception $e) {
    echo "\nFAILURE: SMTP Diagnostics failed.\n";
    echo "Mailer Error: " . $mail->ErrorInfo . "\n";
    echo "Exception Message: " . $e->getMessage() . "\n";
}
