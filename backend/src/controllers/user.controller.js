import User from "../models/User.js"
import ApiError from "../utils/ApiError.js"
import asyncHandler from "../utils/asyncHandler.js"
import { sanitizeUser } from "../utils/sanitize.js"

export const getProfile = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: sanitizeUser(req.user),
  })
})

export const updateProfile = asyncHandler(async (req, res) => {
  const updates = req.validated.body

  const user = await User.findById(req.user._id)

  if (!user) {
    throw new ApiError(404, "User not found.")
  }

  if (updates.username && updates.username !== user.username) {
    const exists = await User.exists({
      username: updates.username,
      _id: { $ne: user._id },
    })

    if (exists) {
      throw new ApiError(409, "Username is already taken.")
    }
  }

  if (updates.name !== undefined) user.name = updates.name
  if (updates.username !== undefined) user.username = updates.username
  if (updates.bio !== undefined) user.bio = updates.bio
  if (updates.country !== undefined) user.country = updates.country
  if (updates.avatar !== undefined) user.avatar = updates.avatar

  if (updates.goal) {
    user.goal.dailyVerses = updates.goal.dailyVerses
  }

  if (updates.settings) {
    user.settings = {
      ...user.settings.toObject(),
      ...updates.settings,
    }
  }

  await user.save()

  res.json({
    success: true,
    message: "Profile updated successfully.",
    user: sanitizeUser(user),
  })
})
