import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const IGNORED = new Set(["node_modules",".git","dist","coverage",".next",".cache","build","vendor"]);
export function pathExists(target: string): boolean { return existsSync(target); }
export function isDirectory(target: string): boolean { try { return statSync(target).isDirectory(); } catch { return false; } }
export function readText(target: string): string | undefined {
  try {
    if (statSync(target).size > 1_000_000) return undefined;
    const text = readFileSync(target, "utf8");
    return text.replace(/^\uFEFF/, "");
  } catch { return undefined; }
}
export function listFiles(root: string): string[] {
  if (!existsSync(root)) return [];
  const out: string[] = [];
  const pending = [root];
  while (pending.length > 0 && out.length < 10000) {
    const dir = pending.pop(); if (!dir) continue;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (IGNORED.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) pending.push(full); else if (entry.isFile()) out.push(full);
    }
  }
  return out.sort();
}
export function toRelative(root: string, target: string): string { const rel = path.relative(root, target); return rel.split(path.sep).join("/") || "."; }
