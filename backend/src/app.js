import express from "express"
import helmet from "helmet"
import cookieParser from "cookie-parser"

import corsMiddleware from "./config/cors.js"

import authRoutes from "./routes/auth.routes.js"
import userRoutes from "./routes/user.routes.js"
import itemRoutes from "./routes/item.routes.js"
import historyRoutes from "./routes/history.routes.js"
import recordingRoutes from "./routes/recording.routes.js"
import announcementRoutes from "./routes/announcement.routes.js"
import adminRoutes from "./routes/admin.routes.js"

import notFound from "./middleware/notFound.js"
import errorHandler from "./middleware/errorHandler.js"

const app = express()

app.disable("x-powered-by")

app.use(helmet())
app.use(corsMiddleware)

app.use(express.json({ limit: "1mb" }))
app.use(express.urlencoded({ extended: false, limit: "1mb" }))
app.use(cookieParser())

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Noor ul Quran API is running.",
    timestamp: new Date().toISOString(),
  })
})

app.use("/api/auth", authRoutes)
app.use("/api", userRoutes)
app.use("/api/items", itemRoutes)
app.use("/api/history", historyRoutes)
app.use("/api/recordings", recordingRoutes)
app.use("/api/announcements", announcementRoutes)
app.use("/api/admin", adminRoutes)

app.use(notFound)
app.use(errorHandler)

export default app
