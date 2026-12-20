<div align="center">

# ContextKit

### Your agent is smart.
### Your context is a mess.

Optimize project context and instruction files for AI coding agents.

[![CI](https://github.com/yasirusman85/contextkit/actions/workflows/ci.yml/badge.svg)](https://github.com/yasirusman85/contextkit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-111827.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](package.json)
[![Runtime deps](https://img.shields.io/badge/runtime_deps-0-2ea44f.svg)](package.json)
[![Reports](https://img.shields.io/badge/reports-JSON%20%7C%20HTML%20%7C%20SARIF-2563eb.svg)](#reports)

<br/>

`AGENTS.md` + `CLAUDE.md` + repo signals = **usable context**

<sub>Local-first. No API key. No network. No guessing.</sub>

</div>

---

## Why

Bad context makes good models waste tokens.

- stale commands in `AGENTS.md`
- missing test/lint instructions
- giant instruction files nobody reads
- conflicting Claude/Codex/OpenCode guidance
- secrets accidentally pasted into agent instructions

ContextKit scans your repo and tells you what to fix.

## Quick start

```bash
npm install
npm run build
node dist/src/cli.js scan .
```

Published-package shape:

```bash
npx contextkit scan .
```

## Example

```text
ContextKit v0.1.0  /repo

Files         2 instruction files · 1 package.json · 1 CI workflow
Context score 72/100  clarity 80 · completeness 65 · hygiene 70 · conflicts 75

[warn]  Missing test command                CK_CTX_003
        AGENTS.md
        No test command found in agent instructions.
        fix: Add the exact test command (`npm test`, `pytest`, etc.).

[high]  Possible secret in instruction file   CK_SEC_001
        .claude/settings.local.json
        evidence: API_KEY: [redacted]
        fix: Remove the value and rotate it if committed.
```

## What it checks

| Area | Checks |
|---|---|
| Instruction files | AGENTS.md / CLAUDE.md / Copilot instructions presence, size, structure, stale paths |
| Completeness | install/build/test/lint/typecheck commands, architecture hints, working rules |
| Hygiene | duplicate instructions, TODO markers, giant files, noisy boilerplate |
| Conflicts | contradictory commands/rules across instruction files |
| Safety | secrets/tokens accidentally embedded in instruction/config files |

## Commands

```bash
node dist/src/cli.js scan [path]          # full scan
node dist/src/cli.js init [path]          # print a starter AGENTS.md (non-destructive)
node dist/src/cli.js report [path] --html # HTML report
node dist/src/cli.js scan [path] --json
node dist/src/cli.js scan [path] --sarif
```

## Reports

- Terminal for quick fixes
- JSON for agents/scripts
- HTML for sharing
- SARIF for CI/code scanning

## Privacy

- No network calls.
- No API keys.
- File contents stay local; reports contain paths, rule ids, and redacted evidence.

## Development

```bash
npm install
npm run typecheck
npm test
```

## License

MIT
