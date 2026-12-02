import User from "../models/User.js"
import Announcement from "../models/Announcement.js"
import ApiError from "../utils/ApiError.js"
import asyncHandler from "../utils/asyncHandler.js"
import { sanitizeUser } from "../utils/sanitize.js"

export const getUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1)
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20))
  const search = String(req.query.search || "").trim()

  const filter = {}

  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const regex = new RegExp(escaped, "i")

    filter.$or = [{ name: regex }, { username: regex }, { email: regex }]
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-passwordHash -verifyToken -resetToken -resetExpires")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    User.countDocuments(filter),
  ])

  res.json({
    success: true,
    users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  })
})

export const updateUserByAdmin = asyncHandler(async (req, res) => {
  const { id } = req.params
  const { role, disabled, emailVerified } = req.body || {}

  const updates = {}

  if (role !== undefined) {
    if (!["user", "admin"].includes(role)) {
      throw new ApiError(400, "Invalid user role.")
    }

    updates.role = role
  }

  if (disabled !== undefined) {
    if (typeof disabled !== "boolean") {
      throw new ApiError(400, "Disabled must be a boolean.")
    }

    updates.disabled = disabled
  }

  if (emailVerified !== undefined) {
    if (typeof emailVerified !== "boolean") {
      throw new ApiError(400, "Email verification status must be a boolean.")
    }

    updates.emailVerified = emailVerified
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, "No valid user updates provided.")
  }

  if (id === req.user._id.toString()) {
    if (updates.disabled === true) {
      throw new ApiError(400, "You cannot disable your own account.")
    }

    if (updates.role === "user") {
      throw new ApiError(400, "You cannot remove your own admin role.")
    }
  }

  const user = await User.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true, runValidators: true },
  )

  if (!user) {
    throw new ApiError(404, "User not found.")
  }

  res.json({
    success: true,
    message: "User updated successfully.",
    user: sanitizeUser(user),
  })
})

export const deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    throw new ApiError(400, "You cannot delete your own account.")
  }

  const user = await User.findByIdAndDelete(req.params.id)

  if (!user) {
    throw new ApiError(404, "User not found.")
  }

  res.json({
    success: true,
    message: "User deleted successfully.",
  })
})

export const getAllAnnouncements = asyncHandler(async (req, res) => {
  const announcements = await Announcement.find().sort({ createdAt: -1 }).lean()

  res.json({
    success: true,
    announcements,
  })
})

export const createAnnouncement = asyncHandler(async (req, res) => {
  const { title, body, active = true } = req.body || {}

  if (
    typeof title !== "string" ||
    !title.trim() ||
    title.trim().length > 120 ||
    typeof body !== "string" ||
    !body.trim() ||
    body.trim().length > 1000 ||
    typeof active !== "boolean"
  ) {
    throw new ApiError(
      400,
      "Valid title, body, and active status are required.",
    )
  }

  const announcement = await Announcement.create({
    title: title.trim(),
    body: body.trim(),
    active,
  })

  res.status(201).json({
    success: true,
    message: "Announcement created.",
    announcement,
  })
})

export const updateAnnouncement = asyncHandler(async (req, res) => {
  const { title, body, active } = req.body || {}
  const updates = {}

  if (title !== undefined) {
    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 120
    ) {
      throw new ApiError(400, "Title must contain 1 to 120 characters.")
    }

    updates.title = title.trim()
  }

  if (body !== undefined) {
    if (typeof body !== "string" || !body.trim() || body.trim().length > 1000) {
      throw new ApiError(400, "Body must contain 1 to 1000 characters.")
    }

    updates.body = body.trim()
  }

  if (active !== undefined) {
    if (typeof active !== "boolean") {
      throw new ApiError(400, "Active must be a boolean.")
    }

    updates.active = active
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, "No valid announcement updates provided.")
  }

  const announcement = await Announcement.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { new: true, runValidators: true },
  )

  if (!announcement) {
    throw new ApiError(404, "Announcement not found.")
  }

  res.json({
    success: true,
    message: "Announcement updated.",
    announcement,
  })
})

export const deleteAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findByIdAndDelete(req.params.id)

  if (!announcement) {
    throw new ApiError(404, "Announcement not found.")
  }

  res.json({
    success: true,
    message: "Announcement deleted.",
  })
})
