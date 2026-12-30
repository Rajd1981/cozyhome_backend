const LOGO_URL = 'https://crm.rdbacademyedu.in/logo.png';
const PORTAL_URL = 'https://rdbacademyedu.in';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, "'");
}

function buildRdbEmail({
  title = 'Notification',
  greeting = 'Hello,',
  body = '',
  buttonText,
  buttonUrl,
  footerNote
}) {
  const safeTitle = escapeHtml(title);
  const safeGreeting = escapeHtml(greeting);
  const safeBody = escapeHtml(body).replace(/\n/g, '<br>');
  const safeFooter = escapeHtml(
    footerNote || 'This is an automated email from RDB Academy. Please do not share sensitive credentials.'
  );
  const year = new Date().getFullYear();

  const actionButton = buttonText && buttonUrl
    ? `
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin: 28px 0 24px;">
        <tr>
          <td align="center" style="border-radius: 8px; background: linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%); box-shadow: 0 4px 14px rgba(29, 78, 216, 0.35);">
            <a href="${escapeHtml(buttonUrl)}" target="_blank" class="rdb-btn"
               style="display: inline-block; padding: 13px 28px; font-family: Arial, sans-serif; font-size: 15px; font-weight: bold; color: #ffffff; text-decoration: none; border-radius: 8px; letter-spacing: 0.2px;">
              ${escapeHtml(buttonText)} →
            </a>
          </td>
        </tr>
      </table>
    `
    : '';

  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
    <style>
      @keyframes rdbFadeSlide {
        0% { opacity: 0; transform: translateY(14px); }
        100% { opacity: 1; transform: translateY(0); }
      }
      @keyframes rdbShimmer {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
      }
      @keyframes rdbFloat {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-3px); }
      }
      .rdb-card {
        animation: rdbFadeSlide 0.7s ease-out both;
      }
      .rdb-shimmer {
        background: linear-gradient(90deg, #1d4ed8, #38bdf8, #6366f1, #1d4ed8);
        background-size: 300% 100%;
        animation: rdbShimmer 4s ease infinite;
      }
      .rdb-logo {
        animation: rdbFloat 3.5s ease-in-out infinite;
      }
      .rdb-btn:hover {
        opacity: 0.92;
      }
      @media only screen and (max-width: 620px) {
        .rdb-pad {
          padding: 24px 20px !important;
        }
        .rdb-header-pad {
          padding: 22px 20px !important;
        }
      }
    </style>
  </head>
  <body style="margin: 0; padding: 0; background-color: #eef2f7; font-family: Arial, Helvetica, sans-serif; -webkit-font-smoothing: antialiased;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background: linear-gradient(180deg, #e2e8f0 0%, #f1f5f9 100%); padding: 36px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" class="rdb-card" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 14px; overflow: hidden; box-shadow: 0 12px 32px rgba(15, 23, 42, 0.12); border: 1px solid #e2e8f0;">
            
            <!-- Header with Logo -->
            <tr>
              <td bgcolor="#0f172a" class="rdb-header-pad" style="padding: 26px 32px; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td width="56" valign="middle" style="padding-right: 14px;">
                      <img src="${LOGO_URL}"
                           alt="RDB Academy Logo"
                           width="48"
                           height="48"
                           class="rdb-logo"
                           style="display: block; width: 48px; height: 48px; border-radius: 10px; object-fit: contain; background-color: #ffffff; padding: 4px;" />
                    </td>
                    <td valign="middle">
                      <h1 style="margin: 0; font-size: 22px; font-weight: bold; color: #ffffff; letter-spacing: 0.3px;">RDB Academy</h1>
                      <p style="margin: 4px 0 0; font-size: 12px; color: #94a3b8; letter-spacing: 0.4px;">RDB Educational Group • Official Communication</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Animated Gradient Accent Bar -->
            <tr>
              <td height="5" bgcolor="#1d4ed8" class="rdb-shimmer" style="font-size: 0; line-height: 0;"> </td>
            </tr>

            <!-- Main Content -->
            <tr>
              <td class="rdb-pad" style="padding: 34px 32px 28px; color: #1f2937; font-size: 15px; line-height: 1.7;">
                <h2 style="margin: 0 0 14px; font-size: 22px; font-weight: bold; color: #0f172a; letter-spacing: -0.2px;">
                  ${safeTitle}
                </h2>
                <p style="margin: 0 0 14px; font-weight: 600; color: #1e293b;">${safeGreeting}</p>
                
                <div style="margin: 0 0 8px; padding: 18px 20px; background-color: #f8fafc; border-left: 4px solid #2563eb; border-radius: 0 8px 8px 0; color: #334155;">
                  ${safeBody}
                </div>

                ${actionButton}

                <p style="margin: 24px 0 0; color: #475569; font-size: 14px; line-height: 1.6;">
                  Warm regards,<br />
                  <strong style="color: #0f172a; font-size: 15px;">RDB Academy</strong><br />
                  <span style="font-size: 12px; color: #64748b;">RDB Educational Group</span>
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td bgcolor="#f8fafc" style="padding: 20px 32px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; text-align: center; line-height: 1.6;">
                <p style="margin: 0 0 6px;">${safeFooter}</p>
                <p style="margin: 0;">
                  <a href="${PORTAL_URL}" target="_blank" style="color: #1d4ed8; font-weight: bold; text-decoration: none;">rdbacademyedu.in</a>
                   • 
                  © ${year} RDB Academy
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
}

// Optional helper for OTP verification emails
function buildOtpEmail({ name = 'Student', otp, expiresMinutes = 10 }) {
  return buildRdbEmail({
    title: 'Verification Code',
    greeting: `Dear ${name},`,
    body: `Your one-time verification code (OTP) is:\n\n${otp}\n\nThis code is valid for ${expiresMinutes} minutes. Do not share it with anyone.`,
    footerNote: 'If you did not request this code, you can safely ignore this email.'
  });
}

// Optional helper for fee receipt emails
function buildFeeReceiptEmail({ name = 'Student', course = '', amount, receiptId, paidAt }) {
  return buildRdbEmail({
    title: 'Fee Payment Receipt',
    greeting: `Dear ${name},`,
    body: `Thank you for your payment. Here are your receipt details:\n\nReceipt ID: ${receiptId}\nStudent Name: ${name}\nCourse: ${course}\nAmount Paid: ₹${amount}\nDate: ${paidAt || new Date().toLocaleDateString('en-IN')}`,
    buttonText: 'Open Portal',
    buttonUrl: PORTAL_URL
  });
}

module.exports = {
  buildRdbEmail,
  buildOtpEmail,
  buildFeeReceiptEmail
};