import { Router } from "express"

import {
  register,
  login,
  logout,
  getMe,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
} from "../controllers/auth.controller.js"

import authenticate from "../middleware/authenticate.js"
import validate from "../middleware/validate.js"

import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "../validators/auth.validator.js"

import {
  authLimiter,
  passwordResetLimiter,
} from "../middleware/rateLimiters.js"

const router = Router()

router.post("/register", authLimiter, validate(registerSchema), register)

router.post("/login", authLimiter, validate(loginSchema), login)

router.post("/logout", logout)

router.get("/me", authenticate, getMe)

router.post(
  "/verify-email",
  authLimiter,
  validate(verifyEmailSchema),
  verifyEmail,
)

router.post(
  "/resend-verification",
  authLimiter,
  validate(forgotPasswordSchema),
  resendVerification,
)

router.post(
  "/forgot",
  passwordResetLimiter,
  validate(forgotPasswordSchema),
  forgotPassword,
)

router.post(
  "/reset",
  passwordResetLimiter,
  validate(resetPasswordSchema),
  resetPassword,
)

export default router
