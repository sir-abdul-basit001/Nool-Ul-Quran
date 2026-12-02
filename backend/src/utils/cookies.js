import { env, isProduction } from "../config/env.js"

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/",
}

export function setAuthCookie(res, token) {
  res.cookie(env.COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
}

export function clearAuthCookie(res) {
  res.clearCookie(env.COOKIE_NAME, cookieOptions)
}
