const db = require("../config/database");

module.exports = async ({ userId, action, entityType, entityId, facilityId, details, ip }) => {
  await db.query(
    `INSERT INTO audit_logs
     (id, user_id, action, entity_type, entity_id, facility_id, details, ip_address)
     VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId || null,
      action,
      entityType,
      entityId || null,
      facilityId || null,
      details ? JSON.stringify(details) : null,
      ip || null
    ]
  );
};
