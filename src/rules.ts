import type { Category, Severity } from "./types.js";
export interface RuleInfo { id:string; category:Category; severity:Severity; title:string; description:string; }
export const RULES: Record<string, RuleInfo> = {
  CK_CLR_001: { id:"CK_CLR_001", category:"clarity", severity:"medium", title:"Missing AGENTS.md", description:"No AGENTS.md found; agents may guess project conventions." },
  CK_CLR_002: { id:"CK_CLR_002", category:"clarity", severity:"low", title:"Instruction file is very large", description:"Large instruction files are expensive and easy to ignore." },
  CK_CLR_003: { id:"CK_CLR_003", category:"clarity", severity:"low", title:"Instruction file lacks structure", description:"Instruction files should use headings and short sections." },
  CK_CTX_001: { id:"CK_CTX_001", category:"completeness", severity:"medium", title:"Missing install command", description:"Agents need an explicit install/bootstrap command." },
  CK_CTX_002: { id:"CK_CTX_002", category:"completeness", severity:"medium", title:"Missing build or check command", description:"Agents need an explicit build/lint/typecheck command." },
  CK_CTX_003: { id:"CK_CTX_003", category:"completeness", severity:"medium", title:"Missing test command", description:"Agents need an explicit test command." },
  CK_CTX_004: { id:"CK_CTX_004", category:"completeness", severity:"low", title:"Missing architecture hint", description:"Agents work better with entrypoints and key directories." },
  CK_HYG_001: { id:"CK_HYG_001", category:"hygiene", severity:"medium", title:"Unresolved TODO marker", description:"Instruction files contain TODO/FIXME/TBD markers." },
  CK_HYG_002: { id:"CK_HYG_002", category:"hygiene", severity:"medium", title:"Stale path reference", description:"Instruction file references a path that does not exist." },
  CK_CNF_001: { id:"CK_CNF_001", category:"conflicts", severity:"high", title:"Conflicting test commands", description:"Instruction files disagree about the test command." },
  CK_CNF_002: { id:"CK_CNF_002", category:"conflicts", severity:"medium", title:"Conflicting package managers", description:"Instruction files mention multiple package managers." },
  CK_SEC_001: { id:"CK_SEC_001", category:"safety", severity:"critical", title:"Possible secret in context file", description:"Instruction or config file appears to contain a literal secret." },
  CK_OK_001: { id:"CK_OK_001", category:"completeness", severity:"info", title:"Project commands detected", description:"Detected commands from project files." }
};
export const RULE_LIST = Object.values(RULES);
