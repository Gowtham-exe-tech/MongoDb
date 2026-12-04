import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import * as controller from "../controllers/lessonController.js";

const router = Router();

router.get("/", asyncHandler(controller.getLessons));
router.patch("/:id", asyncHandler(controller.updateLesson));
router.delete("/:id", asyncHandler(controller.deleteLesson));

export default router;
