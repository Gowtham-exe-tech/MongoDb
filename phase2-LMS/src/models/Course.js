import mongoose from "mongoose";
import embeddedLessonSchema from "./embedded/lessonSchema.js";

const { Schema, model } = mongoose;

const courseSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  slug: { type: String, required: true, lowercase: true, trim: true },
  subtitle: { type: String, maxlength: 250, default: "" },
  description: { type: String, maxlength: 5000, default: "" },
  instructor: { type: Schema.Types.ObjectId, ref: "User", required: true },
  category: { type: String, required: true, trim: true },
  tags: { type: [String], default: [] },
  level: { type: String, enum: ["beginner", "intermediate", "advanced", "all_levels"], default: "beginner" },
  language: { type: String, default: "en" },
  price: {
    amount: { type: Number, min: 0, default: 0 },
    currency: { type: String, default: "INR" },
    isFree: { type: Boolean, default: false }
  },
  status: { type: String, enum: ["draft", "published", "archived"], default: "draft" },
  thumbnail: { url: { type: String, default: "" }, publicId: { type: String, default: "" } },

  // Embedded approach: lessons are stored inside this course document.
  embeddedLessons: { type: [embeddedLessonSchema], default: [] },

  // Referenced approach: lesson documents live in the separate lessons collection.
  referencedLessonIds: [{ type: Schema.Types.ObjectId, ref: "Lesson" }],

  stats: {
    totalStudents: { type: Number, min: 0, default: 0 },
    averageRating: { type: Number, min: 0, max: 5, default: 0 },
    totalReviews: { type: Number, min: 0, default: 0 }
  },
  publishedAt: { type: Date, default: null }
}, { timestamps: true });

courseSchema.index({ slug: 1 }, { unique: true, name: "unique_course_slug" });
courseSchema.index({ instructor: 1, status: 1 }, { name: "course_instructor_status" });
courseSchema.index({ category: 1, level: 1, status: 1 }, { name: "course_category_level_status" });
courseSchema.index({ tags: 1 }, { name: "course_tags" });

// Instance method: calculate course duration from embedded lessons.
courseSchema.methods.calculateEmbeddedDuration = function () {
  return this.embeddedLessons.reduce((total, lesson) => total + lesson.durationMinutes, 0);
};

// Static method: find published courses in a category.
courseSchema.statics.findPublishedByCategory = function (category) {
  return this.find({ category, status: "published" }).populate("instructor", "name email");
};

const Course = model("Course", courseSchema);
export default Course;
