import type { Finding } from "./types.js";
import { RULES } from "./rules.js";
import { redactSecrets, truncate } from "./util/text.js";

export function makeFinding(ruleId: string, path: string, detail: string, evidence: string, suggestion: string): Finding {
  const rule = RULES[ruleId];
  if (!rule) throw new Error(`Unknown rule: ${ruleId}`);
  const safeEvidence = truncate(redactSecrets(evidence));
  return {
    id: `${ruleId}:${path}:${safeEvidence}`,
    ruleId, category: rule.category, severity: rule.severity, title: rule.title,
    detail, evidence: safeEvidence, path, suggestion
  };
}
