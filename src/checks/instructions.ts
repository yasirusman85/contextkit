import path from "node:path";
import { pathExists, readText } from "../util/files.js";
import { makeFinding } from "../finding.js";
import type { Finding } from "../types.js";

const INSTRUCTION_FILES = ["AGENTS.md", "CLAUDE.md", ".github/copilot-instructions.md", ".cursor/rules.md"];

export interface InstructionFile { path: string; content: string; }

export function loadInstructionFiles(root: string): InstructionFile[] {
  const files: InstructionFile[] = [];
  for (const relative of INSTRUCTION_FILES) {
    const absolute = path.resolve(root, relative);
    if (!pathExists(absolute)) continue;
    const content = readText(absolute);
    if (content !== undefined) files.push({ path: relative, content });
  }
  return files;
}

export function checkInstructionPresence(root: string, files: InstructionFile[]): Finding[] {
  const findings: Finding[] = [];
  if (!files.some((file) => file.path === "AGENTS.md")) {
    findings.push(makeFinding("CK_CLR_001", "AGENTS.md", "No AGENTS.md found at repo root.", root, "Add an AGENTS.md with setup, test, and coding rules."));
  }
  return findings;
}

export function checkInstructionQuality(files: InstructionFile[]): Finding[] {
  const findings: Finding[] = [];
  for (const file of files) {
    const lines = file.content.split(/\r?\n/).length;
    if (lines > 250) findings.push(makeFinding("CK_CLR_002", file.path, `Instruction file is ${lines} lines long.`, `${lines} lines`, "Split into short sections and move deep detail to docs."));
    if (!/^#\s+/m.test(file.content)) findings.push(makeFinding("CK_CLR_003", file.path, "Instruction file has no markdown heading.", file.path, "Add clear headings like Setup, Test, and Conventions."));
    if (/\b(TODO|FIXME|TBD)\b/i.test(file.content)) findings.push(makeFinding("CK_HYG_001", file.path, "Instruction file contains unresolved TODO/FIXME/TBD marker.", "TODO/FIXME/TBD", "Resolve or remove placeholder instructions."));
    const secret = file.content.match(/(api[_-]?key|token|secret|password|authorization)\s*[:=]\s*["']?([A-Za-z0-9_\-\.]{8,})/i);
    if (secret && !/\[redacted\]|example|placeholder|your_|<|changeme/i.test(secret[2] ?? "")) {
      findings.push(makeFinding("CK_SEC_001", file.path, "Instruction file appears to contain a literal secret.", `${secret[1]}=...`, "Remove the value, rotate it if committed, and use an environment variable."));
    }
  }
  return findings;
}

export function checkStalePaths(root: string, files: InstructionFile[]): Finding[] {
  const findings: Finding[] = [];
  for (const file of files) {
    const matches = file.content.matchAll(/`((?:src|test|docs|app|packages)\/[A-Za-z0-9._\/-]+)`/g);
    for (const match of matches) {
      const rel = match[1];
      if (!rel) continue;
      if (!pathExists(path.resolve(root, rel))) {
        findings.push(makeFinding("CK_HYG_002", file.path, `Referenced path does not exist: ${rel}`, rel, "Update or remove stale path references."));
      }
    }
  }
  return findings;
}
