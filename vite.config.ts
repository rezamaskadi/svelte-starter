import tailwindcss from "@tailwindcss/vite";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import pkg from "./package.json" with { type: "json" };
import { execSync } from "node:child_process";

// Resolve latest commit hash (short) for version exposure
let gitVersion: string | null = null;
// Check common CI/CD env vars for commit SHA first
const envCommit =
  process.env.COMMIT_SHA ||
  process.env.VITE_COMMIT_SHA ||
  process.env.VERCEL_GIT_COMMIT_SHA ||
  process.env.GITHUB_SHA ||
  process.env.SOURCE_VERSION ||
  process.env.RENDER_GIT_COMMIT ||
  process.env.CF_PAGES_COMMIT_SHA ||
  null;

try {
  // Prefer a short commit for readability
  gitVersion = execSync("git rev-parse HEAD").toString().trim();
} catch {
  gitVersion = null;
}

export default defineConfig({
  plugins: [tailwindcss(), sveltekit()],
  define: {
    // Prefer CI-provided commit SHA, then local Git commit, package.json version, then 'dev'
    __APP_VERSION__: JSON.stringify(
      envCommit ?? gitVersion ?? pkg.version ?? "dev",
    ),
  },
  optimizeDeps: {
    include: ["bits-ui"],
  },
});
