# Contributing

GitHub is the backend of Coding Platform Quality Watch. There is no separate account system and no database. Submissions are public issues, accepted changes are reviewed pull requests, and the history of every finding stays in git.

## Workflow

```text
Issue form  →  triage  →  report PR  →  CI validation  →  human review  →  merge  →  site rebuild
```

1. **Submit.** Use one of the issue forms:
   - *Quality finding*: something wrong, misleading, or exemplary on a platform.
   - *Evidence or counterevidence*: confirm, contradict, or add context to an existing finding.
   - *Suggest a platform*: a platform to research.
2. **Triage.** New issues carry `needs-triage`. A maintainer checks scope, privacy, and whether the observation is reproducible.
3. **Report PR.** Accepted observations become JSON under `reports/<platform>/`, with evidence files under `evidence/<platform>/` and code under `snippets/<platform>/`. The PR links the issue.
4. **CI.** `npm test` validates reports, criteria IDs and platform profiles; `npm run build` builds the site; `npm run test:site` checks links and accessibility.
5. **Human review.** Ratings, thresholds and interpretation are decided by the project owner (human in the loop). A finding never changes a rating automatically.

## Writing a good report

- Separate **expected** from **observed**. Describe, then interpret.
- Record the **environment**: date, app or browser version, device, OS, locale, plan.
- Prefer **reproduction** over recollection: transcribe code, run it, attach the output.
- Mark **confidence** honestly: `unverified`, `reproduced`, `confirmed`, `ambiguous`, `environment-specific`.
- Add **counterevidence** when you find it, including for your own reports.
- Criticize systems, not learners. Highlight good work too (`positive-pattern`).

## Privacy and safety

- Never commit passwords, API keys, session cookies, or bearer tokens.
- Do not include private data of other learners. Redact screenshots before uploading.
- Status bars may stay in screenshots; account names, emails, and notifications should be removed.

## Stable identifiers

Finding IDs (`MIMO-JS-0001`), criterion IDs (`C01`, `S01`), persona IDs (`P1`), and platform slugs are permanent. See `docs/CRITERIA.md#criterion-id-stability`.

## Language

Repository content, code, comments, and data are written in English.

## Local development

```sh
npm install
npm test          # validate data
npm run dev       # site at http://localhost:4321
npm run build     # static build into dist/
npm run test:site # link and accessibility checks against dist/
```

Requires Node.js 22.23.4 or newer.
