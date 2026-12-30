const express = require('express');
const router = express.Router();
const db = require('../db');
const { upload, uploadToHostinger } = require('../middleware/upload');

// Automatically create the table and add email/image columns if they don't exist
async function initTable() {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) DEFAULT NULL,
        course VARCHAR(100) NOT NULL,
        image VARCHAR(255) DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Safely add email column if the table already existed without it
    const [emailCols] = await db.query(`SHOW COLUMNS FROM students LIKE 'email'`);
    if (emailCols.length === 0) {
      await db.query(
        `ALTER TABLE students ADD COLUMN email VARCHAR(150) DEFAULT NULL AFTER name`
      );
      console.log('Added email column to students table');
    }

    // Safely add image column if the table already existed without it
    const [imageCols] = await db.query(`SHOW COLUMNS FROM students LIKE 'image'`);
    if (imageCols.length === 0) {
      await db.query(
        `ALTER TABLE students ADD COLUMN image VARCHAR(255) DEFAULT NULL AFTER course`
      );
      console.log('Added image column to students table');
    }

    console.log('students table is ready');
  } catch (err) {
    console.error('Error initializing students table:', err.code, err.message);
  }
}

initTable();

// 1. GET all students: GET /api/students
// Optional query params: ?course=BSc%20Biotech&search=Rahul&limit=50&offset=0
router.get('/', async (req, res) => {
  try {
    const course = req.query.course ? req.query.course.trim() : '';
    const search = req.query.search ? req.query.search.trim() : '';
    const limit = parseInt(req.query.limit, 10);
    const offset = parseInt(req.query.offset, 10);

    let sql = 'SELECT id, name, email, course, image, created_at FROM students';
    const conditions = [];
    const params = [];

    if (course) {
      conditions.push('course = ?');
      params.push(course);
    }

    if (search) {
      conditions.push('(name LIKE ? OR email LIKE ? OR course LIKE ?)');
      const likeTerm = `%${search}%`;
      params.push(likeTerm, likeTerm, likeTerm);
    }

    if (conditions.length > 0) {
      sql += ` WHERE ${conditions.join(' AND ')}`;
    }

    sql += ' ORDER BY id DESC';

    if (!Number.isNaN(limit) && limit > 0) {
      sql += ' LIMIT ?';
      params.push(limit);

      if (!Number.isNaN(offset) && offset >= 0) {
        sql += ' OFFSET ?';
        params.push(offset);
      }
    }

    const [rows] = await db.query(sql, params);
    res.json({ status: 'ok', count: rows.length, data: rows });
  } catch (err) {
    console.error('GET /api/students error:', err);
    res.status(500).json({
      status: 'error',
      message: err.message,
      code: err.code
    });
  }
});

// 2. GET one student: GET /api/students/:id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, email, course, image, created_at FROM students WHERE id = ?',
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Student not found' });
    }
    res.json({ status: 'ok', data: rows[0] });
  } catch (err) {
    console.error(`GET /api/students/${req.params.id} error:`, err);
    res.status(500).json({
      status: 'error',
      message: err.message,
      code: err.code
    });
  }
});

// 3. ADD a student: POST /api/students (uploads image to Hostinger under students/)
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { name, email, course } = req.body;

    if (!name || !course) {
      return res.status(400).json({
        status: 'error',
        message: 'Name and course are required'
      });
    }

    const cleanEmail = email && email.trim() ? email.trim() : null;
    const imagePath = req.file ? await uploadToHostinger(req.file, 'students') : null;

    const [result] = await db.query(
      'INSERT INTO students (name, email, course, image) VALUES (?, ?, ?, ?)',
      [name.trim(), cleanEmail, course.trim(), imagePath]
    );

    res.status(201).json({
      status: 'ok',
      message: 'Student added!',
      id: result.insertId,
      image: imagePath
    });
  } catch (err) {
    console.error('POST /api/students error:', err);
    res.status(500).json({
      status: 'error',
      message: err.message,
      code: err.code
    });
  }
});

// 4. UPDATE a student: PUT /api/students/:id (uploads new image to Hostinger if provided)
router.put('/:id', upload.single('image'), async (req, res) => {
  try {
    const { name, email, course } = req.body;

    if (!name || !course) {
      return res.status(400).json({
        status: 'error',
        message: 'Name and course are required'
      });
    }

    const cleanEmail = email && email.trim() ? email.trim() : null;

    let sql = 'UPDATE students SET name = ?, email = ?, course = ?';
    const params = [name.trim(), cleanEmail, course.trim()];
    let uploadedPath;

    if (req.file) {
      uploadedPath = await uploadToHostinger(req.file, 'students');
      sql += ', image = ?';
      params.push(uploadedPath);
    }

    sql += ' WHERE id = ?';
    params.push(req.params.id);

    const [result] = await db.query(sql, params);

    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Student not found' });
    }

    res.json({
      status: 'ok',
      message: 'Student updated!',
      image: uploadedPath
    });
  } catch (err) {
    console.error(`PUT /api/students/${req.params.id} error:`, err);
    res.status(500).json({
      status: 'error',
      message: err.message,
      code: err.code
    });
  }
});

// 5. DELETE a student: DELETE /api/students/:id
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM students WHERE id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Student not found' });
    }

    res.json({ status: 'ok', message: 'Student deleted!' });
  } catch (err) {
    console.error(`DELETE /api/students/${req.params.id} error:`, err);
    res.status(500).json({
      status: 'error',
      message: err.message,
      code: err.code
    });
  }
});

module.exports = router;