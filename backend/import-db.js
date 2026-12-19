import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

async function importDatabase() {
  let connection;

  try {
    console.log("Connecting to Aiven...");

    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      multipleStatements: true,
      ssl: {
        ca: fs.readFileSync(
          "C:/Users/PRINCE/Downloads/ca.pem"
        ),
        rejectUnauthorized: true,
      },
    });

    console.log("Connected successfully!");

    // Temporarily allow tables without primary keys
    await connection.query(
      "SET SESSION sql_require_primary_key = 0"
    );

    await connection.query(
      "SET FOREIGN_KEY_CHECKS = 0"
    );

    // Remove tables left by the previous failed import
    const [tables] = await connection.query(
      "SHOW TABLES"
    );

    for (const row of tables) {
      const tableName = Object.values(row)[0];

      await connection.query(
        `DROP TABLE IF EXISTS \`${tableName}\``
      );
    }

    const sql = fs.readFileSync(
      "C:/Users/PRINCE/Downloads/melon_paints.sql",
      "utf8"
    );

    console.log("Importing database...");

    await connection.query(sql);

    console.log("DATABASE IMPORTED SUCCESSFULLY!");

  } catch (error) {
    console.error("IMPORT FAILED:", error.message);

  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

importDatabase();