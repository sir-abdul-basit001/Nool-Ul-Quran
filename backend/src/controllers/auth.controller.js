import bcrypt from "bcryptjs"
import User from "../models/User.js"
import ApiError from "../utils/ApiError.js"
import asyncHandler from "../utils/asyncHandler.js"
import { sanitizeUser } from "../utils/sanitize.js"
import { setAuthCookie, clearAuthCookie } from "../utils/cookies.js"
import { createAuthToken } from "../services/auth.service.js"
import { generateToken, hashToken } from "../services/token.service.js"
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from "../services/email.service.js"

export const register = asyncHandler(async (req, res) => {
  const { name, username, email, password } = req.validated.body

  const existing = await User.findOne({
    $or: [{ email }, { username }],
  })

  if (existing) {
    throw new ApiError(409, "Email or username is already registered.")
  }

  const passwordHash = await bcrypt.hash(password, 12)
  const rawToken = generateToken()

  const user = await User.create({
    name,
    username,
    email,
    passwordHash,
    verifyToken: hashToken(rawToken),
    emailVerified: false,
  })

  try {
    await sendVerificationEmail(user, rawToken)
  } catch (error) {
    await User.findByIdAndDelete(user._id)

    throw new ApiError(
      503,
      "Account could not be created because the verification email failed to send.",
    )
  }

  res.status(201).json({
    success: true,
    message: "Account created. Please verify your email before logging in.",
    user: sanitizeUser(user),
  })
})

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validated.body

  const user = await User.findOne({ email }).select("+passwordHash")

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new ApiError(401, "Invalid email or password.")
  }

  if (user.disabled) {
    throw new ApiError(403, "Your account has been disabled.")
  }

  if (!user.emailVerified) {
    throw new ApiError(403, "Please verify your email before logging in.", {
      emailVerified: false,
    })
  }

  const token = createAuthToken(user._id)

  setAuthCookie(res, token)

  res.json({
    success: true,
    message: "Login successful.",
    user: sanitizeUser(user),
  })
})

export const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res)

  res.json({
    success: true,
    message: "Logged out successfully.",
  })
})

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: sanitizeUser(req.user),
  })
})

export const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.validated.body

  const hashedToken = hashToken(token)

  const user = await User.findOne({
    verifyToken: hashedToken,
  }).select("+verifyToken")

  if (!user) {
    throw new ApiError(400, "Verification link is invalid or has expired.")
  }

  user.emailVerified = true
  user.verifyToken = undefined

  await user.save()

  res.json({
    success: true,
    message: "Email verified successfully. You can now log in.",
  })
})

export const resendVerification = asyncHandler(async (req, res) => {
  const email = req.validated.body.email.trim().toLowerCase()

  const user = await User.findOne({ email }).select("+verifyToken")

  // Use the same response whether or not the account exists.
  if (!user || user.disabled || user.emailVerified) {
    return res.json({
      success: true,
      message:
        "If an unverified account exists with that email, a verification link has been sent.",
    })
  }

  const rawToken = generateToken()

  user.verifyToken = hashToken(rawToken)
  await user.save()

  await sendVerificationEmail(user, rawToken)

  res.json({
    success: true,
    message:
      "If an unverified account exists with that email, a verification link has been sent.",
  })
})

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.validated.body

  const user = await User.findOne({ email })

  if (user && !user.disabled) {
    const rawToken = generateToken()

    user.resetToken = hashToken(rawToken)
    user.resetExpires = new Date(Date.now() + 30 * 60 * 1000)

    await user.save()

    await sendPasswordResetEmail(user, rawToken)
  }

  res.json({
    success: true,
    message:
      "If an account exists with that email, a password reset link has been sent.",
  })
})

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.validated.body

  const user = await User.findOne({
    resetToken: hashToken(token),
    resetExpires: { $gt: new Date() },
  }).select("+resetToken +resetExpires +passwordHash")

  if (!user) {
    throw new ApiError(400, "Password reset link is invalid or expired.")
  }

  user.passwordHash = await bcrypt.hash(password, 12)
  user.resetToken = undefined
  user.resetExpires = undefined

  await user.save()

  res.json({
    success: true,
    message: "Password reset successfully. Please log in.",
  })
})
