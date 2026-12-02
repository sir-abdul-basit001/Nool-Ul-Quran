import mongoose from "mongoose"

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    body: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true, versionKey: false },
)

announcementSchema.index({ active: 1, createdAt: -1 })

export default mongoose.model("Announcement", announcementSchema)
