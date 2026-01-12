const path = require("path");
const mysql = require("mysql2/promise");
require("./env");

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  port: process.env.MYSQL_PORT,
  waitForConnections: true,
  connectionLimit: 20,
  queueLimit: 0,
  connectTimeout: 20000, 
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

const dbConnect = async () => {
  try {
    const connection = await pool.getConnection();
    console.log("MySQL connected");
    connection.destroy();
  } catch (err) {
    console.error("MySQL connection failed:", err.message);
  }
};

module.exports = { pool, dbConnect };
