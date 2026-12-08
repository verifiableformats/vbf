// Proves the repository agrees with itself and with the verifier.
//
// 1. Every pack passes its own examples with `verify test-pack`.
// 2. The example apps, and every file a skill shows, pass `verify check`.
// 3. Every rule has a problem on the specification's problems page and at least one example that must fail with it,
//    and every example file is listed in its pack's cases.
// 4. Every block contract is valid OpenAPI 3.1 and takes JSON objects, the blocks are the ones a file may need, the
//    core pack knows each operation, and every call in the example apps and the skills names an operation and sends
//    what it takes: its parameters and the fields of its body, by name. The skill's reference lists the same.
//
// The verifier is taken from $VERIFY, or `verify` on the PATH. Run with `node tools/conformance.mjs`.

import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";
import { tmpdir } from "node:os";
import { Validator } from "@seriousme/openapi-schema-validator";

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

// 4. Block contracts, the core pack and the calls agree.
const blocksDir = join(root, "blocks");
const contracts = readdirSync(blocksDir).filter((name) => name.endsWith(".openapi.json")).sort();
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
const schema = JSON.parse(readFileSync(join(packsDir, "core", "vbf-0.schema.json"), "utf8"));
const needs = [...schema.properties.needs.items.enum].sort();
const blocks = contracts.map((name) => name.slice(0, -".openapi.json".length));
if (needs.join() !== blocks.join()) failures.push(`blocks: contracts ${blocks} differ from what needs allows, ${needs}`);
const core = JSON.parse(readFileSync(join(packsDir, "core", "pack.json"), "utf8"));
const known = core.values?.find((value) => value.name === "operations")?.is ?? "";
const listed = [...known.matchAll(/'([a-z]+\.[a-z0-9_]+)'/g)].map((match) => match[1]).sort();
if (listed.join() !== [...requests.keys()].sort().join()) {
  failures.push(`packs/core: the operations value lists ${listed}, the contracts have ${[...requests.keys()].sort()}`);
}
const reference = readFileSync(join(root, "skills", "vbf-apps", "references", "format.md"), "utf8");
for (const [call, fields] of requests) {
  const cell = [...fields].map(([field, required]) => (required ? `**\`${field}\`**` : `\`${field}\``)).join(", ");
  const row = reference.split("\n").find((line) => line.startsWith(`| \`${call}\` `));
  if (row?.split("|")[2].trim() !== cell) failures.push(`skills/vbf-apps/references/format.md: ${call} takes ${cell || "nothing"}`);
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
  `ok: ${packs.length} packs, ${rules} rules, ${cases} cases, ${examples.length} examples, ${shown} files in skills, ` +
    `${contracts.length} blocks, ${requests.size} operations, ${calls} calls`,
);
