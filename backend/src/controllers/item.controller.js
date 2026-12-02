import Item from "../models/Item.js"
import ApiError from "../utils/ApiError.js"
import asyncHandler from "../utils/asyncHandler.js"

export const getItems = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id }

  if (req.query.type) {
    if (!["favourite", "bookmark"].includes(req.query.type)) {
      throw new ApiError(400, "Invalid item type.")
    }

    filter.type = req.query.type
  }

  const items = await Item.find(filter).sort({ updatedAt: -1 }).lean()

  res.json({
    success: true,
    items,
  })
})

export const createItem = asyncHandler(async (req, res) => {
  const data = req.validated.body

  const item = await Item.findOneAndUpdate(
    {
      user: req.user._id,
      type: data.type,
      surah: data.surah,
      ayah: data.ayah,
    },
    {
      $set: { note: data.note || "" },
      $setOnInsert: {
        user: req.user._id,
        type: data.type,
        surah: data.surah,
        ayah: data.ayah,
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
    message: "Item saved successfully.",
    item,
  })
})

export const updateItem = asyncHandler(async (req, res) => {
  const item = await Item.findOneAndUpdate(
    {
      _id: req.validated.params.id,
      user: req.user._id,
    },
    {
      $set: {
        note: req.validated.body.note,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  )

  if (!item) {
    throw new ApiError(404, "Item not found.")
  }

  res.json({
    success: true,
    message: "Item updated successfully.",
    item,
  })
})

export const deleteItem = asyncHandler(async (req, res) => {
  const item = await Item.findOneAndDelete({
    _id: req.validated.params.id,
    user: req.user._id,
  })

  if (!item) {
    throw new ApiError(404, "Item not found.")
  }

  res.json({
    success: true,
    message: "Item removed successfully.",
  })
})
