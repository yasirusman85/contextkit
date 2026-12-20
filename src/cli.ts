import { scan, generateStarter } from "./engine.js";
import { writeOutput } from "./reports/index.js";
import { renderHtml } from "./reports/html.js";
import { renderJson } from "./reports/json.js";
import { renderSarif } from "./reports/sarif.js";
import { renderStarter, renderTerminal } from "./reports/terminal.js";
import { VERSION } from "./version.js";

type Command = "scan" | "init" | "report" | "explain";
interface Cli { command: Command; target: string; json: boolean; html: boolean; sarif: boolean; out?: string; noColor: boolean; help: boolean; version: boolean; errors: string[]; }

const USAGE = `ContextKit v${VERSION}

Usage:
  contextkit scan [path]      Scan context/instruction quality
  contextkit init [path]      Print a starter AGENTS.md
  contextkit report [path]    HTML report
  contextkit explain [path]   Explain score

Options:
  --json      JSON output
  --html      HTML output
  --sarif     SARIF output
  --out <f>   Write output to file
  --no-color  Disable color
  --help      Show help
  --version   Show version
`;

function parse(argv: string[]): Cli {
  const cli: Cli = { command: "scan", target: ".", json: false, html: false, sarif: false, noColor: false, help: false, version: false, errors: [] };
  let cmdSet = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]; if (!arg) continue;
    if (arg === "--help" || arg === "-h") { cli.help = true; continue; }
    if (arg === "--version" || arg === "-v") { cli.version = true; continue; }
    if (arg === "--json") { cli.json = true; continue; }
    if (arg === "--html") { cli.html = true; continue; }
    if (arg === "--sarif") { cli.sarif = true; continue; }
    if (arg === "--no-color") { cli.noColor = true; continue; }
    if (arg === "--out") { const v = argv[++i]; if (!v) cli.errors.push("--out requires a value"); else cli.out = v; continue; }
    if (arg.startsWith("--")) { cli.errors.push(`Unknown option: ${arg}`); continue; }
    if (!cmdSet) {
      if (["scan","init","report","explain"].includes(arg)) { cli.command = arg as Command; cmdSet = true; }
      else cli.errors.push(`Unknown command: ${arg}`);
      continue;
    }
    if (cli.target === ".") { cli.target = arg; continue; }
    cli.errors.push(`Unexpected argument: ${arg}`);
  }
  return cli;
}

function main(): void {
  const cli = parse(process.argv.slice(2));
  if (cli.version) { process.stdout.write(`${VERSION}\n`); return; }
  if (cli.help) { process.stdout.write(USAGE); return; }
  if (cli.errors.length > 0) { process.stderr.write(`${cli.errors.join("\n")}\n\n${USAGE}`); process.exitCode = 2; return; }

  if (cli.command === "init" && !cli.json && !cli.html && !cli.sarif) {
    writeOutput(renderStarter(generateStarter(cli.target)), cli.out);
    return;
  }

  const result = scan(cli.target);
  if (cli.command === "init") (result as any).starter = generateStarter(cli.target);
  const noColor = cli.noColor || Boolean(cli.out);
  const content = cli.json ? renderJson(result)
    : cli.sarif ? renderSarif(result)
    : (cli.html || cli.command === "report") ? renderHtml(result)
    : renderTerminal(result, noColor);
  writeOutput(content, cli.out);

  if (result.counts.critical > 0 || result.counts.high > 0) process.exitCode = 1;
}

try { main(); } catch (error) { const msg = error instanceof Error ? error.message : String(error); process.stderr.write(`contextkit: ${msg}\n`); process.exitCode = 2; }
