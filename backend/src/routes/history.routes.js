import { Router } from "express"
import {
  getHistory,
  addHistory,
  clearHistory,
} from "../controllers/history.controller.js"

import authenticate from "../middleware/authenticate.js"

const router = Router()

router.use(authenticate)

router.get("/", getHistory)
router.post("/", addHistory)
router.delete("/", clearHistory)

export default router
