import { spawnSync } from "node:child_process";

// Prefer localhost + `adb reverse tcp:3000 tcp:3000` so CORS matches browser/dev.
process.env.CAPACITOR_SERVER_URL =
  process.env.CAPACITOR_SERVER_URL || "http://localhost:3000/login";

const result = spawnSync("npx", ["cap", "sync", "android"], {
  stdio: "inherit",
  env: process.env,
  shell: true,
});

process.exit(result.status ?? 1);
