import path from "node:path";
import { pathExists, readText } from "../util/files.js";

export interface ProjectSignals {
  packageManager: string;
  install: string | undefined;
  build: string | undefined;
  test: string | undefined;
  lint: string | undefined;
  typecheck: string | undefined;
  hasCi: boolean;
  keyPaths: string[];
}

function detectPackageManager(root: string): string {
  if (pathExists(path.resolve(root, "pnpm-lock.yaml"))) return "pnpm";
  if (pathExists(path.resolve(root, "yarn.lock"))) return "yarn";
  if (pathExists(path.resolve(root, "bun.lockb")) || pathExists(path.resolve(root, "bun.lock"))) return "bun";
  return "npm";
}

export function detectProjectSignals(root: string): ProjectSignals {
  const pm = detectPackageManager(root);
  const pkgText = readText(path.resolve(root, "package.json"));
  let scripts: Record<string, string> = {};
  if (pkgText) {
    try {
      const pkg = JSON.parse(pkgText) as { scripts?: Record<string, string> };
      scripts = pkg.scripts ?? {};
    } catch {
      scripts = {};
    }
  }
  const run = (name: string) => (scripts[name] ? (pm === "npm" ? `npm run ${name}` : `${pm} run ${name}`) : undefined);
  const install = pm === "npm" ? "npm install" : pm === "yarn" ? "yarn install" : `${pm} install`;
  const build = run("build");
  const test = scripts["test"] ? (pm === "npm" ? "npm test" : `${pm} test`) : undefined;
  const lint = run("lint");
  const typecheck = run("typecheck") ?? run("check");

  const keyPaths = ["src", "test", "tests", "docs", "app", "packages"]
    .filter((entry) => pathExists(path.resolve(root, entry)));

  const hasCi = pathExists(path.resolve(root, ".github/workflows"));

  return { packageManager: pm, install, build, test, lint, typecheck, hasCi, keyPaths };
}
