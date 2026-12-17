import User from "../models/User.js"
import History from "../models/History.js"
import Item from "../models/Item.js"
import Recording from "../models/Recording.js"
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

export const getStats = asyncHandler(async (req, res) => {
  const userId = req.user._id

  const now = new Date()
  const today = now.toISOString().slice(0, 10)

  const startDate = new Date()
  startDate.setUTCHours(0, 0, 0, 0)
  startDate.setUTCDate(startDate.getUTCDate() - 29)

  const [
    totalVerses,
    perSurah,
    daily,
    todayCount,
    favourites,
    bookmarks,
    recordings,
  ] = await Promise.all([
    History.countDocuments({
      user: userId,
    }),

    History.aggregate([
      {
        $match: {
          user: userId,
        },
      },
      {
        $group: {
          _id: "$surah",
          count: { $sum: 1 },
        },
      },
      {
        $sort: {
          _id: 1,
        },
      },
    ]),

    History.aggregate([
      {
        $match: {
          user: userId,
          updatedAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$updatedAt",
              timezone: "UTC",
            },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: {
          _id: 1,
        },
      },
    ]),

    History.countDocuments({
      user: userId,
      updatedAt: {
        $gte: new Date(`${today}T00:00:00.000Z`),
        $lt: new Date(`${today}T23:59:59.999Z`),
      },
    }),

    Item.countDocuments({
      user: userId,
      type: "favourite",
    }),

    Item.countDocuments({
      user: userId,
      type: "bookmark",
    }),

    Recording.countDocuments({
      user: userId,
    }),
  ])

  res.json({
    success: true,
    distinctVerses: totalVerses,
    perSurah,
    daily,
    today: todayCount,
    favourites,
    bookmarks,
    recordings,
  })
})
