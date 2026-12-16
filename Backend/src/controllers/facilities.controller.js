const db = require("../config/database");
const { randomUUID } = require("crypto");
const audit = require("../utils/audit");
const { sendSuccess, sendError } = require("../utils/response");

exports.list = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT f.id, f.name, f.address, f.active
       FROM parking_facilities f
       JOIN user_facility_access ufa ON ufa.facility_id = f.id
       WHERE ufa.user_id = ?`,
      [req.user.id]
    );
    return sendSuccess(res, rows);
  } catch (error) {
    return next(error);
  }
};

exports.get = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name, address, active FROM parking_facilities WHERE id = ?",
      [req.params.facilityId]
    );
    if (!rows.length) return sendError(res, 404, "Facility not found");
    return sendSuccess(res, rows[0]);
  } catch (error) {
    return next(error);
  }
};

exports.slots = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT ps.id, ps.slot_code, ps.status, ps.slot_type,
              v.registration_number AS plate
       FROM parking_slots ps
       LEFT JOIN parking_sessions psn
         ON psn.slot_id = ps.id AND psn.status = 'ACTIVE'
       LEFT JOIN vehicles v ON v.id = psn.vehicle_id
       WHERE ps.facility_id = ? ORDER BY ps.slot_code`,
      [req.params.facilityId]
    );
    return sendSuccess(
      res,
      rows.map((row) => ({
        id: row.slot_code,
        code: row.slot_code,
        type: row.slot_type === "MOTORBIKE" ? "Motorbike" : row.slot_type === "SUV" ? "SUV" : row.slot_type === "VAN" ? "Van" : row.slot_type[0] + row.slot_type.slice(1).toLowerCase(),
        status: row.status === "AVAILABLE" ? "available" : row.status === "OCCUPIED" ? "occupied" : "reserved",
        plate: row.plate || ""
      }))
    );
  } catch (error) {
    return next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name, address } = req.body;
    if (!name) return sendError(res, 422, "name is required");
    const id = randomUUID();
    await db.query(
      "INSERT INTO parking_facilities (id, name, address) VALUES (?, ?, ?)",
      [id, name, address || null]
    );
    await db.query(
      "INSERT INTO user_facility_access (user_id, facility_id) VALUES (?, ?)",
      [req.user.id, id]
    );
    await audit({
      userId: req.user.id,
      action: "FACILITY_CREATED",
      entityType: "FACILITY",
      entityId: id,
      facilityId: id,
      ip: req.ip
    });
    return sendSuccess(res, { id, name, address }, "Facility created", 201);
  } catch (error) {
    return next(error);
  }
};
