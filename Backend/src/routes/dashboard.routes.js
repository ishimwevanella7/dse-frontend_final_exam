const router = require("express").Router();
const { query } = require("express-validator");
const validate = require("../middleware/validate");
const { authenticate, authorize } = require("../middleware/auth");
const dashboard = require("../controllers/dashboard.controller");

router.use(authenticate);
router.get("/", dashboard.summary);
router.get(
  "/reports",
  authorize("PARKING_OWNER", "MANAGER", "CASHIER"),
  [
    query("facilityId").optional().isUUID(),
    query("from").optional().isISO8601(),
    query("to").optional().isISO8601()
  ],
  validate,
  dashboard.report
);
router.get(
  "/audit",
  authorize("PARKING_OWNER", "MANAGER"),
  [query("facilityId").optional().isUUID()],
  validate,
  dashboard.audit
);

module.exports = router;
