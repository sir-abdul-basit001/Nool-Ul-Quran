import app from "./src/app.js"
import connectDB from "./src/config/database.js"
import { env } from "./src/config/env.js"

let server

async function startServer() {
  try {
    await connectDB()

    server = app.listen(env.PORT, () => {
      console.log("-----------------------------------")
      console.log("Noor ul Quran Backend Started")
      console.log(`Environment: ${env.NODE_ENV}`)
      console.log(`Port: ${env.PORT}`)
      console.log(`API: http://localhost:${env.PORT}/api`)
      console.log(`Health: http://localhost:${env.PORT}/api/health`)
      console.log("-----------------------------------")
    })
  } catch (error) {
    console.error("Server startup failed:", error)
    process.exit(1)
  }
}

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down...`)

  if (server) {
    server.close(() => {
      console.log("HTTP server closed.")
      process.exit(0)
    })

    setTimeout(() => {
      console.error("Forced shutdown.")
      process.exit(1)
    }, 10000).unref()
  } else {
    process.exit(0)
  }
}

process.on("SIGTERM", () => shutdown("SIGTERM"))
process.on("SIGINT", () => shutdown("SIGINT"))

process.on("unhandledRejection", (error) => {
  console.error("Unhandled rejection:", error)
  shutdown("unhandledRejection")
})

startServer()
