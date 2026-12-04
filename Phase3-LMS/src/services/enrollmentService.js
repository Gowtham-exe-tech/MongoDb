import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";

export async function createEnrollment(payload) {
  const course = await Course.findById(payload.course);
  if (!course) {
    const error = new Error("Course not found.");
    error.status = 404;
    throw error;
  }

  return Enrollment.create({
    ...payload,
    instructor: payload.instructor || course.instructor
  });
}

export async function listEnrollments(filters = {}) {
  const query = {};
  if (filters.student) query.student = filters.student;
  if (filters.course) query.course = filters.course;
  if (filters.status) query.status = filters.status;

  return Enrollment.find(query)
    .populate("student", "name email")
    .populate("course", "title slug")
    .populate("instructor", "name email")
    .sort({ enrolledAt: -1 });
}

export async function updateProgress(id, percentage, completedLessonIds) {
  return Enrollment.findByIdAndUpdate(
    id,
    {
      $set: {
        "progress.percentage": percentage,
        "progress.completedLessonIds": completedLessonIds,
        "progress.lastAccessedAt": new Date()
      }
    },
    { new: true, runValidators: true }
  );
}
