import mongoose from "mongoose"
import { env } from "./env.js"

let connectionPromise = null

export default async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection
  }

  if (connectionPromise) {
    return connectionPromise
  }

  connectionPromise = mongoose
    .connect(env.MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000,
      maxPoolSize: 10,
    })
    .then((connection) => {
      console.log(`MongoDB connected: ${connection.connection.host}`)
      return connection.connection
    })
    .catch((error) => {
      connectionPromise = null
      console.error("MongoDB connection failed:", error.message)
      throw error
    })

  return connectionPromise
}
