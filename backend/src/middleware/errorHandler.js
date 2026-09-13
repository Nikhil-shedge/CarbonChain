import { validationResult } from "express-validator";
import { ApiError } from "../utils/ApiError.js";
import { env } from "../config/env.js";

export function validateRequest(req, _res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new ApiError(400, errors.array()[0].msg, "VALIDATION_ERROR"));
  }
  return next();
}

export function notFound(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.originalUrl}`, "NOT_FOUND"));
}

export function errorHandler(error, _req, res, _next) {
  let statusCode = error.statusCode || 500;
  let code = error.code || "SERVER_ERROR";
  let message = error.message || "Unexpected server error";

  if (error.name === "ValidationError") {
    statusCode = 400;
    code = "VALIDATION_ERROR";
    message = Object.values(error.errors)[0]?.message || "Invalid request data";
  }

  if (error.code === 11000) {
    statusCode = 409;
    code = "DUPLICATE_RECORD";
    message = "A record with this value already exists";
  }

  if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
    statusCode = 401;
    code = error.name === "TokenExpiredError" ? "TOKEN_EXPIRED" : "INVALID_TOKEN";
    message = error.name === "TokenExpiredError" ? "Your session has expired" : "Invalid authentication token";
  }

  const response = {
    success: false,
    message,
    code
  };

  if (env.nodeEnv !== "production") {
    response.details = error.stack;
  }

  res.status(statusCode).json(response);
}
