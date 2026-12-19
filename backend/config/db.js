import mysql from "mysql2/promise";
import dotenv from "dotenv";
import { readFileSync } from "fs";

dotenv.config();

const ca = readFileSync(
  new URL("../certs/ca.pem", import.meta.url)
);

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 22678),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  decimalNumbers: true,
  waitForConnections: true,
  connectionLimit: 10,

  ssl: {
    ca: ca,
    rejectUnauthorized: true,
  },
});

export default pool;