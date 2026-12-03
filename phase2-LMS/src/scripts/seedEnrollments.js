import { connectDatabase, disconnectDatabase } from "../config/database.js";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Lesson from "../models/Lesson.js";
import Enrollment from "../models/Enrollment.js";

try {
  await connectDatabase();

  const students = await User.find({ role: "student", accountStatus: "active" }).limit(20);
  const courses = await Course.find().limit(3);

  if (!students.length || !courses.length) {
    throw new Error("Seed active students and courses before creating enrollments.");
  }

  let inserted = 0;

  for (const [index, student] of students.entries()) {
    const course = courses[index % courses.length];
    const lessons = await Lesson.find({ course: course._id }).sort({ order: 1 }).limit(3);

    const result = await Enrollment.updateOne(
      { student: student._id, course: course._id },
      {
        $setOnInsert: {
          student: student._id,
          course: course._id,
          instructor: course.instructor,
          status: index % 5 === 0 ? "completed" : "active",
          progress: {
            percentage: index % 5 === 0 ? 100 : (index % 4) * 25,
            completedLessonIds: lessons.slice(0, index % 4).map(lesson => lesson._id),
            lastAccessedAt: new Date()
          },
          payment: {
            provider: course.price.isFree ? "free" : "razorpay",
            amount: course.price.amount,
            currency: course.price.currency,
            status: course.price.isFree ? "paid" : "paid",
            paidAt: new Date()
          },
          source: index % 2 === 0 ? "website" : "mobile"
        }
      },
      { upsert: true }
    );

    if (result.upsertedCount) inserted += 1;
  }

  console.log(`Enrollment seeding completed. New enrollments: ${inserted}`);
  console.log(`Total enrollments: ${await Enrollment.countDocuments()}`);
} catch (error) {
  console.error("Enrollment seeding failed:", error.message);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
