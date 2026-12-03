import Enrollment from "../models/Enrollment.js";

// $unwind turns each completed lesson id into a separate pipeline row.
export function completedLessonCounts() {
  return Enrollment.aggregate([
    { $unwind: "$progress.completedLessonIds" },
    {
      $group: {
        _id: "$course",
        completedLessonCount: { $sum: 1 }
      }
    },
    { $sort: { completedLessonCount: -1 } }
  ]);
}

// $facet runs multiple report pipelines over the same matched enrollment set.
export function enrollmentDashboard() {
  return Enrollment.aggregate([
    {
      $facet: {
        byStatus: [
          { $group: { _id: "$status", count: { $sum: 1 } } }
        ],
        progressBands: [
          {
            $bucket: {
              groupBy: "$progress.percentage",
              boundaries: [0, 25, 50, 75, 100, 101],
              default: "unknown",
              output: { total: { $sum: 1 } }
            }
          }
        ]
      }
    }
  ]);
}
