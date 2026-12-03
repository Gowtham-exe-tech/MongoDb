import User from "../models/User.js";

// Find users who have a particular skill and minimum experience.
export function findUsersBySkill(skillName, minimumYears = 0) {
  return User.find({
    skills: {
      $elemMatch: {
        name: skillName,
        yearsOfExperience: { $gte: minimumYears }
      }
    }
  }).select("-passwordHash");
}

// Find users whose notification preferences allow course updates.
export function findUsersForCourseNotifications() {
  return User.find({
    "preferences.notifications.courseUpdates": true,
    accountStatus: "active"
  }).select("name email preferences.notifications");
}
