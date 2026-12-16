const router = require("express").Router();
const { body, query } = require("express-validator");
const validate = require("../middleware/validate");
const { authenticate, authorize, requireFacilityAccess } = require("../middleware/auth");
const parking = require("../controllers/parking.controller");

router.use(authenticate);

router.post(
  "/",
  authorize("PARKING_OWNER", "MANAGER", "ATTENDANT"),
  [
    body("facilityId").isUUID(),
    body("slotId").trim().notEmpty(),
    body("registrationNumber").trim().notEmpty(),
    body("vehicleType").isIn(["CAR", "MOTORCYCLE", "TRUCK", "EV", "Car", "Motorbike", "Truck", "SUV", "Van"]),
    body("phone").optional({ checkFalsy: true }).isLength({ max: 30 }),
    body("photoReference").optional({ checkFalsy: true }).isLength({ max: 255 })
  ],
  validate,
  requireFacilityAccess,
  parking.enter
);

router.get(
  "/",
  [
    query("facilityId").optional().isString().notEmpty(),
    query("search").optional().isString()
  ],
  validate,
  parking.listActive
);

router.post(
  "/:sessionId/checkout",
  authorize("PARKING_OWNER", "MANAGER", "CASHIER"),
  [
    body("facilityId").isUUID(),
    body("method").isIn(["CASH", "MOBILE_MONEY"]),
    body("amount").isFloat({ min: 0 }),
    body("reference").optional({ checkFalsy: true }).isString(),
    body("status").optional().isIn(["PENDING", "SUCCESS", "FAILED"])
  ],
  validate,
  requireFacilityAccess,
  parking.checkout
);

module.exports = router;
