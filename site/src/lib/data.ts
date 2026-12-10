// Build-time data layer. Reads the repository's JSON files once per build.
// The repository root is the parent of the Astro project root (site/).
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const repoRoot = resolve(process.cwd(), process.cwd().endsWith("site") ? ".." : ".");

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(join(repoRoot, path), "utf8")) as T;
}

function listJson(dir: string): string[] {
  const absolute = join(repoRoot, dir);
  const files: string[] = [];
  for (const name of readdirSync(absolute)) {
    const path = join(absolute, name);
    if (statSync(path).isDirectory()) {
      files.push(...listJson(join(dir, name)));
    } else if (name.endsWith(".json")) {
      files.push(join(dir, name));
    }
  }
  return files.sort();
}

// ---------------------------------------------------------------- types

export type Rating = "strong" | "adequate" | "weak" | "insufficient-evidence" | "not-applicable";
export type Relevance = "core" | "important" | "secondary" | "n/a";

export interface Evidence {
  type: string;
  description: string;
  path: string | null;
  url: string | null;
}

export interface Finding {
  id: string;
  platform: string;
  category: string;
  language: string | null;
  title: string;
  observation: { expected: string; actual: string };
  environment: Record<string, string | null>;
  reproduction: { steps: string[]; snippet: string | null };
  evidence: Evidence[];
  confidence: string;
  status: string;
  firstSeen: string;
  lastVerified: string;
  notes?: string | null;
  /** Repository-relative path of the report file (added at build time). */
  sourcePath: string;
}

export interface Criterion {
  id: string;
  key: string;
  name: string;
  question: string;
  series: "core" | "security";
  impactTier: "high" | "standard";
  status: string;
  relevance: Record<string, Relevance>;
}

export interface Persona {
  id: string;
  key: string;
  name: string;
  description: string;
}

export interface Assessment {
  criterion: string;
  rating: Rating;
  confidence: string;
  summary: string;
  strengths?: string[];
  weaknesses?: string[];
  evidence: string[];
  evidenceRationale?: string;
  lastReviewed: string;
  staleness: string;
  stalenessReason?: string;
}

export interface Source {
  id: string;
  url: string;
  title: string;
  kind: string;
  publisher: string;
  accessed: string;
}

export interface Profile {
  slug: string;
  platform: string;
  website: string;
  operator: string;
  focus?: string;
  lastReviewed: string;
  snapshot: {
    capturedAt: string;
    access: string[];
    apps?: string[];
    plans: { name: string; summary: string }[];
    pricing: string;
    facts: { text: string; source: string }[];
    openQuestions: string[];
    sources: Source[];
  };
  assessments: Assessment[];
}

export interface RegistryEntry {
  slug: string;
  name: string;
  operator: string;
  website: string;
  series: string[];
  status: "profiled" | "candidate";
  profile: string | null;
}

// ---------------------------------------------------------------- data

const criteriaFile = readJson<{ criteria: Criterion[]; personas: Persona[] }>("data/criteria.json");

export const criteria: Criterion[] = criteriaFile.criteria.filter((c) => c.status === "active");
export const personas: Persona[] = criteriaFile.personas;
export const registry: RegistryEntry[] = readJson<{ platforms: RegistryEntry[] }>("data/platforms.json").platforms;

export const profiles: Profile[] = registry
  .filter((entry) => entry.status === "profiled" && entry.profile)
  .map((entry) => ({ slug: entry.slug, ...readJson<Omit<Profile, "slug">>(entry.profile as string) }));

export const findings: Finding[] = listJson("reports").map((path) => ({ ...readJson<Omit<Finding, "sourcePath">>(path), sourcePath: path }));

export const criterionByKey = new Map(criteria.map((c) => [c.key, c]));
export const findingById = new Map(findings.map((f) => [f.id, f]));
export const profileByName = new Map(profiles.map((p) => [p.platform, p]));

// ---------------------------------------------------------------- helpers

export function slugOfPlatform(name: string): string | undefined {
  return registry.find((entry) => entry.name === name)?.slug;
}

export function findingsForPlatform(name: string): Finding[] {
  return findings.filter((f) => f.platform === name);
}

/** Criteria whose assessment on any profile cites the given finding. */
export function criteriaCitingFinding(id: string): { profile: Profile; assessment: Assessment }[] {
  const hits: { profile: Profile; assessment: Assessment }[] = [];
  for (const profile of profiles) {
    for (const assessment of profile.assessments) {
      if (assessment.evidence.includes(id)) hits.push({ profile, assessment });
    }
  }
  return hits;
}

export function assessmentFor(profile: Profile, criterionKey: string): Assessment | undefined {
  return profile.assessments.find((a) => a.criterion === criterionKey);
}

export function readSnippet(path: string | null): { path: string; content: string } | null {
  if (!path || path.endsWith("/")) return null;
  const absolute = join(repoRoot, path);
  if (!existsSync(absolute)) return null;
  return { path, content: readFileSync(absolute, "utf8") };
}

export function isImage(path: string | null): boolean {
  return !!path && /\.(png|jpe?g|webp|gif)$/i.test(path);
}

export const relevanceOrder: Relevance[] = ["core", "important", "secondary", "n/a"];

export const ratingLabel: Record<Rating, string> = {
  strong: "Strong",
  adequate: "Adequate",
  weak: "Weak",
  "insufficient-evidence": "Insufficient evidence",
  "not-applicable": "Not applicable"
};

export const repoUrl = "https://github.com/Konan931/coding-platform-quality-watch";

/** Prefilled GitHub issue form link (GitHub as backend). */
export function issueUrl(template: string, fields: Record<string, string>): string {
  const params = new URLSearchParams({ template, ...fields });
  return `${repoUrl}/issues/new?${params.toString()}`;
}
