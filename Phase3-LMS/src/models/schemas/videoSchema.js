import mongoose from "mongoose";

const { Schema } = mongoose;

// Video metadata is small and is only useful as part of its lesson.
const videoSchema = new Schema({
  provider: { type: String, enum: ["youtube", "vimeo", "custom"], default: "custom" },
  videoId: { type: String, default: "" },
  url: { type: String, default: "" }
}, { _id: false });

export default videoSchema;
