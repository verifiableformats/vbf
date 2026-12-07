// Proves the repository agrees with itself and with the verifier.
//
// 1. Every pack passes its own examples with `verify test-pack`.
// 2. The example apps, and every file a skill shows, pass `verify check`.
// 3. Every rule has a problem on the specification's problems page and at least one example that must fail with it,
//    and every example file is listed in its pack's cases.
//
// The verifier is taken from $VERIFY, or `verify` on the PATH. Run with `node tools/conformance.mjs`.

import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";
import { tmpdir } from "node:os";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const packsDir = join(root, "packs");
const verify = process.env.VERIFY ?? "verify";
const failures = [];

const run = (args) => {
  const result = spawnSync(verify, args, { cwd: root, encoding: "utf8" });
  if (result.error) throw new Error(`cannot run ${verify}: ${result.error.message}`);
  return result;
};
const files = (dir, suffix) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? files(join(dir, entry.name), suffix)
      : entry.name.endsWith(suffix)
        ? [join(dir, entry.name)]
        : [],
  );
const checkFile = (file, label) => {
  const result = run(["check", file, "--pack", "packs/core", "--packs", "packs"]);
  if (result.status !== 0) failures.push(`${label}: ${(result.stdout + result.stderr).trim()}`);
};

// 1. Each pack against its own examples.
const packs = readdirSync(packsDir).sort();
for (const pack of packs) {
  const result = run(["test-pack", join("packs", pack), "--packs", "packs"]);
  if (result.status !== 0) failures.push(`packs/${pack}: ${(result.stdout + result.stderr).trim()}`);
}

// 2. Example apps and the files skills show.
const examples = files(join(root, "examples"), ".vbf.json");
for (const file of examples) checkFile(file, relative(root, file));
const scratch = mkdtempSync(join(tmpdir(), "vbf-skill-"));
let shown = 0;
for (const file of files(join(root, "skills"), ".md")) {
  for (const block of readFileSync(file, "utf8").matchAll(/```json\n([\s\S]*?)```/g)) {
    if (!block[1].includes('"$schema": "vbf/0"')) continue;
    shown += 1;
    const copy = join(scratch, `shown-${shown}.vbf.json`);
    writeFileSync(copy, block[1]);
    checkFile(copy, `${relative(root, file)} (file ${shown})`);
  }
}
if (shown === 0) failures.push("skills: no skill shows a file");

// 3. Rules, the problems page and examples agree.
const problemsPage = readFileSync(join(root, "docs", "specification", "v0", "problems.md"), "utf8");
let rules = 0;
let cases = 0;
for (const pack of packs) {
  const dir = join(packsDir, pack);
  const ids = JSON.parse(readFileSync(join(dir, "rules.json"), "utf8")).map((rule) => rule.id);
  const listed = JSON.parse(readFileSync(join(dir, "examples", "cases.json"), "utf8")).cases;
  rules += ids.length;
  cases += listed.length;
  const failing = new Set(listed.flatMap((item) => item.problems ?? []));
  for (const id of [`${pack}.shape`, ...ids]) {
    if (!problemsPage.includes(`| \`${id}\` |`)) failures.push(`${id}: missing from the problems page`);
    if (!failing.has(id)) failures.push(`${id}: no example fails with it`);
  }
  const named = new Set(listed.map((item) => item.file));
  for (const file of files(join(dir, "examples"), ".vbf.json")) {
    const name = relative(join(dir, "examples"), file);
    if (!named.has(name)) failures.push(`packs/${pack}/examples/${name}: not in cases.json`);
  }
  for (const item of listed) {
    const inPass = item.file.startsWith("pass/");
    if (inPass !== item.valid) failures.push(`packs/${pack}/examples/${item.file}: valid is ${item.valid}`);
  }
}

for (const failure of failures) console.error(failure);
if (failures.length) {
  console.error(`${failures.length} problems`);
  process.exit(1);
}
console.log(`ok: ${packs.length} packs, ${rules} rules, ${cases} cases, ${examples.length} examples, ${shown} files in skills`);
