const mysql = require('mysql2/promise');

const db = mysql.createPool({
  host: 'srv788.hstgr.io',
  user: 'u785844222_test',              // your MySQL username
  password: 'Dbf2ae8b@', // your MySQL password
  database: 'u785844222_test',     // your database name
  waitForConnections: true,
  connectionLimit: 10
});

// Test the connection once when the server starts
db.getConnection()
  .then(conn => {
    console.log('MySQL connected successfully');
    conn.release();
  })
  .catch(err => {
    console.error('MySQL connection failed:', err.code, err.message);
  });

module.exports = db;