import Lesson from "../models/Lesson.js";

export async function listLessons(filters = {}) {
  const query = {};
  if (filters.course) query.course = filters.course;
  if (filters.lessonType) query.lessonType = filters.lessonType;
  if (filters.status) query.status = filters.status;

  return Lesson.find(query).populate("course", "title slug").sort({ course: 1, order: 1 });
}

export async function updateLesson(id, updates) {
  // Validators run on updates so enum and number constraints are checked.
  return Lesson.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true
  });
}

export async function deleteLesson(id) {
  return Lesson.findByIdAndDelete(id);
}
