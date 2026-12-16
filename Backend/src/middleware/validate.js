const { validationResult } = require("express-validator");
const { sendError } = require("../utils/response");

module.exports = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  return sendError(
    res,
    422,
    "Validation failed",
    result.array().map((error) => ({ field: error.path, message: error.msg }))
  );
};
