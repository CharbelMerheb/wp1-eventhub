const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "password",
  database: process.env.DB_NAME || "eventhub",
  port: process.env.DB_PORT || 3306,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,

  ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : undefined
});

(async () => {
  try {
    const conn = await pool.getConnection();
    console.log("MySQL connected successfully!");
    conn.release();
  } catch (err) {
    console.error("MySQL connection failed:", err.message);
  }
})();

module.exports = pool;