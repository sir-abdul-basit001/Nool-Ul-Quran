import { Router } from "express"
import {
  getRecordings,
  createRecording,
  deleteRecording,
} from "../controllers/recording.controller.js"

import authenticate from "../middleware/authenticate.js"

const router = Router()

router.use(authenticate)

router.get("/", getRecordings)
router.post("/", createRecording)
router.delete("/:id", deleteRecording)

export default router
