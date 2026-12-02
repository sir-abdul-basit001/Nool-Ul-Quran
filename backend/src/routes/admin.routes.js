import { Router } from "express"
import {
  getUsers,
  updateUserByAdmin,
  deleteUser,
  getAllAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from "../controllers/admin.controller.js"

import authenticate from "../middleware/authenticate.js"
import authorize from "../middleware/authorize.js"

const router = Router()

router.use(authenticate, authorize("admin"))

router.get("/users", getUsers)
router.put("/users/:id", updateUserByAdmin)
router.delete("/users/:id", deleteUser)

router.get("/announcements", getAllAnnouncements)
router.post("/announcements", createAnnouncement)
router.put("/announcements/:id", updateAnnouncement)
router.delete("/announcements/:id", deleteAnnouncement)

export default router
