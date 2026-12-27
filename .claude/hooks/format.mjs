// PostToolUse hook: run Prettier on the file Claude just edited or wrote.
// Reads the hook payload from stdin. Never blocks Claude: always exits 0.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const FORMATTABLE = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".json",
  ".css",
  ".md",
  ".mdx",
  ".yml",
  ".yaml",
]);

let input = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => (input += chunk));
process.stdin.on("end", () => {
  try {
    const payload = JSON.parse(input);
    const filePath = payload?.tool_input?.file_path;
    if (typeof filePath !== "string" || !filePath) return;

    const projectDir = path.resolve(process.env.CLAUDE_PROJECT_DIR || payload.cwd || process.cwd());
    const target = path.resolve(filePath);

    // Only format files inside this project, with a known extension.
    const rel = path.relative(projectDir, target);
    if (rel.startsWith("..") || path.isAbsolute(rel)) return;
    if (!FORMATTABLE.has(path.extname(target).toLowerCase())) return;

    const prettier = path.join(projectDir, "node_modules", "prettier", "bin", "prettier.cjs");
    if (!existsSync(prettier) || !existsSync(target)) return;

    // Argument list (no shell), so paths with spaces are safe.
    // Prettier still honours .prettierignore for explicit paths.
    const result = spawnSync(
      process.execPath,
      [prettier, "--write", "--ignore-unknown", "--log-level", "warn", target],
      { cwd: projectDir, encoding: "utf8", timeout: 20000 },
    );
    if (result.status !== 0 && result.stderr) {
      process.stderr.write(`prettier: ${result.stderr.trim()}\n`);
    }
  } catch (error) {
    process.stderr.write(
      `format hook skipped: ${error instanceof Error ? error.message : error}\n`,
    );
  }
});
