# Architecture

## Design goal

Coding Platform Quality Watch is an evidence-driven observatory, not a ranking engine.

The architecture keeps source observations separate from interpretation so that a disputed conclusion can be revisited without losing the underlying evidence.

## Layers

### 1. Collection

Inputs may include:

- manual observations;
- reproduction snippets;
- screenshots;
- runtime output;
- source references;
- platform metadata.

### 2. Normalization

Every finding is normalized into a machine-readable report with explicit platform, category, environment, expected behavior, observed behavior, confidence, and lifecycle state.

### 3. Verification

Validation has two meanings:

- **schema validation** — is the report structurally complete?
- **reproduction validation** — can the described behavior be reproduced?

A structurally valid report is not automatically a confirmed finding.

### 4. Analysis

Analysis may classify an observation as:

- content error;
- autograder error;
- platform/runtime quirk;
- runtime difference;
- specification-compliant alternative;
- ambiguous exercise;
- user/environment error;
- unresolved.

### 5. Presentation

The static frontend consumes normalized data and presents filters, evidence, and timelines without modifying the underlying reports.

## Adapter boundary

Platform-specific collection logic must not leak into the core report model. Future platform adapters should emit normalized observations rather than define their own report structures.

## Site (v0.5)

The public site is a static [Astro](https://astro.build) build in `site/`:

- `site/src/lib/data.ts` reads `reports/`, `platforms/`, `data/criteria.json` and `data/platforms.json` at build time. The repository files stay the single source of truth.
- Pages: findings (list and detail with evidence), platform profiles, persona views, a criterion-by-platform comparison without aggregate score, criteria, about.
- `scripts/prepare-site.mjs` copies `evidence/`, `snippets/` and `playground/` into `site/public/` (generated, not committed).
- Machine-readable feeds: `/data/reports.json`, `/data/platforms.json`, `/data/criteria.json`.
- Client-side JavaScript is limited to progressive enhancement: filters, persona ordering, theme toggle.

### Styling

DWP design tokens (`site/src/styles/tokens.css`) follow the DWP tokens v0.1 proposal: Ground, Surface, Line, Text, Muted, Signal A/B, OK, with dark and light palettes. Quality Watch belongs to the DWP Core chapter (Signal A accent). Status colors are always paired with a symbol and text. Fonts (Inter, JetBrains Mono) are self-hosted; code is shown without ligatures.

### Quality gates

`npm run test:site` serves `dist/`, checks internal links, and runs axe (WCAG 2.2 A/AA) on every page in dark and light themes. CI runs it on every push.

## Backend boundary: GitHub

There is no own backend, database, or account system. GitHub provides submission (issue forms), identity, moderation (triage labels), review (pull requests), and history. Accepted submissions become JSON in the repository and reach the site with the next build. See `CONTRIBUTING.md`.

An own backend (for example serverless functions plus a database for submissions without a GitHub account) is deferred until submission volume justifies the added privacy, spam, and moderation obligations.
