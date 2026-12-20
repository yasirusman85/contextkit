import path from "node:path";
import { checkCompleteness } from "./checks/completeness.js";
import { checkConflicts } from "./checks/conflicts.js";
import { checkInstructionPresence, checkInstructionQuality, checkStalePaths, loadInstructionFiles } from "./checks/instructions.js";
import { detectProjectSignals } from "./checks/project.js";
import { makeFinding } from "./finding.js";
import { computeScore, countFindings } from "./scorecard.js";
import { listFiles, toRelative } from "./util/files.js";
import type { ScanResult } from "./types.js";
import { VERSION } from "./version.js";

export function scan(target: string): ScanResult {
  const root = path.resolve(target);
  const instructionFiles = loadInstructionFiles(root);
  const signals = detectProjectSignals(root);
  const allFiles = listFiles(root).map((file) => toRelative(root, file));

  const findings = [
    ...checkInstructionPresence(root, instructionFiles),
    ...checkInstructionQuality(instructionFiles),
    ...checkStalePaths(root, instructionFiles),
    ...checkCompleteness(instructionFiles, signals),
    ...checkConflicts(instructionFiles)
  ];

  if (signals.test || signals.build || signals.typecheck || signals.lint) {
    findings.push(makeFinding("CK_OK_001", "package.json", "Detected project commands from repository files.", [signals.install, signals.build, signals.typecheck, signals.lint, signals.test].filter(Boolean).join(" | "), "Keep these commands visible in AGENTS.md."));
  }

  const counts = countFindings(findings);
  const score = computeScore(findings);

  return {
    version: VERSION,
    root: root.split(path.sep).join("/"),
    generatedAt: new Date().toISOString(),
    files: allFiles.filter((file) => /AGENTS\.md|CLAUDE\.md|copilot-instructions|package\.json|\.github\/workflows/.test(file)),
    findings,
    stats: {
      instructionFiles: instructionFiles.length,
      packageFiles: allFiles.filter((file) => file.endsWith("package.json")).length,
      ciFiles: allFiles.filter((file) => file.includes(".github/workflows/")).length,
      findings: findings.length
    },
    score,
    counts
  };
}

export function generateStarter(target: string): string {
  const root = path.resolve(target);
  const signals = detectProjectSignals(root);
  const keyDirs = signals.keyPaths.length > 0 ? signals.keyPaths.map((entry) => `- \`${entry}/\``).join("\n") : "- `src/`";
  return `# AGENTS.md

## Setup
- Install: \`${signals.install ?? "npm install"}\`

## Commands
- Build: \`${signals.build ?? "npm run build"}\`
- Typecheck: \`${signals.typecheck ?? "npm run typecheck"}\`
- Test: \`${signals.test ?? "npm test"}\`

## Project map
${keyDirs}

## Working rules
- Read relevant files before editing.
- Keep changes small and verify with the commands above.
- Never commit secrets.
`;
}
