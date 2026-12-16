const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/database");
const env = require("../config/env");
const audit = require("../utils/audit");
const { sendSuccess, sendError } = require("../utils/response");

exports.register = async (req, res, next) => {
  try {
    const { fullName, email, phone, password } = req.body;
    const [existing] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length) return sendError(res, 409, "Email is already registered");

    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await db.query(
      `INSERT INTO users (id, full_name, email, phone, password_hash, role)
       VALUES (UUID(), ?, ?, ?, ?, ?)`,
      [fullName, email, phone || null, passwordHash, "ATTENDANT"]
    );
    const [created] = await db.query(
      "SELECT id, full_name, email, phone, role FROM users WHERE email = ?",
      [email]
    );
    await audit({
      userId: created[0].id,
      action: "USER_REGISTERED",
      entityType: "USER",
      entityId: created[0].id,
      details: { email },
      ip: req.ip
    });
    return sendSuccess(res, created[0], "User registered", 201);
  } catch (error) {
    return next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const identifier = req.body.email.trim();
    const normalizedIdentifier = identifier.replace(/\s/g, "");
    const isEmail = identifier.includes("@");
    const sql = isEmail
      ? "SELECT id, full_name, email, phone, password_hash, role, active FROM users WHERE email = ?"
      : "SELECT id, full_name, email, phone, password_hash, role, active FROM users WHERE REPLACE(phone, ' ', '') = ?";
    const lookupValue = isEmail ? identifier.toLowerCase() : normalizedIdentifier;
    const [rows] = await db.query(
      sql,
      [lookupValue]
    );
    if (!rows.length || !rows[0].active) {
      return sendError(res, 401, "Invalid email or password");
    }
    const valid = await bcrypt.compare(req.body.password, rows[0].password_hash);
    if (!valid) return sendError(res, 401, "Invalid email or password");

    const token = jwt.sign({ sub: rows[0].id, role: rows[0].role }, env.jwtSecret, {
      expiresIn: env.jwtExpiresIn
    });
    await audit({
      userId: rows[0].id,
      action: "LOGIN",
      entityType: "USER",
      entityId: rows[0].id,
      ip: req.ip
    });
    const user = {
      id: rows[0].id,
      name: rows[0].full_name,
      fullName: rows[0].full_name,
      email: rows[0].email,
      phone: rows[0].phone,
      role: {
        PARKING_OWNER: "Owner",
        MANAGER: "Manager",
        ATTENDANT: "Attendant",
        CASHIER: "Cashier"
      }[rows[0].role]
    };
    return sendSuccess(res, { token, user }, "Login successful");
  } catch (error) {
    return next(error);
  }
};
