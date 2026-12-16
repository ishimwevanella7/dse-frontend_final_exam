const router = require("express").Router();
const { authenticate, authorize } = require("../middleware/auth");
const db = require("../config/database");
const { sendSuccess } = require("../utils/response");

router.use(authenticate);

router.get("/", authorize("PARKING_OWNER", "MANAGER"), async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT id, full_name, email, phone, role, active
       FROM users
       JOIN user_facility_access member_access
         ON member_access.user_id = users.id
       JOIN user_facility_access requester_access
         ON requester_access.facility_id = member_access.facility_id
        AND requester_access.user_id = ?
       GROUP BY id, full_name, email, phone, role, active
       ORDER BY full_name`,
      [req.user.id]
    );
    const roleNames = {
      PARKING_OWNER: "Owner",
      MANAGER: "Manager",
      ATTENDANT: "Attendant",
      CASHIER: "Cashier"
    };
    return sendSuccess(
      res,
      rows.map((row) => ({
        id: row.id,
        name: row.full_name,
        email: row.email,
        phone: row.phone,
        role: roleNames[row.role],
        active: Boolean(row.active)
      }))
    );
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
