<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require_once __DIR__ . '/PHPMailer/Exception.php';
require_once __DIR__ . '/PHPMailer/PHPMailer.php';
require_once __DIR__ . '/PHPMailer/SMTP.php';

class Mailer {
    
    // 📧 IMPORTANT: USER MUST CONFIGURE THESE SETTINGS!
    private static $SMTP_HOST = 'smtp.gmail.com'; 
    private static $SMTP_PORT = 587; 
    private static $SMTP_USER = 'allygithub@gmail.com'; 
    private static $SMTP_PASS = 'sdte yxar rulk mbxu'; 
    private static $SMTP_SECURE = PHPMailer::ENCRYPTION_STARTTLS; // ENCRYPTION_SMTPS for 465

    public static function sendOTP($toEmail, $otp) {
        $mail = new PHPMailer(true);

        try {
            // Server settings
            $mail->isSMTP();
            $mail->Host       = self::$SMTP_HOST;
            $mail->SMTPAuth   = true;
            $mail->Username   = self::$SMTP_USER;
            $mail->Password   = self::$SMTP_PASS;
            $mail->SMTPSecure = self::$SMTP_SECURE;
            $mail->Port       = self::$SMTP_PORT;

            // Recipients
            $mail->setFrom(self::$SMTP_USER, 'Secure Dashboard');
            $mail->addAddress($toEmail);

            // Content
            $mail->isHTML(true);
            $mail->Subject = 'Account Access: Verification Code Required';

            // 🖼️ Embed Corporate Favicon Logo dynamically for inline CSS
            $logoRaw = __DIR__ . DIRECTORY_SEPARATOR . 'Favicon_Logo.png';
            $logoPath = realpath($logoRaw);
            
            if ($logoPath && file_exists($logoPath)) {
                 // Explicit parameters: path, CID, filename, encoding, type
                 $mail->addEmbeddedImage($logoPath, 'logo_main', 'logo.png', 'base64', 'image/png');
            }

            // Premium Aesthetic Template
            $htmlContent = "
            <html>
            <body style='font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1e293b; background-color: #f8fafc; padding: 40px 20px;'>
                <div style='max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 40px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.04), 0 8px 10px -6px rgba(0, 0, 0, 0.04); border: 1px solid #e2e8f0;'>
                    
                    <div style='text-align: center; margin-bottom: 30px;'>
                        <img src='cid:logo_main' alt='Secure Core' style='height: 45px; width: auto;' />
                    </div>

                    <h2 style='color: #0f172a; margin-top: 0; text-align: center; font-size: 22px; font-weight: 700; letter-spacing: -0.5px;'>🔒 Security Authorization</h2>
                    
                    <p style='font-size: 16px; margin-top: 24px;'>Hello Admin,</p>
                    <p style='color: #475569; font-size: 15px;'>We received a prompt for dynamic credential recovery on your Secure Dashboard account. Please enter the specialized identification code detailed below to finalize validation:</p>
                    
                    <div style='text-align: center; margin: 35px 0;'>
                        <div style='display: inline-block; background: #f1f5f9; border-radius: 12px; padding: 20px 40px; border: 1px dashed #cbd5e1;'>
                            <span style='color: #2563eb; font-size: 36px; font-weight: 800; letter-spacing: 8px; font-family: Courier New, monospace;'>
                                {$otp}
                            </span>
                        </div>
                    </div>

                    <div style='background: #fffbeb; border-radius: 8px; padding: 12px 16px; border-left: 4px solid #f59e0b; margin-bottom: 25px;'>
                        <p style='margin: 0; font-size: 13px; color: #92400e;'><strong>Notice:</strong> This verification sequence self-expires in precisely 15 minutes. Disregard this protocol if unauthorized.</p>
                    </div>

                    <hr style='border: 0; border-top: 1px solid #f1f5f9; margin: 30px 0;'>
                    <p style='font-size: 12px; color: #94a3b8; text-align: center; letter-spacing: 0.5px; text-transform: uppercase;'>Protected Dashboard Engine &bull; System Identity Protocol</p>
                </div>
            </body>
            </html>";

            $mail->Body = $htmlContent;
            $mail->AltBody = "Your password reset OTP is: " . $otp;

            $mail->send();
            return true;
        } catch (Exception $e) {
            error_log("Mailer Error: {$mail->ErrorInfo}");
            return false;
        }
    }

    public static function sendTemplateLink($toEmail, $templateName, $downloadUrl) {
        $mail = new PHPMailer(true);

        try {
            // Server settings
            $mail->isSMTP();
            $mail->Host       = self::$SMTP_HOST;
            $mail->SMTPAuth   = true;
            $mail->Username   = self::$SMTP_USER;
            $mail->Password   = self::$SMTP_PASS;
            $mail->SMTPSecure = self::$SMTP_SECURE;
            $mail->Port       = self::$SMTP_PORT;

            // Recipients
            $mail->setFrom(self::$SMTP_USER, 'Secure Dashboard');
            $mail->addAddress($toEmail);

            // Content
            $mail->isHTML(true);
            $mail->Subject = 'Your Purchased Template: ' . $templateName;

            // 🖼️ Embed Corporate Favicon Logo dynamically for inline CSS
            $logoRaw = __DIR__ . DIRECTORY_SEPARATOR . 'Favicon_Logo.png';
            $logoPath = realpath($logoRaw);
            
            if ($logoPath && file_exists($logoPath)) {
                 $mail->addEmbeddedImage($logoPath, 'logo_main', 'logo.png', 'base64', 'image/png');
            }

            // Premium Aesthetic Template
            $htmlContent = "
            <html>
            <body style='font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1e293b; background-color: #f8fafc; padding: 40px 20px;'>
                <div style='max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 40px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.04), 0 8px 10px -6px rgba(0, 0, 0, 0.04); border: 1px solid #e2e8f0;'>
                    
                    <div style='text-align: center; margin-bottom: 30px;'>
                        <img src='cid:logo_main' alt='Secure Core' style='height: 45px; width: auto;' />
                    </div>

                    <h2 style='color: #0f172a; margin-top: 0; text-align: center; font-size: 22px; font-weight: 700; letter-spacing: -0.5px;'>Purchase Successful!</h2>
                    
                    <p style='font-size: 16px; margin-top: 24px;'>Hello,</p>
                    <p style='color: #475569; font-size: 15px;'>Thank you for your purchase. We have successfully processed your payment for the template <strong>{$templateName}</strong>.</p>
                    
                    <p style='color: #475569; font-size: 15px;'>To bypass secure mail provider security blocks on code archives, your template ZIP file is available for secure one-time download via the private link below:</p>
                    
                    <div style='text-align: center; margin: 35px 0;'>
                        <a href='{$downloadUrl}' style='display: inline-block; background: #06b6d4; color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 50px; font-weight: 600; font-size: 15px; box-shadow: 0 10px 20px rgba(6, 182, 212, 0.25); transition: all 0.3s ease;'>
                            📥 Download Template ZIP
                        </a>
                    </div>
                    
                    <div style='background: #fffbeb; border-radius: 8px; padding: 12px 16px; border-left: 4px solid #f59e0b; margin-bottom: 25px;'>
                        <p style='margin: 0; font-size: 13px; color: #92400e;'><strong>Notice:</strong> This is a secure, single-use link. For security, it will expire immediately after your download begins.</p>
                    </div>

                    <hr style='border: 0; border-top: 1px solid #f1f5f9; margin: 30px 0;'>
                    <p style='font-size: 12px; color: #94a3b8; text-align: center; letter-spacing: 0.5px; text-transform: uppercase;'>Protected Dashboard Engine &bull; Secure Payment Delivery</p>
                </div>
            </body>
            </html>";

            $mail->Body = $htmlContent;
            $mail->AltBody = "Thank you for purchasing " . $templateName . ". Download your template ZIP securely here: " . $downloadUrl;

            $mail->send();
            return true;
        } catch (Exception $e) {
            error_log("Mailer Error: {$mail->ErrorInfo}");
            return false;
        }
    }
}
