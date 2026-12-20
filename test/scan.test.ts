import assert from "node:assert/strict";
import test from "node:test";
import path from "node:path";
import { scan, generateStarter } from "../src/index.js";
import { renderHtml } from "../src/reports/html.js";
import { renderSarif } from "../src/reports/sarif.js";

const FIXTURE = path.resolve(process.cwd(), "fixtures", "sample-repo");

test("scan finds missing context guidance", () => {
  const result = scan(FIXTURE);
  assert.ok(result.findings.some((item) => item.ruleId === "CK_CTX_001"));
  assert.ok(result.findings.some((item) => item.ruleId === "CK_CTX_002"));
  assert.ok(result.findings.some((item) => item.ruleId === "CK_HYG_001"));
  assert.ok(result.score.overall < 100);
});

test("starter includes detected commands", () => {
  const starter = generateStarter(FIXTURE);
  assert.match(starter, /npm test/);
  assert.match(starter, /npm run build/);
  assert.match(starter, /## Project map/);
});

test("renders html and sarif", () => {
  const result = scan(FIXTURE);
  assert.ok(renderHtml(result).includes("<!doctype html>"));
  const sarif = JSON.parse(renderSarif(result)) as { version: string; runs: unknown[] };
  assert.equal(sarif.version, "2.1.0");
  assert.equal(sarif.runs.length, 1);
});
