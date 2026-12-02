export function sanitizeUser(user) {
  if (!user) return null

  const data = user.toObject ? user.toObject() : { ...user }

  delete data.passwordHash
  delete data.verifyToken
  delete data.resetToken
  delete data.resetExpires
  delete data.__v

  return data
}
