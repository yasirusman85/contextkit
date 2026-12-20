<div align="center">

# ContextKit

<p align="center"><em>Your agent is smart. Your context is a mess.</em></p>

<p align="center">
<a href="https://github.com/yasirusman85/contextkit/actions/workflows/ci.yml"><img src="https://github.com/yasirusman85/contextkit/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-111111?style=flat-square" alt="MIT license"></a>
<a href="package.json"><img src="https://img.shields.io/badge/node-%3E%3D20-111111?style=flat-square" alt="Node 20 or newer"></a>
<a href="package.json"><img src="https://img.shields.io/badge/runtime%20deps-0-111111?style=flat-square" alt="Zero runtime dependencies"></a>
<a href="https://github.com/yasirusman85/contextkit"><img src="https://img.shields.io/github/stars/yasirusman85/contextkit?style=flat-square&color=111111&label=stars" alt="GitHub stars"></a>
</p>

<p align="center"><strong>Scores the instruction files your coding agents read, and the project signals behind them.</strong><br><sub>Local-first. No API key. No network. Zero runtime dependencies.</sub></p>

</div>

---

Your agent reads `AGENTS.md` on every run and believes every line of it. The test command in there was right in March. It is wrong now, and nobody has noticed.

ContextKit reads your instruction files and your project's scripts, checks them against each other, and tells you what to fix.

## Before / after

The agent gets this file:

```markdown
# Sample

TODO: fill this in

Run tests with npm run test maybe.
```

Running `contextkit scan` on the repo (`fixtures/sample-repo`) gives:

```text
ContextKit v0.1.0  /path/to/contextkit/fixtures/sample-repo

Files         1 instruction files · 1 package.json · 0 CI files
Context score 95/100 (A)  clarity 100 · completeness 82 · hygiene 91 · conflicts 100 · safety 100

Findings
[medium]  Unresolved TODO marker  CK_HYG_001
        AGENTS.md
        Instruction file contains unresolved TODO/FIXME/TBD marker.
        evidence: TODO/FIXME/TBD
        fix: Resolve or remove placeholder instructions.
[medium]  Missing install command  CK_CTX_001
        AGENTS.md
        No install/bootstrap command found in instructions.
        evidence: npm install
        fix: Add install command: `npm install`.
[medium]  Missing build or check command  CK_CTX_002
        AGENTS.md
        No build/check command found in instructions.
        evidence: npm run typecheck
        fix: Add check command: `npm run typecheck`.
[info]  Project commands detected  CK_OK_001
        package.json
        Detected project commands from repository files.
        evidence: npm install | npm run build | npm run typecheck | npm test
        fix: Keep these commands visible in AGENTS.md.
```

The file has a test line, but it is a sentence with "maybe" in it. The scanner does not flag that. It does flag the missing install and check commands, because the project has them in `package.json`.

## How it works

1. **Find instruction files.** It looks at the repo root for `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, and `.cursor/rules.md`.
2. **Read project signals.** It reads the root `package.json` scripts and the lockfile (`pnpm-lock.yaml`, `yarn.lock`, `bun.lock`/`bun.lockb`, otherwise npm).
3. **Run the checks.** Presence, structure, stale paths, completeness, conflicts, and secrets.
4. **Score.** Each category starts at 100. Every finding takes points off its category: critical 30, high 18, medium 9, low 3, info 0. The overall score is the average of the five categories. Grades: A at 90+, B at 80+, C at 70+, D at 60+, F below that.

Rules:

| ID | Category | Severity | Title |
|---|---|---|---|
| `CK_CLR_001` | clarity | medium | Missing AGENTS.md |
| `CK_CLR_002` | clarity | low | Instruction file is very large |
| `CK_CLR_003` | clarity | low | Instruction file lacks structure |
| `CK_CTX_001` | completeness | medium | Missing install command |
| `CK_CTX_002` | completeness | medium | Missing build or check command |
| `CK_CTX_003` | completeness | medium | Missing test command |
| `CK_CTX_004` | completeness | low | Missing architecture hint |
| `CK_HYG_001` | hygiene | medium | Unresolved TODO marker |
| `CK_HYG_002` | hygiene | medium | Stale path reference |
| `CK_CNF_001` | conflicts | high | Conflicting test commands |
| `CK_CNF_002` | conflicts | medium | Conflicting package managers |
| `CK_SEC_001` | safety | critical | Possible secret in context file |
| `CK_OK_001` | completeness | info | Project commands detected |

`CK_CLR_002` fires above 250 lines. `CK_HYG_002` checks backticked paths that start with `src/`, `test/`, `docs/`, `app/`, or `packages/`. `CK_OK_001` only appears when the project has a build, lint, typecheck, or test script.

## Install

Install from source:

```bash
git clone https://github.com/yasirusman85/contextkit.git
cd contextkit
npm install
npm run build
node dist/src/cli.js scan .
```

Needs Node 20 or newer. `npm link` puts a `contextkit` command on your PATH; the examples below use that name.

Development: `npm run typecheck`, then `npm test`. See [CONTRIBUTING.md](CONTRIBUTING.md).

That was it.

## Usage

| Command | What it does |
|---|---|
| `contextkit scan [path]` | Scan `path` (default `.`) and print the terminal report. |
| `contextkit init [path]` | Print a starter `AGENTS.md` built from the project's scripts. Writes nothing unless `--out` is set. |
| `contextkit report [path]` | Same scan, HTML output. |
| `contextkit explain [path]` | Accepted by the parser. Prints the same output as `scan`. |

| Option | What it does |
|---|---|
| `--json` | JSON output. |
| `--html` | HTML output. |
| `--sarif` | SARIF 2.1.0 output. |
| `--out <file>` | Write output to a file instead of stdout. Also turns color off. |
| `--no-color` | Disable color in terminal output. |
| `-h`, `--help` | Show usage. |
| `-v`, `--version` | Print the version. |

If more than one format flag is given, `--json` wins over `--sarif`, and `--sarif` wins over `--html`.

```bash
contextkit scan . --json --out reports/contextkit.json
contextkit init . > AGENTS.md
```

## CI

Exit codes:

- `0`: no critical or high findings.
- `1`: at least one critical or high finding. Medium and lower do not fail the run.
- `2`: bad arguments, or an unexpected error.

This repo's own [CI workflow](.github/workflows/ci.yml) runs typecheck and tests, then writes a JSON scan of the fixture. A step that uses SARIF looks like this:

```yaml
- run: node dist/src/cli.js scan . --sarif --out contextkit.sarif
```

## FAQ

**Does it need the network or an API key?**
No. The scanner reads local files and runs deterministic checks. It does not call a model or any service.

**Which files does it read?**
The four instruction files at the repo root and the root `package.json` (plus its lockfile for the package manager). It only lists `.github/workflows/` to count CI files. Files over 1 MB are skipped.

**Does a scan change anything?**
No. `scan` and `report` only read. `init` prints to stdout, and only writes a file when you pass `--out`.

**What counts as a secret?**
A line like `api_key`, `token`, `secret`, `password`, or `authorization` followed by `:` or `=` and a value of 8 or more characters. Values containing `example`, `placeholder`, `your_`, `<`, `changeme`, or `[redacted]` are ignored. The value is redacted in the report.

**What does the score mean?**
It is a deduction count with a letter on it. Fix the findings and the number goes up.

## License

[MIT](LICENSE). Use it, change it, ship it. The instruction files it scores are yours.
