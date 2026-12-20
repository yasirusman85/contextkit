import type { Category, CategoryScore, ContextScore, Finding, FindingCounts, Severity } from "./types.js";

const CATEGORIES: Category[] = ["clarity", "completeness", "hygiene", "conflicts", "safety"];
const DEDUCTIONS: Record<Severity, number> = { critical: 30, high: 18, medium: 9, low: 3, info: 0 };

export function countFindings(findings: Finding[]): FindingCounts {
  return findings.reduce<FindingCounts>((acc, item) => {
    acc[item.severity] += 1; acc.total += 1; return acc;
  }, { critical:0, high:0, medium:0, low:0, info:0, total:0 });
}

function grade(score: number): string {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

export function computeScore(findings: Finding[]): ContextScore {
  const categories: CategoryScore[] = CATEGORIES.map((category) => {
    const deductions = findings.reduce((total, item) => item.category === category ? total + DEDUCTIONS[item.severity] : total, 0);
    return { category, deductions, score: Math.max(0, 100 - deductions) };
  });
  const overall = Math.round(categories.reduce((total, item) => total + item.score, 0) / categories.length);
  return { overall, grade: grade(overall), categories };
}
