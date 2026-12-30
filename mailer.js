const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 465,
  secure: process.env.SMTP_SECURE === 'true', // true for 465 (SSL), false for 587 (TLS)
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Verify SMTP credentials when the server starts
transporter.verify()
  .then(() => console.log('SMTP mailer is ready'))
  .catch(err => console.error('SMTP connection failed:', err.message));

async function sendMail({ to, subject, text, html }) {
  const fromName = process.env.MAIL_FROM_NAME || 'No-Reply';
  return transporter.sendMail({
    from: `"${fromName}" <${process.env.SMTP_USER}>`,
    to,
    subject,
    text,
    html
  });
}

module.exports = { sendMail };