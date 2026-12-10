# Coding Platform Quality Watch

A community-driven project by **Digital Welfare Productions™ Unltd.**

Coding Platform Quality Watch documents, reproduces, compares, and explains quality issues and strong teaching patterns across coding-learning platforms.

> You may be learning how to operate the platform, not how to build software.

The project exists to help learners tell the difference.

## Mission

The goal is not outrage. The goal is clarity.

We collect reproducible evidence about:

- broken or misleading autograders;
- ambiguous exercises and weak hints;
- console/output rendering issues;
- localization and template bugs;
- sandbox/runtime differences;
- outdated technical content;
- accessibility and UX regressions;
- strong examples of good teaching;
- practical workarounds for learners.

## Principles

- Be fair.
- Be reproducible.
- Be useful to beginners.
- Criticize systems, not learners.
- Highlight good work, not only bad work.
- Prefer evidence over vibes.
- Keep humor sharp, but never lazy.

**This is not a platform war. This is a quality map.**

## Foundation architecture

The v0.2 foundation separates four layers:

1. **Observation** — what was actually seen.
2. **Evidence** — artifacts that support the observation.
3. **Interpretation** — classification, confidence, and expected behavior.
4. **Presentation** — reports, dashboards, and comparisons.

Machine-readable findings live under `reports/` and are validated in CI.

## Platforms

Profiled (research snapshot 2026-12-08): Mimo, Boot.dev, SoloLearn, freeCodeCamp, TryHackMe, Encode, W3Schools, Enki, Programiz.

Candidates: Codecademy, Scrimba, The Odin Project, Coddy, Hack The Box Academy.

See `platforms/README.md` and `data/platforms.json`.

## Local validation

```sh
npm test
```

Run the site locally (Astro):

```sh
npm install
npm run dev
```

Then open <http://localhost:4321>. `npm run build` writes the static site to `dist/`, `npm run test:site` checks links and accessibility. Contributions go through GitHub issue forms, see `CONTRIBUTING.md`.

## Repository map

```text
docs/        Philosophy, methodology, architecture, assessment criteria
data/        Criteria, persona, and platform registries (stable IDs)
platforms/   Platform profiles and platform-specific notes
reports/     Machine-readable findings and examples
schemas/     Data contracts
snippets/    Reproduction code
scripts/     Validation and maintenance tooling
site/        Astro static site (pages, components, DWP tokens)
.github/     CI and contribution workflow
```

## Status

**v0.5 Astro site — active development**

Markdown-first. Evidence-first. Engineering-first. Community-friendly.
