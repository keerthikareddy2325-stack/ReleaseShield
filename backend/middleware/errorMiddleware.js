
const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`
  });
};

const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  // Handle malformed JSON
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    statusCode = 400;

    return res.status(statusCode).json({
      success: false,
      message: "Invalid JSON format. Please check your request body."
    });
  }

  // Handle MongoDB validation errors
  if (err.name === "ValidationError") {
    statusCode = 400;

    return res.status(statusCode).json({
      success: false,
      message: "Validation failed.",
      error: err.message
    });
  }

  // Handle duplicate MongoDB records
  if (err.code === 11000) {
    statusCode = 409;

    return res.status(statusCode).json({
      success: false,
      message: "Duplicate record. This value already exists."
    });
  }

  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal server error."
  });
};

module.exports = {
  notFound,
  errorHandler
};
