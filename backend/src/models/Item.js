import mongoose from "mongoose"

const itemSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["favourite", "bookmark"],
      required: true,
    },
    surah: {
      type: Number,
      required: true,
      min: 1,
      max: 114,
    },
    ayah: {
      type: Number,
      default: 0,
      min: 0,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  { timestamps: true, versionKey: false },
)

itemSchema.index({ user: 1, type: 1, surah: 1, ayah: 1 }, { unique: true })

export default mongoose.model("Item", itemSchema)
