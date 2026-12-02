import mongoose from "mongoose"
import { env } from "./env.js"

export default async function connectDB() {
  try {
    mongoose.set("strictQuery", true)

    const connection = await mongoose.connect(env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    })

    console.log(`MongoDB connected: ${connection.connection.host}`)
  } catch (error) {
    console.error("MongoDB connection failed:", error.message)
    process.exit(1)
  }
}
