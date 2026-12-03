import mongoose from "mongoose";

const { Schema, model } = mongoose;

const paymentSchema = new Schema({
  provider: { type: String, enum: ["razorpay", "stripe", "manual", "free"], default: "free" },
  transactionId: { type: String, default: "" },
  amount: { type: Number, min: 0, default: 0 },
  currency: { type: String, default: "INR" },
  status: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending" },
  paidAt: { type: Date, default: null }
}, { _id: false });

const enrollmentSchema = new Schema({
  student: { type: Schema.Types.ObjectId, ref: "User", required: true },
  course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
  instructor: { type: Schema.Types.ObjectId, ref: "User", required: true },
  status: { type: String, enum: ["active", "completed", "cancelled", "suspended"], default: "active" },
  enrolledAt: { type: Date, default: Date.now },
  completedAt: { type: Date, default: null },
  progress: {
    percentage: { type: Number, min: 0, max: 100, default: 0 },
    completedLessonIds: [{ type: Schema.Types.ObjectId, ref: "Lesson" }],
    lastAccessedAt: { type: Date, default: null }
  },
  payment: { type: paymentSchema, default: () => ({}) },
  source: { type: String, enum: ["website", "mobile", "admin"], default: "website" }
}, { timestamps: true });

// A student can enroll in a particular course only once.
enrollmentSchema.index(
  { student: 1, course: 1 },
  { unique: true, name: "unique_student_course_enrollment" }
);
enrollmentSchema.index({ course: 1, status: 1 }, { name: "enrollment_course_status" });
enrollmentSchema.index({ student: 1, status: 1 }, { name: "enrollment_student_status" });

enrollmentSchema.pre("validate", function (next) {
  if (this.progress?.percentage === 100 && this.status === "active") {
    this.status = "completed";
    this.completedAt = this.completedAt || new Date();
  }
  next();
});

const Enrollment = model("Enrollment", enrollmentSchema);
export default Enrollment;
