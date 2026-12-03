import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import * as controller from "../controllers/enrollmentController.js";

const router = Router();

router.get("/", asyncHandler(controller.getEnrollments));
router.post("/", asyncHandler(controller.createEnrollment));
router.patch("/:id/progress", asyncHandler(controller.updateProgress));

export default router;
