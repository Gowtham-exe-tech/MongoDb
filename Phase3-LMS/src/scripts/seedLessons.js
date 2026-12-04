import { connectDatabase, disconnectDatabase } from "../config/database.js";
import Course from "../models/Course.js";
import Lesson from "../models/Lesson.js";

const lessons = [
  {
    title: "Introduction to Node.js",
    description: "Understand the Node.js runtime and its use cases.",
    lessonType: "video",
    durationMinutes: 12,
    video: { provider: "youtube", videoId: "demo-node-001", url: "https://example.com/videos/node-intro" },
    resources: [{ title: "Node.js Documentation", url: "https://nodejs.org/docs", type: "link" }],
    order: 1,
    isPreview: true,
    status: "published"
  },
  {
    title: "Understanding the Event Loop",
    description: "Learn how asynchronous callbacks are processed.",
    lessonType: "article",
    articleContent: "The event loop coordinates asynchronous work in Node.js.",
    durationMinutes: 20,
    resources: [{ title: "Event Loop Notes", url: "https://example.com/resources/event-loop.pdf", type: "pdf" }],
    order: 2,
    status: "published"
  },
  {
    title: "Building Your First API",
    description: "Create a basic Express endpoint.",
    lessonType: "video",
    durationMinutes: 25,
    video: { provider: "custom", url: "https://example.com/videos/first-api" },
    order: 3,
    status: "draft"
  }
];

try {
  await connectDatabase();
  const courses = await Course.find().sort({ createdAt: 1 });

  if (!courses.length) throw new Error("No courses found. Run npm run seed:courses first.");

  for (const course of courses) {
    for (const lessonData of lessons) {
      // Insert once per course and keep the seed safe to rerun.
      await Lesson.updateOne(
        { course: course._id, order: lessonData.order },
        { $setOnInsert: { ...lessonData, course: course._id } },
        { upsert: true }
      );
    }

    const lessonIds = await Lesson.find({ course: course._id }).distinct("_id");
    course.referencedLessonIds = lessonIds;
    await course.save();

    // Add the same sample lessons to the embedded representation for comparison.
    if (course.embeddedLessons.length === 0) {
      course.embeddedLessons = lessons;
      await course.save();
    }
  }

  console.log(`Referenced lessons available: ${await Lesson.countDocuments()}`);
} catch (error) {
  console.error("Lesson seeding failed:", error.message);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
