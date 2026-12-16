const router = require("express").Router();
const { authenticate, authorize, requireFacilityAccess } = require("../middleware/auth");
const facility = require("../controllers/facilities.controller");

router.use(authenticate);
router.get("/", facility.list);
router.get("/:facilityId", requireFacilityAccess, facility.get);
router.get("/:facilityId/slots", requireFacilityAccess, facility.slots);
router.post("/", authorize("PARKING_OWNER", "MANAGER"), facility.create);

module.exports = router;
