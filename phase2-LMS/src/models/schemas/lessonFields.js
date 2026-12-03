import resourceSchema from "./resourceSchema.js";
import videoSchema from "./videoSchema.js";

// Shared fields keep embedded and referenced lesson documents consistent.
export const lessonFields = {
  title: { type: String, required: true, trim: true, maxlength: 150 },
  description: { type: String, maxlength: 1000, default: "" },
  lessonType: { type: String, enum: ["video", "article", "quiz", "live_session"], required: true },
  video: { type: videoSchema, default: () => ({}) },
  articleContent: { type: String, default: "" },
  durationMinutes: { type: Number, min: 0, default: 0 },
  resources: { type: [resourceSchema], default: [] },
  order: { type: Number, min: 1, required: true },
  isPreview: { type: Boolean, default: false },
  status: { type: String, enum: ["draft", "published", "archived"], default: "draft" },
  publishedAt: { type: Date, default: null }
};
