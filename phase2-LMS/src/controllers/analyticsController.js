import {
  courseEnrollmentReport,
  userRoleReport,
  courseCategoryReport
} from "../services/analyticsService.js";

export async function getCourseEnrollmentReport(req, res) {
  res.json({ success: true, data: await courseEnrollmentReport() });
}

export async function getUserRoleReport(req, res) {
  res.json({ success: true, data: await userRoleReport() });
}

export async function getCourseCategoryReport(req, res) {
  res.json({ success: true, data: await courseCategoryReport() });
}
