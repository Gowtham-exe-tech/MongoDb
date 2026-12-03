import * as enrollmentService from "../services/enrollmentService.js";

export async function getEnrollments(req, res) {
  const enrollments = await enrollmentService.listEnrollments(req.query);
  res.json({ success: true, count: enrollments.length, data: enrollments });
}

export async function createEnrollment(req, res) {
  const enrollment = await enrollmentService.createEnrollment(req.body);
  res.status(201).json({ success: true, data: enrollment });
}

export async function updateProgress(req, res) {
  const { percentage, completedLessonIds = [] } = req.body;
  const enrollment = await enrollmentService.updateProgress(
    req.params.id,
    percentage,
    completedLessonIds
  );
  if (!enrollment) return res.status(404).json({ success: false, message: "Enrollment not found." });
  res.json({ success: true, data: enrollment });
}
