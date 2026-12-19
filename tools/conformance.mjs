// Proves the repository agrees with itself and with the verifier.
//
// 1. The core pack, and the official packs at the commits tools/packs.json pins, pass their own examples with
//    `verify test-pack`, so a change to the core pack cannot break them.
// 2. The example apps, every file a skill shows and each starting design of the skill, in an example app, pass
//    `verify check`.
// 3. Every rule of the core pack has a problem on the specification's problems page and at least one example that must
//    fail with it, and every example file is listed in its cases. The other packs check their own rules in their
//    repositories.
// 4. Every block contract is valid OpenAPI 3.1 and takes JSON objects, the blocks are the ones a file may need, the
//    core pack knows each operation, and every call in the example apps and the skills names an operation and sends
//    what it takes: its parameters and the fields of its body, by name. The skill's reference lists the same.
//
// The verifier is taken from $VERIFY, or `verify` on the PATH. The official packs are fetched with git into .packs/,
// which is also the library the checks use. Run with `node tools/conformance.mjs`.

import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";
import { tmpdir } from "node:os";
import { Validator } from "@seriousme/openapi-schema-validator";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const coreDir = join(root, "packs", "core");
const library = join(root, ".packs");
const verify = process.env.VERIFY ?? "verify";
const failures = [];

const run = (args) => {
  const result = spawnSync(verify, args, { cwd: root, encoding: "utf8" });
  if (result.error) throw new Error(`cannot run ${verify}: ${result.error.message}`);
  return result;
};
const git = (args, cwd) => {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  if (result.error || result.status !== 0) {
    throw new Error(`git ${args.join(" ")}: ${result.error?.message ?? result.stderr.trim()}`);
  }
  return result.stdout.trim();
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
  const result = run(["check", file, "--pack", coreDir, "--packs", library]);
  if (result.status !== 0) failures.push(`${label}: ${(result.stdout + result.stderr).trim()}`);
};

// The library: this core pack and each official pack at its pinned commit, fetched once.
mkdirSync(library, { recursive: true });
rmSync(join(library, "core"), { recursive: true, force: true });
cpSync(coreDir, join(library, "core"), { recursive: true });
const pinned = JSON.parse(readFileSync(join(root, "tools", "packs.json"), "utf8")).packs;
for (const { id, repository, commit } of pinned) {
  const dir = join(library, id);
  if (existsSync(join(dir, ".git")) && git(["rev-parse", "HEAD"], dir) === commit) continue;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir);
  git(["init", "--quiet"], dir);
  git(["fetch", "--quiet", "--depth", "1", repository, commit], dir);
  git(["checkout", "--quiet", "FETCH_HEAD"], dir);
}

// 1. Each pack against its own examples.
const packs = ["core", ...pinned.map(({ id }) => id)];
for (const pack of packs) {
  const result = run(["test-pack", join(library, pack), "--packs", library]);
  if (result.status !== 0) failures.push(`${pack}: ${(result.stdout + result.stderr).trim()}`);
}

// 2. Example apps and the files skills show.
const examples = files(join(root, "examples"), ".vbf.json");
const apps = examples.map((file) => ({ label: relative(root, file), text: readFileSync(file, "utf8") }));
for (const file of examples) checkFile(file, relative(root, file));
const scratch = mkdtempSync(join(tmpdir(), "vbf-skill-"));
let shown = 0;
for (const file of files(join(root, "skills"), ".md")) {
  for (const block of readFileSync(file, "utf8").matchAll(/```json\n([\s\S]*?)```/g)) {
    if (!block[1].includes('"$schema": "vbf/0"')) continue;
    shown += 1;
    const copy = join(scratch, `shown-${shown}.vbf.json`);
    writeFileSync(copy, block[1]);
    apps.push({ label: `${relative(root, file)} (file ${shown})`, text: block[1] });
    checkFile(copy, `${relative(root, file)} (file ${shown})`);
  }
}
if (shown === 0) failures.push("skills: no skill shows a file");
// Each starting design of the skill, given to the first example app, passes.
const designs = files(join(root, "skills", "vbf-apps", "assets", "designs"), ".json");
const base = JSON.parse(readFileSync(examples[0], "utf8"));
for (const design of designs) {
  const label = relative(root, design);
  const copy = join(scratch, `design-${designs.indexOf(design)}.vbf.json`);
  const parts = base.parts.filter((part) => part.kind !== "app:Design");
  writeFileSync(copy, JSON.stringify({ ...base, parts: [...parts, JSON.parse(readFileSync(design, "utf8"))] }));
  checkFile(copy, label);
}
if (designs.length === 0) failures.push("skills: no starting design");

// 3. The core pack's rules, the problems page and its examples agree.
const problemsPage = readFileSync(join(root, "docs", "specification", "v0", "problems.md"), "utf8");
const examplesDir = join(coreDir, "examples");
const ids = JSON.parse(readFileSync(join(coreDir, "rules.json"), "utf8")).map((rule) => rule.id);
const listed = JSON.parse(readFileSync(join(examplesDir, "cases.json"), "utf8")).cases;
const failing = new Set(listed.flatMap((item) => item.problems ?? []));
for (const id of ["core.shape", ...ids]) {
  if (!problemsPage.includes(`| \`${id}\` |`)) failures.push(`${id}: missing from the problems page`);
  if (!failing.has(id)) failures.push(`${id}: no example fails with it`);
}
const named = new Set(listed.map((item) => item.file));
for (const file of files(examplesDir, ".vbf.json")) {
  const name = relative(examplesDir, file);
  if (!named.has(name)) failures.push(`packs/core/examples/${name}: not in cases.json`);
}
for (const item of listed) {
  if (item.file.startsWith("pass/") !== item.valid)
    failures.push(`packs/core/examples/${item.file}: valid is ${item.valid}`);
}

// 4. Block contracts, the core pack and the calls agree.
const blocksDir = join(root, "blocks");
const contracts = readdirSync(blocksDir)
  .filter((name) => name.endsWith(".openapi.json"))
  .sort();
const requests = new Map();
for (const name of contracts) {
  const block = name.slice(0, -".openapi.json".length);
  const document = JSON.parse(readFileSync(join(blocksDir, name), "utf8"));
  const result = await new Validator().validate(document);
  if (!result.valid) failures.push(`blocks/${name}: ${JSON.stringify(result.errors)}`);
  if (document.openapi !== "3.1.1") failures.push(`blocks/${name}: openapi is ${document.openapi}, not 3.1.1`);
  const resolve = (schema) =>
    schema?.$ref ? document.components.schemas[schema.$ref.replace("#/components/schemas/", "")] : schema;
  for (const item of Object.values(document.paths ?? {})) {
    for (const operation of Object.values(item)) {
      if (typeof operation !== "object" || !operation.operationId) continue;
      const call = `${block}.${operation.operationId}`;
      if (!/^[a-z]+\.[a-z][a-z0-9_]{0,39}$/.test(call)) failures.push(`blocks/${name}: ${call} is not a call name`);
      if (requests.has(call)) failures.push(`blocks/${name}: ${call} twice`);
      // What `with` may hold: the parameters, by name, and the fields of a JSON object body.
      const fields = new Map();
      for (const parameter of [...(item.parameters ?? []), ...(operation.parameters ?? [])]) {
        fields.set(parameter.name, parameter.required === true);
      }
      const content = operation.requestBody?.content ?? {};
      if (Object.keys(content).some((type) => type !== "application/json")) {
        failures.push(`blocks/${name}: ${call} takes a body that is not application/json`);
      }
      const body = resolve(content["application/json"]?.schema);
      if (body && body.type !== "object") failures.push(`blocks/${name}: ${call} takes a body that is not an object`);
      for (const field of Object.keys(body?.properties ?? {})) {
        if (fields.has(field)) failures.push(`blocks/${name}: ${call} has ${field} as a parameter and in its body`);
        fields.set(field, (body.required ?? []).includes(field));
      }
      requests.set(call, fields);
    }
  }
}
const schema = JSON.parse(readFileSync(join(coreDir, "vbf-0.schema.json"), "utf8"));
const needs = [...schema.properties.needs.items.enum].sort();
const blocks = contracts.map((name) => name.slice(0, -".openapi.json".length));
if (needs.join() !== blocks.join())
  failures.push(`blocks: contracts ${blocks} differ from what needs allows, ${needs}`);
const core = JSON.parse(readFileSync(join(coreDir, "pack.json"), "utf8"));
const known = core.values?.find((value) => value.name === "operations")?.is ?? "";
const operations = [...known.matchAll(/'([a-z]+\.[a-z0-9_]+)'/g)].map((match) => match[1]).sort();
if (operations.join() !== [...requests.keys()].sort().join()) {
  failures.push(
    `packs/core: the operations value lists ${operations}, the contracts have ${[...requests.keys()].sort()}`,
  );
}
const reference = readFileSync(join(root, "skills", "vbf-apps", "references", "format.md"), "utf8");
for (const [call, fields] of requests) {
  const cell = [...fields].map(([field, required]) => (required ? `**\`${field}\`**` : `\`${field}\``)).join(", ");
  const row = reference.split("\n").find((line) => line.startsWith(`| \`${call}\` `));
  if (row?.split("|")[2].trim() !== cell)
    failures.push(`skills/vbf-apps/references/format.md: ${call} takes ${cell || "nothing"}`);
}
let calls = 0;
const callsIn = (value) =>
  Array.isArray(value)
    ? value.flatMap(callsIn)
    : value && typeof value === "object"
      ? [...(typeof value.call === "string" ? [value] : []), ...Object.values(value).flatMap(callsIn)]
      : [];
for (const app of apps) {
  for (const action of callsIn(JSON.parse(app.text))) {
    calls += 1;
    if (!requests.has(action.call)) {
      failures.push(`${app.label}: ${action.call} is no operation of a block`);
      continue;
    }
    const fields = requests.get(action.call);
    const sent = Object.keys(action.with ?? {});
    for (const field of sent) {
      if (!fields.has(field)) failures.push(`${app.label}: ${action.call} takes no ${field}`);
    }
    for (const [field, required] of fields) {
      if (required && !sent.includes(field)) failures.push(`${app.label}: ${action.call} needs ${field}`);
    }
  }
}

for (const failure of failures) console.error(failure);
if (failures.length) {
  console.error(`${failures.length} problems`);
  process.exit(1);
}
console.log(
  `ok: ${packs.length} packs, ${ids.length} core rules, ${listed.length} core cases, ${examples.length} examples, ` +
    `${shown} files in skills, ${designs.length} designs, ` +
    `${contracts.length} blocks, ${requests.size} operations, ${calls} calls`,
);
