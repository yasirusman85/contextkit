import { makeFinding } from "../finding.js";
import type { Finding } from "../types.js";
import type { InstructionFile } from "./instructions.js";

function extract(content: string, pattern: RegExp): string[] {
  const values = new Set<string>();
  for (const match of content.matchAll(pattern)) {
    const value = match[1]?.trim();
    if (value) values.add(value);
  }
  return [...values];
}

export function checkConflicts(files: InstructionFile[]): Finding[] {
  const findings: Finding[] = [];
  const testCommands = new Set<string>();
  const packageManagers = new Set<string>();

  for (const file of files) {
    for (const command of extract(file.content, /\b((?:npm|pnpm|yarn|bun)\s+(?:run\s+)?test)\b/gi)) testCommands.add(command.toLowerCase());
    for (const pm of extract(file.content, /\b(npm|pnpm|yarn|bun)\s+(?:install|run|test|build)\b/gi)) packageManagers.add(pm.toLowerCase());
  }

  if (testCommands.size > 1) {
    const [first, ...rest] = [...testCommands];
    findings.push(makeFinding("CK_CNF_001", "instruction files", "Instruction files disagree about the test command.", [first, ...rest].join(" | "), "Pick one canonical test command and use it everywhere."));
  }
  if (packageManagers.size > 1) {
    findings.push(makeFinding("CK_CNF_002", "instruction files", "Instruction files mention multiple package managers.", [...packageManagers].join(", "), "Standardize on one package manager in instructions."));
  }
  return findings;
}
