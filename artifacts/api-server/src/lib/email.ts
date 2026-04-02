import nodemailer from "nodemailer";

function getTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = parseInt(process.env.SMTP_PORT ?? "587");

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

function getAppUrl(): string {
  if (process.env.APP_URL) return process.env.APP_URL;
  const domain = process.env.REPLIT_DEV_DOMAIN;
  if (domain) return `https://${domain}`;
  return "http://localhost:3000";
}

export async function sendVerificationEmail(email: string, name: string, token: string): Promise<void> {
  const appUrl = getAppUrl();
  const verifyUrl = `${appUrl}/verify-email?token=${encodeURIComponent(token)}`;

  const transporter = getTransporter();

  if (!transporter) {
    console.log("\n========================================");
    console.log("EMAIL VERIFICATION LINK (no SMTP configured):");
    console.log(`To: ${email}`);
    console.log(`Verify URL: ${verifyUrl}`);
    console.log("========================================\n");
    return;
  }

  const from = process.env.SMTP_FROM ?? process.env.SMTP_USER;

  await transporter.sendMail({
    from: `"OGVNIC" <${from}>`,
    to: email,
    subject: "Verify your OGVNIC account",
    html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f9fafb; margin: 0; padding: 0;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background: #f9fafb; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="520" cellpadding="0" cellspacing="0" style="background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.08);">
          <tr>
            <td style="background: #6C63FF; padding: 32px 40px; text-align: center;">
              <span style="font-size: 28px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px;">OGVNIC</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 40px;">
              <h2 style="color: #111827; font-size: 22px; margin: 0 0 12px;">Hi ${name},</h2>
              <p style="color: #6b7280; font-size: 15px; line-height: 1.6; margin: 0 0 24px;">
                Thanks for signing up! Please verify your email address to activate your OGVNIC account.
              </p>
              <div style="text-align: center; margin: 32px 0;">
                <a href="${verifyUrl}" 
                   style="background: #6C63FF; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-size: 15px; font-weight: 700; display: inline-block;">
                  Verify Email Address
                </a>
              </div>
              <p style="color: #9ca3af; font-size: 13px; line-height: 1.5; margin: 24px 0 0;">
                This link expires in 24 hours. If you didn't create an account, you can safely ignore this email.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding: 20px 40px; background: #f9fafb; border-top: 1px solid #f3f4f6; text-align: center;">
              <p style="color: #d1d5db; font-size: 12px; margin: 0;">© 2025 OGVNIC. All rights reserved.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
    text: `Hi ${name},\n\nVerify your OGVNIC account:\n${verifyUrl}\n\nThis link expires in 24 hours.`,
  });
}
