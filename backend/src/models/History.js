import mongoose from "mongoose"

const historySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    surah: {
      type: Number,
      required: true,
      min: 1,
      max: 114,
    },
    ayah: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { timestamps: true, versionKey: false },
)

historySchema.index({ user: 1, updatedAt: -1 })

export default mongoose.model("History", historySchema)
