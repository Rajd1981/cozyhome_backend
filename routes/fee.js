const express = require('express');
const router = express.Router();
const db = require('../db');

// Automatically create the fees table if it doesn't exist
async function initTable() {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS fees (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        payment_mode VARCHAR(50) NOT NULL,
        status VARCHAR(20) DEFAULT 'paid',
        payment_date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
      )
    `);
    console.log('fees table is ready');
  } catch (err) {
    console.error('Error creating fees table:', err.code, err.message);
  }
}

initTable();

// 1. GET all fees (joined with student name): GET /api/fees
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT f.id, f.student_id, s.name AS student_name, f.amount, f.payment_mode, f.status, f.payment_date
      FROM fees f
      JOIN students s ON f.student_id = s.id
      ORDER BY f.id DESC
    `);
    res.json({ status: 'ok', data: rows });
  } catch (err) {
    console.error('GET /api/fees error:', err);
    res.status(500).json({
      status: 'error',
      message: err.message,
      code: err.code
    });
  }
});

// 2. GET fees for one student: GET /api/fees/student/1
router.get('/student/:studentId', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM fees WHERE student_id = ? ORDER BY payment_date DESC',
      [req.params.studentId]
    );
    res.json({ status: 'ok', data: rows });
  } catch (err) {
    console.error(`GET /api/fees/student/${req.params.studentId} error:`, err);
    res.status(500).json({
      status: 'error',
      message: err.message,
      code: err.code
    });
  }
});

// 3. ADD a fee payment: POST /api/fees
router.post('/', async (req, res) => {
  try {
    const { student_id, amount, payment_mode, status, payment_date } = req.body;

    if (!student_id || !amount || !payment_mode || !payment_date) {
      return res.status(400).json({
        status: 'error',
        message: 'student_id, amount, payment_mode, and payment_date are required'
      });
    }

    const [result] = await db.query(
      'INSERT INTO fees (student_id, amount, payment_mode, status, payment_date) VALUES (?, ?, ?, ?, ?)',
      [student_id, amount, payment_mode, status || 'paid', payment_date]
    );

    res.status(201).json({
      status: 'ok',
      message: 'Fee recorded!',
      id: result.insertId
    });
  } catch (err) {
    console.error('POST /api/fees error:', err);
    res.status(500).json({
      status: 'error',
      message: err.message,
      code: err.code
    });
  }
});

module.exports = router;