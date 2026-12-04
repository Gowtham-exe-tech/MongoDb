import { connectDatabase, disconnectDatabase } from "../config/database.js";
import Course from "../models/Course.js";

try {
  await connectDatabase();

  const start = performance.now();
  const courses = await Course.find({ status: "published" }).select("title embeddedLessons").lean();
  const duration = performance.now() - start;

  console.log({
    approach: "embedded",
    documentsRead: courses.length,
    lessonsReturned: courses.reduce((sum, course) => sum + course.embeddedLessons.length, 0),
    elapsedMilliseconds: Number(duration.toFixed(3))
  });
} finally {
  await disconnectDatabase();
}
