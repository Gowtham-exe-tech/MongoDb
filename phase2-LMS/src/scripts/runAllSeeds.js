import { spawnSync } from "node:child_process";

const scripts = [
  "src/scripts/seedCourses.js",
  "src/scripts/seedLessons.js",
  "src/scripts/seedEnrollments.js"
];

for (const script of scripts) {
  console.log(`\nRunning ${script}...`);
  const result = spawnSync(process.execPath, [script], { stdio: "inherit" });

  if (result.status !== 0) {
    console.error(`Stopped because ${script} failed.`);
    process.exit(result.status || 1);
  }
}

console.log("\nAll LMS seed steps completed.");
