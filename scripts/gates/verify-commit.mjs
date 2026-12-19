#!/usr/bin/env node
/**
 * Conventional Commit message verifier (worktree-safe).
 *
 * Allows:
 *   - Conventional Commits (incl. breaking `!`), subject <= 72 chars:
 *     `feat(api)!: replace legacy wire format`
 *   - Git-generated merge / revert lines: `Merge ...`, `Revert "..."`
 *
 * Resolves message path in worktrees where `.git` is a `gitdir:` pointer file.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const COMMIT_RE =
  /^(?:revert: )?(?:feat|fix|docs|dx|style|refactor|perf|test|workflow|build|ci|chore|types|wip|release)(?:\([^)]+\))?!?: .{1,72}$/;
const GIT_GENERATED_RE = /^(?:Merge (?:branch|pull request|remote-tracking branch|tag) |Revert ")/;

export function isValidCommitSubject(subject) {
  return COMMIT_RE.test(subject) || GIT_GENERATED_RE.test(subject);
}

function findGitPath(startDir) {
  let current = startDir;
  while (true) {
    const candidate = path.join(current, ".git");
    if (existsSync(candidate)) return candidate;
    const parent = path.dirname(current);
    if (parent === current) return null;
    current = parent;
  }
}

function resolveGitDir(gitPath) {
  try {
    if (statSync(gitPath).isDirectory()) return gitPath;
    const content = readFileSync(gitPath, "utf8").trim();
    if (content.startsWith("gitdir:")) {
      return path.resolve(path.dirname(gitPath), content.slice("gitdir:".length).trim());
    }
  } catch {
    return null;
  }
  return null;
}

function resolveMsgPath(argPath) {
  if (argPath && existsSync(argPath)) return argPath;
  if (process.env.GIT_DIR && existsSync(process.env.GIT_DIR)) {
    const dir = resolveGitDir(process.env.GIT_DIR);
    if (dir) return path.resolve(dir, "COMMIT_EDITMSG");
  }
  const gitPath = findGitPath(process.cwd());
  if (gitPath) {
    const dir = resolveGitDir(gitPath);
    if (dir) return path.resolve(dir, "COMMIT_EDITMSG");
  }
  return path.resolve(".git/COMMIT_EDITMSG");
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const msgPath = resolveMsgPath(process.argv[2]);
  const firstLine = readFileSync(msgPath, "utf8").trim().split(/\r?\n/)[0] ?? "";
  if (!isValidCommitSubject(firstLine)) {
    console.error(
      [
        "Invalid commit message format.",
        "Examples:",
        "  feat(auth): handle token refresh cancellation",
        "  feat(api)!: drop deprecated v1 endpoint",
        "  fix(queue): fence stale worker completion",
        "Keep the subject line <= 72 characters after the prefix.",
      ].join("\n"),
    );
    process.exit(1);
  }
}
