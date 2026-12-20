import { makeFinding } from "../finding.js";
import type { Finding } from "../types.js";
import type { InstructionFile } from "./instructions.js";
import type { ProjectSignals } from "./project.js";

function mentions(content: string, patterns: RegExp[]): boolean {
  return patterns.some((pattern) => pattern.test(content));
}

export function checkCompleteness(files: InstructionFile[], signals: ProjectSignals): Finding[] {
  const findings: Finding[] = [];
  const content = files.map((file) => file.content).join("\n");
  const target = files[0]?.path ?? "AGENTS.md";

  if (signals.install && !mentions(content, [/\b(npm install|pnpm install|yarn install|bun install)\b/i])) {
    findings.push(makeFinding("CK_CTX_001", target, "No install/bootstrap command found in instructions.", signals.install, `Add install command: \`${signals.install}\`.`));
  }
  if ((signals.build || signals.typecheck || signals.lint) && !mentions(content, [/\b(build|typecheck|lint|check)\b/i])) {
    const command = signals.typecheck ?? signals.lint ?? signals.build ?? "npm run build";
    findings.push(makeFinding("CK_CTX_002", target, "No build/check command found in instructions.", command, `Add check command: \`${command}\`.`));
  }
  if (signals.test && !mentions(content, [/\b(test|pytest|vitest|jest|go test|cargo test)\b/i])) {
    findings.push(makeFinding("CK_CTX_003", target, "No test command found in instructions.", signals.test, `Add test command: \`${signals.test}\`.`));
  }
  if (signals.keyPaths.length > 0 && !mentions(content, [/\b(src|test|tests|docs|app|packages|architecture|entry)\b/i])) {
    findings.push(makeFinding("CK_CTX_004", target, "Instructions do not mention key project paths or architecture.", signals.keyPaths.join(", "), "Add a short map of key directories and entrypoints."));
  }
  return findings;
}
