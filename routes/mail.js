const express = require('express');
const router = express.Router();
const db = require('../db');
const { sendMail } = require('../mailer');
const { buildRdbEmail } = require('../emailTemplates');

// 1. POST /api/mail/send (Custom designer email)
router.post('/send', async (req, res) => {
  try {
    const { to, subject, title, greeting, message, buttonText, buttonUrl, footerNote, html } = req.body;

    if (!to || !subject || (!message && !html)) {
      return res.status(400).json({
        status: 'error',
        message: 'to, subject, and message (or html) are required'
      });
    }

    const finalHtml = html || buildRdbEmail({
      title: title || subject,
      greeting,
      body: message,
      buttonText,
      buttonUrl,
      footerNote
    });

    const info = await sendMail({
      to,
      subject,
      text: message || '',
      html: finalHtml
    });

    res.json({
      status: 'ok',
      message: 'Designer email sent!',
      messageId: info.messageId
    });
  } catch (err) {
    console.error('POST /api/mail/send error:', err);
    res.status(500).json({
      status: 'error',
      message: err.message
    });
  }
});

// 2. POST /api/mail/send-student (Fetch student from DB & send designer email)
router.post('/send-student', async (req, res) => {
  try {
    const { student_id, to, subject } = req.body;

    if (!student_id || !to) {
      return res.status(400).json({
        status: 'error',
        message: 'student_id and to are required'
      });
    }

    const [rows] = await db.query(
      'SELECT id, name, course FROM students WHERE id = ?',
      [student_id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Student not found'
      });
    }

    const student = rows[0];

    const finalHtml = buildRdbEmail({
      title: subject || 'Student Profile Summary',
      greeting: `Dear ${student.name},`,
      body: `Here are your current details on file:\n\nStudent ID: ${student.id}\nName: ${student.name}\nCourse: ${student.course}`,
      buttonText: 'Open Portal',
      buttonUrl: 'https://rdbacademyedu.in'
    });

    const info = await sendMail({
      to,
      subject: subject || `Details for ${student.name}`,
      text: `Name: ${student.name}, Course: ${student.course}`,
      html: finalHtml
    });

    res.json({
      status: 'ok',
      message: 'Student email sent!',
      messageId: info.messageId
    });
  } catch (err) {
    console.error('POST /api/mail/send-student error:', err);
    res.status(500).json({
      status: 'error',
      message: err.message
    });
  }
});

module.exports = router;