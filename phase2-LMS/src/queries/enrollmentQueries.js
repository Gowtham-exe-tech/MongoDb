import Enrollment from "../models/Enrollment.js";

export function findStudentActiveEnrollments(studentId) {
  return Enrollment.find({ student: studentId, status: "active" })
    .populate("course", "title category level");
}

export function findHighProgressEnrollments(minimumPercentage = 75) {
  return Enrollment.find({
    status: "active",
    "progress.percentage": { $gte: minimumPercentage }
  });
}
