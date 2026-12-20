import { mkdirSync, writeFileSync } from "node:fs"; import path from "node:path";
export function writeOutput(content: string, out: string | undefined): void {
  if (!out) { process.stdout.write(`${content}\n`); return; }
  const dir = path.dirname(out); if (dir && dir !== ".") mkdirSync(dir, { recursive: true });
  writeFileSync(out, `${content}\n`, "utf8");
}
