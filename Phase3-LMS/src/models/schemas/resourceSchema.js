import mongoose from "mongoose";

const { Schema } = mongoose;

// Each resource is embedded because it belongs to one lesson.
const resourceSchema = new Schema({
  title: { type: String, required: true, trim: true },
  url: { type: String, required: true },
  type: { type: String, enum: ["pdf", "link", "code", "document"], required: true }
});

export default resourceSchema;
