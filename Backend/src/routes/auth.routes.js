const router = require("express").Router();
const { body } = require("express-validator");
const validate = require("../middleware/validate");
const auth = require("../controllers/auth.controller");

router.post(
  "/register",
  [
    body("fullName").trim().notEmpty(),
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 8 })
  ],
  validate,
  auth.register
);
router.post(
  "/login",
  [body("email").trim().notEmpty(), body("password").notEmpty()],
  validate,
  auth.login
);

module.exports = router;
