import Course from "../models/Course.js";
import Lesson from "../models/Lesson.js";

export async function listCourses(filters = {}) {
  const query = {};
  if (filters.category) query.category = filters.category;
  if (filters.level) query.level = filters.level;
  if (filters.status) query.status = filters.status;

  const page = Math.max(Number(filters.page) || 1, 1);
  const limit = Math.min(Math.max(Number(filters.limit) || 10, 1), 100);

  const [courses, total] = await Promise.all([
    Course.find(query)
      .populate("instructor", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Course.countDocuments(query)
  ]);

  return { courses, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function createCourse(payload) {
  return Course.create(payload);
}

export async function getCourseById(id, mode = "embedded") {
  const course = await Course.findById(id).populate("instructor", "name email");
  if (!course) return null;

  if (mode === "referenced") {
    const lessons = await Lesson.find({ course: course._id }).sort({ order: 1 });
    return { course, lessons };
  }

  return course;
}

export async function addEmbeddedLesson(courseId, lessonData) {
  const course = await Course.findById(courseId);
  if (!course) return null;

  course.embeddedLessons.push(lessonData);
  await course.save();
  return course;
}

export async function addReferencedLesson(courseId, lessonData) {
  const course = await Course.findById(courseId);
  if (!course) return null;

  const lesson = await Lesson.create({ ...lessonData, course: course._id });
  course.referencedLessonIds.push(lesson._id);
  await course.save();
  return { course, lesson };
}
