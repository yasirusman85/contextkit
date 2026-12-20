import type { ScanResult, Finding } from "../types.js";
import { VERSION } from "../version.js";

const COLORS: Record<string,string> = { critical:"\u001b[35m", high:"\u001b[31m", medium:"\u001b[33m", low:"\u001b[36m", info:"\u001b[90m" };
const RESET = "\u001b[0m";
function paint(text: string, color: string | undefined, noColor: boolean): string { return !noColor && color ? `${color}${text}${RESET}` : text; }

function line(item: Finding, noColor: boolean): string[] {
  return [
    `${paint(`[${item.severity}]`, COLORS[item.severity], noColor)}  ${item.title}  ${paint(item.ruleId, "\u001b[2m", noColor)}`,
    `        ${item.path}`,
    `        ${item.detail}`,
    `        evidence: ${item.evidence}`,
    `        fix: ${item.suggestion}`
  ];
}

export function renderTerminal(result: ScanResult, noColor = false): string {
  const lines = [
    `${paint(`ContextKit v${VERSION}`, "\u001b[36m", noColor)}  ${result.root}`,
    "",
    `Files         ${result.stats.instructionFiles} instruction files · ${result.stats.packageFiles} package.json · ${result.stats.ciFiles} CI files`,
    `Context score ${result.score.overall}/100 (${result.score.grade})  ${result.score.categories.map((c) => `${c.category} ${c.score}`).join(" · ")}`,
    ""
  ];
  if (result.findings.length === 0) { lines.push("No findings."); return lines.join("\n"); }
  lines.push("Findings");
  for (const item of result.findings) lines.push(...line(item, noColor));
  return lines.join("\n");
}

export function renderStarter(starter: string): string {
  return starter;
}
