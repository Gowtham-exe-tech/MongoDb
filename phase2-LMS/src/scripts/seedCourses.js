import mongoose from "mongoose";
import { connectDatabase, disconnectDatabase } from "../config/database.js";
import Course from "../models/Course.js";
import User from "../models/User.js";

const courseData = [
  {
    title: "Node.js Backend Development",
    slug: "nodejs-backend-development",
    subtitle: "Build production-style APIs with Node.js",
    description: "Learn Node.js, Express, MongoDB and API design.",
    category: "Backend Development",
    tags: ["nodejs", "express", "mongodb", "api"],
    level: "intermediate",
    price: { amount: 1499, currency: "INR", isFree: false },
    status: "published"
  },
  {
    title: "MongoDB Schema Design",
    slug: "mongodb-schema-design",
    subtitle: "Model real-world data with MongoDB",
    description: "Learn embedding, referencing, indexes and aggregation.",
    category: "Database",
    tags: ["mongodb", "mongoose", "aggregation"],
    level: "advanced",
    price: { amount: 999, currency: "INR", isFree: false },
    status: "published"
  },
  {
    title: "JavaScript Fundamentals",
    slug: "javascript-fundamentals",
    subtitle: "Build a strong JavaScript foundation",
    description: "Learn modern JavaScript and asynchronous programming.",
    category: "Programming",
    tags: ["javascript", "es6", "async"],
    level: "beginner",
    price: { amount: 0, currency: "INR", isFree: true },
    status: "published"
  }
];

try {
  await connectDatabase();

  const instructor = await User.findOne({ role: "instructor", accountStatus: "active" });
  if (!instructor) throw new Error("No active instructor found. Check your User collection.");

  for (const item of courseData) {
    await Course.updateOne(
      { slug: item.slug },
      { $setOnInsert: { ...item, instructor: instructor._id } },
      { upsert: true }
    );
  }

  console.log(`Course seed completed. Courses available: ${await Course.countDocuments()}`);
} catch (error) {
  console.error("Course seeding failed:", error.message);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
