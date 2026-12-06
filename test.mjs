// TDD-lite tests for the ETH Tomorrow entry (kit: entry.txt UTF-8, 1-600 chars).
// Run: node test.mjs  (from this directory; requires node >= 22)
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const mainTs = join(dir, "main.ts");
let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`);
  if (!ok) failures++;
}

function runMain(outDir) {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  const r = spawnSync("node", [mainTs], {
    cwd: dir,
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: outDir },
    encoding: "utf8",
  });
  return r;
}

const outA = join(dir, ".test-out-a");
const outB = join(dir, ".test-out-b");
const rA = runMain(outA);
check("run 1 exits 0", rA.status === 0, rA.stderr.trim().slice(0, 200));
const entryPath = join(outA, "entry.txt");
check("entry.txt exists", existsSync(entryPath));
let text = "";
if (existsSync(entryPath)) {
  text = readFileSync(entryPath, "utf8");
  check("entry.txt is 1-600 chars", text.length >= 1 && text.length <= 600, `${text.length} chars`);
  check("entry.txt not only whitespace", text.trim().length > 0);
  check("one exact price call $1,420", text.includes("$1,420"));
  check("invalidation level $1,300 named", text.includes("$1,300"));
  check("thesis names a mechanism (ETF flows + short covering)", /ETF/.test(text) && /cover/.test(text));
  check("no hedging both ways", !/could go either way|on the other hand|maybe/i.test(text));
  check("no make.fun/bounty meta words", !/make\.fun|bounty|entry|grading/i.test(text));
}
const rB = runMain(outB);
check("run 2 exits 0", rB.status === 0, rB.stderr.trim().slice(0, 200));
if (existsSync(entryPath) && existsSync(join(outB, "entry.txt"))) {
  const a = readFileSync(entryPath);
  const b = readFileSync(join(outB, "entry.txt"));
  check("two runs byte-identical", a.equals(b));
}
if (existsSync(outA)) {
  const names = readdirSync(outA);
  check("output holds no dotfile", !names.some((n) => n.startsWith("."), ), names.join(","));
}
// stdlib-only: main.ts imports only node:* modules
if (existsSync(mainTs)) {
  const src = readFileSync(mainTs, "utf8");
  const imports = [...src.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
  check("main.ts stdlib-only", imports.every((i) => i.startsWith("node:")), imports.join(", "));
}
rmSync(outA, { recursive: true, force: true });
rmSync(outB, { recursive: true, force: true });

console.log(failures === 0 ? "ALL TESTS PASSED" : `${failures} TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
