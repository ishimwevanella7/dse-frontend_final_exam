require("dotenv").config();
const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");
const env = require("../config/env");

async function migrate() {
  const connection = await mysql.createConnection({
    host: env.dbHost,
    port: env.dbPort,
    user: env.dbUser,
    password: env.dbPassword,
    multipleStatements: true
  });
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${env.dbName}\`
     CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await connection.query(`USE \`${env.dbName}\``);
  const sql = fs.readFileSync(path.join(__dirname, "../../database/schema.sql"), "utf8");
  await connection.query(sql);
  await connection.end();
  console.log("Database migrated successfully.");
}

migrate().catch((error) => {
  console.error(error);
  process.exit(1);
});
