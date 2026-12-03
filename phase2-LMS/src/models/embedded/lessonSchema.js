import mongoose from "mongoose";
import { lessonFields } from "../schemas/lessonFields.js";

const { Schema } = mongoose;

// This schema is stored inside Course documents; it does not create a collection.
const embeddedLessonSchema = new Schema(lessonFields);

export default embeddedLessonSchema;
