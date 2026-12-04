import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";

// Count enrollments and calculate average progress for each course.
export async function courseEnrollmentReport() {
  return Enrollment.aggregate([
    {
      $group: {
        _id: "$course",
        enrollmentCount: { $sum: 1 },
        averageProgress: { $avg: "$progress.percentage" }
      }
    },
    {
      $lookup: {
        from: "courses",
        localField: "_id",
        foreignField: "_id",
        as: "course"
      }
    },
    { $unwind: "$course" },
    {
      $project: {
        _id: 0,
        courseId: "$course._id",
        courseTitle: "$course.title",
        enrollmentCount: 1,
        averageProgress: { $round: ["$averageProgress", 2] }
      }
    },
    { $sort: { enrollmentCount: -1 } }
  ]);
}

// Show user totals grouped by role.
export async function userRoleReport() {
  const User = (await import("../models/User.js")).default;
  return User.aggregate([
    { $group: { _id: "$role", totalUsers: { $sum: 1 } } },
    { $sort: { totalUsers: -1 } }
  ]);
}

export async function courseCategoryReport() {
  return Course.aggregate([
    { $group: { _id: "$category", courseCount: { $sum: 1 }, averagePrice: { $avg: "$price.amount" } } },
    { $sort: { courseCount: -1 } }
  ]);
}
