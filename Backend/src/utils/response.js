const sendSuccess = (res, data, message = "Success", statusCode = 200) =>
  res.status(statusCode).json({ success: true, message, data });

const sendError = (res, statusCode, message, errors) =>
  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {})
  });

module.exports = { sendSuccess, sendError };
