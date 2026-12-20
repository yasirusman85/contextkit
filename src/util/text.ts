export function normalize(value: string): string { return value.replace(/\s+/g, " ").trim(); }
export function truncate(value: string, max = 160): string { const n = normalize(value); return n.length <= max ? n : `${n.slice(0, max - 1)}…`; }
export function redactSecrets(value: string): string {
  return value.replace(/(api[_-]?key|token|secret|password|authorization)(["']?\s*[:=]\s*["']?)([^"',\s}]+)/gi, "$1$2[redacted]");
}
export function lineHas(content: string, pattern: RegExp): boolean { return pattern.test(content); }
