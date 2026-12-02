import Recording from "../models/Recording.js"
import ApiError from "../utils/ApiError.js"
import asyncHandler from "../utils/asyncHandler.js"

export const getRecordings = asyncHandler(async (req, res) => {
  const recordings = await Recording.find({
    user: req.user._id,
  })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean()

  res.json({
    success: true,
    recordings,
  })
})

export const createRecording = asyncHandler(async (req, res) => {
  const { surah, ayah, word, duration, file, mime } = req.body || {}

  if (
    !Number.isInteger(surah) ||
    surah < 1 ||
    surah > 114 ||
    !Number.isInteger(ayah) ||
    ayah < 1 ||
    typeof file !== "string" ||
    !file.trim() ||
    file.length > 2048
  ) {
    throw new ApiError(
      400,
      "Valid recording details and file URL are required.",
    )
  }

  const recording = await Recording.create({
    user: req.user._id,
    surah,
    ayah,
    word: Number.isInteger(word) && word >= 0 ? word : 0,
    duration: Number.isFinite(duration) && duration >= 0 ? duration : 0,
    file: file.trim(),
    mime: typeof mime === "string" ? mime.slice(0, 100) : "audio/webm",
  })

  res.status(201).json({
    success: true,
    message: "Recording saved.",
    recording,
  })
})

export const deleteRecording = asyncHandler(async (req, res) => {
  const recording = await Recording.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  })

  if (!recording) {
    throw new ApiError(404, "Recording not found.")
  }

  res.json({
    success: true,
    message: "Recording deleted.",
  })
})
