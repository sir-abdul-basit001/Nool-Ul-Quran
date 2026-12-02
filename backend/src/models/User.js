import mongoose from "mongoose"

const settingsSchema = new mongoose.Schema(
  {
    theme: {
      type: String,
      enum: ["light", "dark"],
      default: "light",
    },
    arabicSize: {
      type: Number,
      min: 20,
      max: 72,
      default: 34,
    },
    transSize: {
      type: Number,
      min: 12,
      max: 32,
      default: 16,
    },
    translationId: {
      type: Number,
      default: 131,
    },
    tajweed: {
      type: Boolean,
      default: false,
    },
    reciterId: {
      type: Number,
      default: 7,
    },
    chapterReciterId: {
      type: Number,
      default: 7,
    },
    repeatAyah: {
      type: Number,
      min: 1,
      max: 20,
      default: 1,
    },
    autoplayNext: {
      type: Boolean,
      default: false,
    },
    reminderEnabled: {
      type: Boolean,
      default: false,
    },
    reminderTime: {
      type: String,
      default: "20:00",
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },
    reduceMotion: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false },
)

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-z0-9_]+$/,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
    country: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "",
    },
    avatar: {
      type: String,
      default: "",
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    verifyToken: {
      type: String,
      select: false,
    },
    resetToken: {
      type: String,
      select: false,
    },
    resetExpires: {
      type: Date,
      select: false,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    goal: {
      dailyVerses: {
        type: Number,
        min: 1,
        max: 1000,
        default: 10,
      },
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    settings: {
      type: settingsSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
)

const User = mongoose.model("User", userSchema)

export default User
