import Announcement from "../models/Announcement.js"
import asyncHandler from "../utils/asyncHandler.js"

export const getAnnouncements = asyncHandler(async (req, res) => {
  const announcements = await Announcement.find({
    active: true,
  })
    .sort({ createdAt: -1 })
    .lean()

  res.json({
    success: true,
    announcements,
  })
})
