import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import * as controller from "../controllers/analyticsController.js";

const router = Router();

router.get("/course-enrollments", asyncHandler(controller.getCourseEnrollmentReport));
router.get("/user-roles", asyncHandler(controller.getUserRoleReport));
router.get("/course-categories", asyncHandler(controller.getCourseCategoryReport));

export default router;
