import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = async (path) => JSON.parse(await readFile(join(root, path), "utf8"));

const registry = await read("data/platforms.json");
const criteria = await read("data/criteria.json");

const criterionByKey = new Map(criteria.criteria.map((criterion) => [criterion.key, criterion]));
const ratings = new Set(["strong", "adequate", "weak", "insufficient-evidence", "not-applicable"]);
const evidenceRatings = new Set(["strong", "adequate", "weak"]);
const confidenceStates = new Set(["unverified", "reproduced", "confirmed", "ambiguous", "environment-specific"]);
const stalenessStates = new Set(["current", "review-due", "outdated"]);
const sourceKinds = new Set(["official", "vendor-comparison", "store-listing", "third-party"]);
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const failures = [];
const fail = (where, message) => failures.push(`${where}: ${message}`);

function isUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

// Registry checks.
const slugs = new Set();
for (const entry of registry.platforms) {
  const where = `data/platforms.json#${entry.slug}`;
  if (!slugPattern.test(entry.slug ?? "")) fail(where, "invalid slug");
  if (slugs.has(entry.slug)) fail(where, "duplicate slug");
  slugs.add(entry.slug);
  if (!["profiled", "candidate"].includes(entry.status)) fail(where, `invalid status ${entry.status}`);
  if (entry.status === "profiled" && entry.profile !== `platforms/${entry.slug}.json`) {
    fail(where, "profiled platform must point to platforms/<slug>.json");
  }
  if (!isUrl(entry.website)) fail(where, "website must be a URL");
}

// Profile checks.
const profileFiles = (await readdir(join(root, "platforms"))).filter((name) => name.endsWith(".json"));
const profiled = new Set(registry.platforms.filter((entry) => entry.status === "profiled").map((entry) => entry.slug));

for (const file of profileFiles) {
  const slug = file.replace(/\.json$/, "");
  const where = `platforms/${file}`;
  if (!profiled.has(slug)) fail(where, "profile is not registered as 'profiled' in data/platforms.json");
  profiled.delete(slug);

  let profile;
  try {
    profile = await read(`platforms/${file}`);
  } catch (error) {
    fail(where, error.message);
    continue;
  }

  for (const field of ["platform", "website", "operator", "lastReviewed", "snapshot", "assessments"]) {
    if (!(field in profile)) fail(where, `missing ${field}`);
  }
  if (!datePattern.test(profile.lastReviewed ?? "")) fail(where, "lastReviewed must be YYYY-MM-DD");

  const snapshot = profile.snapshot ?? {};
  const sourceUrls = new Set();
  for (const source of snapshot.sources ?? []) {
    if (!isUrl(source.url)) fail(where, `source ${source.id} has an invalid url`);
    if (!sourceKinds.has(source.kind)) fail(where, `source ${source.id} has invalid kind ${source.kind}`);
    if (!datePattern.test(source.accessed ?? "")) fail(where, `source ${source.id} needs an accessed date`);
    sourceUrls.add(source.url);
  }
  if (sourceUrls.size === 0) fail(where, "snapshot needs at least one source");

  for (const fact of snapshot.facts ?? []) {
    if (!sourceUrls.has(fact.source)) fail(where, `fact cites a source not listed in snapshot.sources: ${fact.source}`);
  }

  const seenCriteria = new Set();
  for (const assessment of profile.assessments ?? []) {
    const label = `${where} [${assessment.criterion}]`;
    const criterion = criterionByKey.get(assessment.criterion);
    if (!criterion) {
      fail(label, "unknown criterion key");
      continue;
    }
    if (seenCriteria.has(assessment.criterion)) fail(label, "criterion assessed twice");
    seenCriteria.add(assessment.criterion);

    if (!ratings.has(assessment.rating)) fail(label, `invalid rating ${assessment.rating}`);
    if (!confidenceStates.has(assessment.confidence)) fail(label, `invalid confidence ${assessment.confidence}`);
    if (!stalenessStates.has(assessment.staleness)) fail(label, `invalid staleness ${assessment.staleness}`);
    if (assessment.staleness !== "current" && !assessment.stalenessReason) fail(label, "stalenessReason required");
    if (!assessment.summary) fail(label, "summary required");

    const evidence = assessment.evidence ?? [];
    for (const item of evidence) {
      if (isUrl(item) && !sourceUrls.has(item)) fail(label, `evidence URL not listed in snapshot.sources: ${item}`);
    }

    if (evidenceRatings.has(assessment.rating)) {
      if (evidence.length === 0) fail(label, `${assessment.rating} requires evidence`);
      // High-impact criteria need two pieces of evidence or a written rationale (docs/CRITERIA.md#evidence-thresholds).
      const strictRating = assessment.rating !== "adequate";
      if (criterion.impactTier === "high" && strictRating && evidence.length < 2 && !assessment.evidenceRationale) {
        fail(label, "high-impact rating needs at least two pieces of evidence or an evidenceRationale");
      }
    }
  }
}

for (const missing of profiled) {
  fail(`data/platforms.json#${missing}`, "registered as 'profiled' but platforms/<slug>.json is missing");
}

if (failures.length > 0) {
  console.error("Platform validation failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Platform validation passed: ${profileFiles.length} profile(s), ${registry.platforms.length} registry entries.`);
}
