import { Router } from "express"
import {
  getItems,
  createItem,
  updateItem,
  deleteItem,
} from "../controllers/item.controller.js"

import authenticate from "../middleware/authenticate.js"
import validate from "../middleware/validate.js"

import {
  createItemSchema,
  updateItemSchema,
  itemIdSchema,
} from "../validators/item.validator.js"

const router = Router()

router.use(authenticate)

router.get("/", getItems)
router.post("/", validate(createItemSchema), createItem)
router.put("/:id", validate(updateItemSchema), updateItem)
router.delete("/:id", validate(itemIdSchema), deleteItem)

export default router
