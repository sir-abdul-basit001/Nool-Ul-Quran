import mongoose from "mongoose"

const recordingSchema = new mongoose.Schema(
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
    word: {
      type: Number,
      default: 0,
      min: 0,
    },
    duration: {
      type: Number,
      default: 0,
      min: 0,
    },
    file: {
      type: String,
      required: true,
      maxlength: 2048,
    },
    mime: {
      type: String,
      default: "audio/webm",
      maxlength: 100,
    },
  },
  { timestamps: true, versionKey: false },
)

recordingSchema.index({ user: 1, createdAt: -1 })

export default mongoose.model("Recording", recordingSchema)
