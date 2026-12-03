import { connectDatabase, disconnectDatabase } from "../config/database.js";
import Course from "../models/Course.js";
import Lesson from "../models/Lesson.js";

try {
  await connectDatabase();

  const start = performance.now();
  const courses = await Course.find({ status: "published" }).select("title").lean();
  const courseIds = courses.map(course => course._id);
  const lessons = await Lesson.find({ course: { $in: courseIds } }).sort({ course: 1, order: 1 }).lean();
  const duration = performance.now() - start;

  console.log({
    approach: "referenced",
    coursesRead: courses.length,
    lessonsReturned: lessons.length,
    elapsedMilliseconds: Number(duration.toFixed(3))
  });
} finally {
  await disconnectDatabase();
}
