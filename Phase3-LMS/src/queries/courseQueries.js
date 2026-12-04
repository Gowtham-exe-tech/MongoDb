import Course from "../models/Course.js";

export function findCoursesWithAllTags(tags) {
  return Course.find({ tags: { $all: tags }, status: "published" });
}

export function findFreeBeginnerCourses() {
  return Course.find({
    level: "beginner",
    "price.isFree": true,
    status: "published"
  });
}

export function searchCourseText(searchTerm) {
  return Course.find({
    $or: [
      { title: { $regex: searchTerm, $options: "i" } },
      { description: { $regex: searchTerm, $options: "i" } },
      { tags: { $in: [new RegExp(searchTerm, "i")] } }
    ]
  });
}
