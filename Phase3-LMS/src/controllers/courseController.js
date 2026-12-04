import * as courseService from "../services/courseService.js";

export async function getCourses(req, res) {
  const result = await courseService.listCourses(req.query);
  res.json({ success: true, ...result });
}

export async function createCourse(req, res) {
  const course = await courseService.createCourse(req.body);
  res.status(201).json({ success: true, data: course });
}

export async function getCourse(req, res) {
  const result = await courseService.getCourseById(req.params.id, req.query.mode);
  if (!result) return res.status(404).json({ success: false, message: "Course not found." });
  res.json({ success: true, data: result });
}

export async function addEmbeddedLesson(req, res) {
  const course = await courseService.addEmbeddedLesson(req.params.id, req.body);
  if (!course) return res.status(404).json({ success: false, message: "Course not found." });
  res.status(201).json({ success: true, data: course });
}

export async function addReferencedLesson(req, res) {
  const result = await courseService.addReferencedLesson(req.params.id, req.body);
  if (!result) return res.status(404).json({ success: false, message: "Course not found." });
  res.status(201).json({ success: true, data: result });
}
