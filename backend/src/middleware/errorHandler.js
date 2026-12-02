import ApiError from "../utils/ApiError.js"
import { env } from "../config/env.js"

export default function errorHandler(error, req, res, next) {
  let statusCode = error.statusCode || 500
  let message = error.message || "Internal server error."
  let details = error.details || undefined

  if (error.name === "ValidationError") {
    statusCode = 400
    message = "Validation failed."
    details = Object.values(error.errors).map((item) => item.message)
  }

  if (error.name === "CastError") {
    statusCode = 400
    message = "Invalid resource ID."
  }

  if (error.code === 11000) {
    statusCode = 409
    const field = Object.keys(error.keyPattern || {})[0]
    message = field
      ? `${field} already exists.`
      : "A record with these details already exists."
  }

  if (error instanceof ApiError && error.details) {
    details = error.details
  }

  if (env.NODE_ENV !== "production") {
    console.error(error)
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
    ...(env.NODE_ENV !== "production" ? { stack: error.stack } : {}),
  })
}
