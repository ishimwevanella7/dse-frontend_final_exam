const db = require("../config/database");
const { hasFacilityAccess } = require("../middleware/auth");
const { sendSuccess, sendError } = require("../utils/response");

const assignedFacilities = `SELECT facility_id
                            FROM user_facility_access
                            WHERE user_id = ?`;

exports.summary = async (req, res, next) => {
  try {
    const [[slots], [active], [today], [revenue], [payments]] = await Promise.all([
      db.query(
        `SELECT COUNT(*) AS totalSlots,
                COALESCE(SUM(status = 'AVAILABLE'), 0) AS availableSlots,
                COALESCE(SUM(status = 'OCCUPIED'), 0) AS occupiedSlots
         FROM parking_slots
         WHERE facility_id IN (${assignedFacilities})`,
        [req.user.id]
      ),
      db.query(
        `SELECT COUNT(*) AS count FROM parking_sessions
         WHERE status = 'ACTIVE' AND facility_id IN (${assignedFacilities})`,
        [req.user.id]
      ),
      db.query(
        `SELECT COUNT(*) AS count FROM parking_sessions
         WHERE DATE(entry_time) = CURDATE() AND facility_id IN (${assignedFacilities})`,
        [req.user.id]
      ),
      db.query(
        `SELECT COALESCE(SUM(p.amount), 0) AS total
         FROM payments p
         JOIN parking_sessions ps ON ps.id = p.session_id
         WHERE p.status = 'SUCCESS'
           AND ps.facility_id IN (${assignedFacilities})`,
        [req.user.id]
      ),
      db.query(
        `SELECT p.status, COUNT(*) AS count, COALESCE(SUM(p.amount), 0) AS amount
         FROM payments p
         JOIN parking_sessions ps ON ps.id = p.session_id
         WHERE ps.facility_id IN (${assignedFacilities})
         GROUP BY p.status`,
        [req.user.id]
      )
    ]);
    return sendSuccess(res, {
      ...slots[0],
      activeParkingSessions: active[0].count,
      vehiclesRegisteredToday: today[0].count,
      revenue: revenue[0].total,
      paymentSummaries: payments
    });
  } catch (error) {
    return next(error);
  }
};

exports.report = async (req, res, next) => {
  try {
    const sessionValues = [req.user.id];
    const paymentValues = [req.user.id];
    let sessionFilter = `WHERE ps.facility_id IN (${assignedFacilities})`;
    let paymentFilter = `WHERE ps.facility_id IN (${assignedFacilities})`;

    if (req.query.facilityId) {
      if (!(await hasFacilityAccess(req.user.id, req.query.facilityId))) {
        return sendError(res, 403, "No access to this parking facility");
      }
      sessionFilter += " AND ps.facility_id = ?";
      paymentFilter += " AND ps.facility_id = ?";
      sessionValues.push(req.query.facilityId);
      paymentValues.push(req.query.facilityId);
    }
    if (req.query.from) {
      sessionFilter += " AND ps.entry_time >= ?";
      paymentFilter += " AND p.created_at >= ?";
      sessionValues.push(req.query.from);
      paymentValues.push(req.query.from);
    }
    if (req.query.to) {
      sessionFilter += " AND ps.entry_time <= ?";
      paymentFilter += " AND p.created_at <= ?";
      sessionValues.push(req.query.to);
      paymentValues.push(req.query.to);
    }

    const [sessions] = await db.query(
      `SELECT COUNT(*) AS total, SUM(ps.status = 'ACTIVE') AS active,
              SUM(ps.status = 'COMPLETED') AS completed
       FROM parking_sessions ps ${sessionFilter}`,
      sessionValues
    );
    const [payments] = await db.query(
      `SELECT p.status, COUNT(*) AS transactions, COALESCE(SUM(p.amount), 0) AS amount
       FROM payments p
       JOIN parking_sessions ps ON ps.id = p.session_id
       ${paymentFilter}
       GROUP BY p.status`,
      paymentValues
    );
    return sendSuccess(res, { sessions: sessions[0], payments });
  } catch (error) {
    return next(error);
  }
};

exports.audit = async (req, res, next) => {
  try {
    const values = [req.user.id];
    let where = `WHERE al.facility_id IN (${assignedFacilities})`;
    if (req.query.facilityId) {
      if (!(await hasFacilityAccess(req.user.id, req.query.facilityId))) {
        return sendError(res, 403, "No access to this parking facility");
      }
      where += " AND al.facility_id = ?";
      values.push(req.query.facilityId);
    }
    const [rows] = await db.query(
      `SELECT al.id, al.action, al.entity_type, al.entity_id,
              al.facility_id, al.details, al.ip_address, al.created_at,
              u.full_name AS responsibleUser
       FROM audit_logs al LEFT JOIN users u ON u.id = al.user_id
       ${where}
       ORDER BY al.created_at DESC LIMIT 500`,
      values
    );
    return sendSuccess(res, rows);
  } catch (error) {
    return next(error);
  }
};
