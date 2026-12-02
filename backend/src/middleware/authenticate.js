import jwt from "jsonwebtoken"
import User from "../models/User.js"
import { env } from "../config/env.js"
import ApiError from "../utils/ApiError.js"
import asyncHandler from "../utils/asyncHandler.js"

const authenticate = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[env.COOKIE_NAME]

  if (!token) {
    throw new ApiError(401, "Please log in to continue.")
  }

  let decoded

  try {
    decoded = jwt.verify(token, env.JWT_SECRET)
  } catch {
    throw new ApiError(401, "Your session has expired. Please log in again.")
  }

  const user = await User.findById(decoded.id).select(
    "-passwordHash -verifyToken -resetToken -resetExpires",
  )

  if (!user) {
    throw new ApiError(401, "Account not found.")
  }

  if (user.disabled) {
    throw new ApiError(403, "Your account has been disabled.")
  }

  req.user = user
  next()
})

export default authenticate
