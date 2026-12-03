import mongoose from "mongoose";
import { lessonFields } from "./schemas/lessonFields.js";

const { Schema, model } = mongoose;

const lessonSchema = new Schema({
  ...lessonFields,
  course: { type: Schema.Types.ObjectId, ref: "Course", required: true }
}, { timestamps: true });

// Prevent two referenced lessons in one course from having the same order.
lessonSchema.index(
  { course: 1, order: 1 },
  { unique: true, name: "unique_course_lesson_order" }
);

lessonSchema.index({ status: 1, lessonType: 1 }, { name: "lesson_status_type" });

const Lesson = model("Lesson", lessonSchema);
export default Lesson;
