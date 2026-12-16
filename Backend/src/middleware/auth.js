const jwt = require("jsonwebtoken");
const db = require("../config/database");
const env = require("../config/env");
const { sendError } = require("../utils/response");

const authenticate = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return sendError(res, 401, "Authentication required");
  }
  try {
    const payload = jwt.verify(header.slice(7), env.jwtSecret);
    const [rows] = await db.query(
      "SELECT id, full_name, email, role, active FROM users WHERE id = ?",
      [payload.sub]
    );
    if (!rows.length || !rows[0].active) {
      return sendError(res, 401, "Invalid or inactive account");
    }
    req.user = rows[0];
    return next();
  } catch (error) {
    return sendError(res, 401, "Invalid or expired token");
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return sendError(res, 403, "You do not have permission to perform this operation");
  }
  return next();
};

const hasFacilityAccess = async (userId, facilityId) => {
  const [rows] = await db.query(
    "SELECT 1 FROM user_facility_access WHERE user_id = ? AND facility_id = ?",
    [userId, facilityId]
  );
  return rows.length > 0;
};

const requireFacilityAccess = async (req, res, next) => {
  const facilityId =
    req.params.facilityId ||
    req.body.facilityId ||
    req.query.facilityId ||
    req.body.facility_id;
  if (!facilityId) return sendError(res, 400, "facilityId is required");
  if (!(await hasFacilityAccess(req.user.id, facilityId))) {
    return sendError(res, 403, "No access to this parking facility");
  }
  return next();
};

module.exports = { authenticate, authorize, hasFacilityAccess, requireFacilityAccess };
