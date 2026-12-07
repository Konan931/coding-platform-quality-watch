import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const criteriaPath = fileURLToPath(new URL("../data/criteria.json", import.meta.url));
const schemaPath = fileURLToPath(new URL("../schemas/platform-profile.schema.json", import.meta.url));

const relevanceLevels = new Set(["core", "important", "secondary", "n/a"]);
const statuses = new Set(["active", "deprecated"]);
const tiers = new Set(["high", "standard"]);
const idPattern = /^[CS]\d{2}$/;
const personaIdPattern = /^P\d+$/;
const keyPattern = /^[a-z]+(?:-[a-z]+)*$/;

const failures = [];
const fail = (message) => failures.push(message);

const data = JSON.parse(await readFile(criteriaPath, "utf8"));
const schema = JSON.parse(await readFile(schemaPath, "utf8"));

function checkUnique(items, field, label) {
  const seen = new Set();
  for (const item of items) {
    if (seen.has(item[field])) fail(`duplicate ${label} ${field}: ${item[field]}`);
    seen.add(item[field]);
  }
}

checkUnique(data.personas, "id", "persona");
checkUnique(data.personas, "key", "persona");
checkUnique(data.criteria, "id", "criterion");
checkUnique(data.criteria, "key", "criterion");

const personaKeys = data.personas.map((persona) => persona.key);
const criterionIds = new Set(data.criteria.map((criterion) => criterion.id));

for (const persona of data.personas) {
  if (!personaIdPattern.test(persona.id)) fail(`invalid persona id: ${persona.id}`);
  if (!keyPattern.test(persona.key)) fail(`invalid persona key: ${persona.key}`);
  if (!statuses.has(persona.status)) fail(`invalid persona status: ${persona.id}`);
}

for (const criterion of data.criteria) {
  const label = `criterion ${criterion.id}`;
  if (!idPattern.test(criterion.id)) fail(`invalid ${label} id format`);
  if (!keyPattern.test(criterion.key)) fail(`invalid ${label} key: ${criterion.key}`);
  if (!tiers.has(criterion.impactTier)) fail(`invalid ${label} impactTier`);
  if (!statuses.has(criterion.status)) fail(`invalid ${label} status`);

  if (criterion.status === "deprecated" && !criterionIds.has(criterion.supersededBy)) {
    fail(`${label} is deprecated but supersededBy does not name an existing criterion`);
  }

  for (const key of personaKeys) {
    if (!relevanceLevels.has(criterion.relevance?.[key])) {
      fail(`${label} has missing or invalid relevance for persona ${key}`);
    }
  }
}

// The profile schema must accept every criterion key, deprecated ones included.
const schemaKeys = schema.properties.assessments.items.properties.criterion.enum;
const dataKeys = data.criteria.map((criterion) => criterion.key);
const missingInSchema = dataKeys.filter((key) => !schemaKeys.includes(key));
const unknownInSchema = schemaKeys.filter((key) => !dataKeys.includes(key));
if (missingInSchema.length) fail(`schema enum misses criterion keys: ${missingInSchema.join(", ")}`);
if (unknownInSchema.length) fail(`schema enum has keys not in data/criteria.json: ${unknownInSchema.join(", ")}`);

// ID stability: compare against the main branch when it is available locally.
function readBaseline() {
  for (const ref of ["origin/main", "main"]) {
    try {
      const raw = execFileSync("git", ["show", `${ref}:data/criteria.json`], {
        stdio: ["ignore", "pipe", "ignore"]
      });
      return { ref, data: JSON.parse(raw.toString("utf8")) };
    } catch {
      // Ref or file not available; try the next one.
    }
  }
  return null;
}

const baseline = readBaseline();
if (baseline) {
  for (const group of ["criteria", "personas"]) {
    const current = new Map(data[group].map((item) => [item.id, item]));
    for (const previous of baseline.data[group] ?? []) {
      const now = current.get(previous.id);
      if (!now) {
        fail(`${previous.id} was removed; IDs must stay resolvable (deprecate instead)`);
      } else if (now.key !== previous.key) {
        fail(`${previous.id} key changed from ${previous.key} to ${now.key}; keys are immutable`);
      }
    }
  }
}

if (failures.length > 0) {
  console.error("Criteria validation failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  const stability = baseline ? `stable against ${baseline.ref}` : "no baseline found, stability check skipped";
  console.log(`Criteria validation passed: ${data.criteria.length} criteria, ${data.personas.length} personas (${stability}).`);
}
