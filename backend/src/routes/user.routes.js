import { Router } from "express"
import {
  getProfile,
  updateProfile,
  getStats,
} from "../controllers/user.controller.js"

import authenticate from "../middleware/authenticate.js"
import validate from "../middleware/validate.js"
import { updateUserSchema } from "../validators/user.validator.js"

const router = Router()

router.use(authenticate)

router.get("/me", getProfile)
router.put("/me", validate(updateUserSchema), updateProfile)
router.get("/stats", getStats)

export default router
