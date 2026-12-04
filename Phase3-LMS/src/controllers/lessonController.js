import * as lessonService from "../services/lessonService.js";

export async function getLessons(req, res) {
  const lessons = await lessonService.listLessons(req.query);
  res.json({ success: true, count: lessons.length, data: lessons });
}

export async function updateLesson(req, res) {
  const lesson = await lessonService.updateLesson(req.params.id, req.body);
  if (!lesson) return res.status(404).json({ success: false, message: "Lesson not found." });
  res.json({ success: true, data: lesson });
}

export async function deleteLesson(req, res) {
  const lesson = await lessonService.deleteLesson(req.params.id);
  if (!lesson) return res.status(404).json({ success: false, message: "Lesson not found." });
  res.json({ success: true, message: "Lesson deleted." });
}
