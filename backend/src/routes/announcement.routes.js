import { Router } from "express"
import { getAnnouncements } from "../controllers/announcement.controller.js"

const router = Router()

router.get("/", getAnnouncements)

export default router
