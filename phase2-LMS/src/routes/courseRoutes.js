import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import * as controller from "../controllers/courseController.js";

const router = Router();

router.get("/", asyncHandler(controller.getCourses));
router.post("/", asyncHandler(controller.createCourse));
router.get("/:id", asyncHandler(controller.getCourse));
router.post("/:id/embedded-lessons", asyncHandler(controller.addEmbeddedLesson));
router.post("/:id/referenced-lessons", asyncHandler(controller.addReferencedLesson));

export default router;
