const mysql = require('mysql2');
require('dotenv').config();

// Connection Pool bana rahe hain
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Promise use karenge taaki async/await use kar sakein
const promisePool = pool.promise();

console.log("Database Configured...");

module.exports = promisePool;