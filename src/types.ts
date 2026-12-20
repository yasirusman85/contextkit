export type Severity = "critical" | "high" | "medium" | "low" | "info";
export type Category = "clarity" | "completeness" | "hygiene" | "conflicts" | "safety";

export interface Finding {
  id: string;
  ruleId: string;
  category: Category;
  severity: Severity;
  title: string;
  detail: string;
  evidence: string;
  path: string;
  suggestion: string;
}

export interface FindingCounts { critical:number; high:number; medium:number; low:number; info:number; total:number; }
export interface CategoryScore { category: Category; score: number; deductions: number; }
export interface ContextScore { overall: number; grade: string; categories: CategoryScore[]; }
export interface Stats { instructionFiles:number; packageFiles:number; ciFiles:number; findings:number; }
export interface ScanResult { version:string; root:string; generatedAt:string; files:string[]; findings:Finding[]; stats:Stats; score:ContextScore; counts:FindingCounts; starter?: string; }
export interface ScanOptions { root: string; }
