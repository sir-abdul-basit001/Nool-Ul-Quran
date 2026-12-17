import History from "../models/History.js"
import ApiError from "../utils/ApiError.js"
import asyncHandler from "../utils/asyncHandler.js"

export const getHistory = asyncHandler(async (req, res) => {
  const history = await History.find({
    user: req.user._id,
  })
    .sort({ updatedAt: -1 })
    .limit(100)
    .lean()

  res.json({
    success: true,
    history,
    last: history[0] || null,
  })
})

export const addHistory = asyncHandler(async (req, res) => {
  const { surah, ayah } = req.body || {}

  if (
    !Number.isInteger(surah) ||
    surah < 1 ||
    surah > 114 ||
    !Number.isInteger(ayah) ||
    ayah < 1
  ) {
    throw new ApiError(400, "A valid surah and ayah are required.")
  }

  const history = await History.findOneAndUpdate(
    {
      user: req.user._id,
      surah,
      ayah,
    },
    {
      $set: {
        updatedAt: new Date(),
      },
      $setOnInsert: {
        user: req.user._id,
        surah,
        ayah,
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
    },
  )

  res.status(201).json({
    success: true,
    history,
  })
})

export const clearHistory = asyncHandler(async (req, res) => {
  await History.deleteMany({
    user: req.user._id,
  })

  res.json({
    success: true,
    message: "Reading history cleared.",
  })
})
