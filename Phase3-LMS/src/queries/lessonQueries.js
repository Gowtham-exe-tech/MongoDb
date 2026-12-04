import Lesson from "../models/Lesson.js";

export function findPublishedVideoLessons(courseId) {
  return Lesson.find({
    course: courseId,
    status: "published",
    lessonType: "video"
  }).sort({ order: 1 });
}

export function findLessonsWithResources() {
  return Lesson.find({ "resources.0": { $exists: true } });
}
