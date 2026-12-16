const { sendError } = require("../utils/response");

const notFound = (req, res) =>
  sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.statusCode || err.status || 500;
  console.error(err);
  return sendError(
    res,
    status,
    status === 500 ? "Internal server error" : err.message,
    err.errors
  );
};

module.exports = { notFound, errorHandler };
