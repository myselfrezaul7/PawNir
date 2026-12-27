#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const errors = [];

const REQUIRED_FILES = [
  "AGENTS.md",
  "PLAN.md",
  "CLAUDE.md",
  "GEMINI.md",
  ".github/copilot-instructions.md",
  ".cursor/rules/00-pawnir-core.mdc",
  ".cursor/rules/10-liquid-glass.mdc",
  ".cursor/rules/20-domain-data.mdc",
  ".cursor/rules/30-firebase-security.mdc",
  "src/app/AGENTS.md",
  "src/components/AGENTS.md",
  "src/services/AGENTS.md",
  "src/data/AGENTS.md",
  "docs/context/architecture.md",
  "docs/context/design-system-liquid-glass.md",
  "docs/context/consolidation-and-data.md",
  "docs/context/security-and-firebase.md",
  ".agents/skills/liquid-glass-ui/SKILL.md",
  ".agents/skills/update-vet-directory/SKILL.md",
  ".agents/skills/add-feature-route/SKILL.md",
  ".agents/skills/sync-context-docs/SKILL.md",
  ".agents/environment.json",
  "src/components/liquid-glass/index.ts",
];

for (const rel of REQUIRED_FILES) {
  if (!fs.existsSync(path.join(ROOT, rel))) {
    errors.push(`Missing required file: ${rel}`);
  }
}

// Keep Turn-1 AGENTS.md lean (<= 150 lines)
const agentsPath = path.join(ROOT, "AGENTS.md");
if (fs.existsSync(agentsPath)) {
  const lineCount = fs.readFileSync(agentsPath, "utf8").split(/\r?\n/).length;
  if (lineCount > 150) {
    errors.push(`AGENTS.md exceeds 150-line budget (${lineCount} lines). Move details to docs/context/.`);
  }
}

// Check internal markdown links in Layer 1 & Layer 2 docs
const LINK_CHECK_FILES = [
  "AGENTS.md",
  "CLAUDE.md",
  "GEMINI.md",
  ".github/copilot-instructions.md",
  "src/app/AGENTS.md",
  "src/components/AGENTS.md",
  "src/services/AGENTS.md",
  "src/data/AGENTS.md",
];

const mdLinkRegex = /\[[^\]]+\]\(([^)#]+)(?:#[^)]*)?\)/g;
for (const rel of LINK_CHECK_FILES) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue;
  const content = fs.readFileSync(full, "utf8");
  for (const match of content.matchAll(mdLinkRegex)) {
    const target = match[1].trim();
    if (/^(https?:|mailto:|tel:)/.test(target)) continue;
    const resolved = path.resolve(path.dirname(full), target);
    if (!fs.existsSync(resolved)) {
      errors.push(`Broken link in ${rel} -> ${target}`);
    }
  }
}

// Hygiene check: ensure zero unrelated analytics/CV files or terms sneak back in
const FORBIDDEN_PATTERN = new RegExp(["ross" + "mann", "\\bp" + "wc\\b"].join("|"), "i");
const SKIP_DIRS = new Set([".git", "node_modules", ".next", "out"]);
const SKIP_FILES = new Set(["pnpm-lock.yaml", "verify-context.mjs"]);
const TEXT_EXTS = new Set([".md", ".mdx", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".json", ".css", ".yml", ".yaml", ".txt", ".py", ".sql"]);

function scanDir(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) {
        scanDir(path.join(dir, entry.name));
      }
      continue;
    }
    if (SKIP_FILES.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    const rel = path.relative(ROOT, full);
    if (FORBIDDEN_PATTERN.test(rel)) {
      errors.push(`Forbidden legacy filename detected: ${rel}`);
      continue;
    }
    const ext = path.extname(entry.name).toLowerCase();
    if (!TEXT_EXTS.has(ext) && entry.name !== ".env.example") continue;
    const text = fs.readFileSync(full, "utf8");
    if (FORBIDDEN_PATTERN.test(text)) {
      errors.push(`Forbidden unrelated term detected in: ${rel}`);
    }
  }
}
scanDir(ROOT);

if (errors.length > 0) {
  console.error("Context verification FAILED:");
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(`PASS: PawNir context verification (${REQUIRED_FILES.length} files, links, budget & hygiene OK).`);
