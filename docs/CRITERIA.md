# Assessment Criteria

> **Status: v0.3 — core decisions approved by the project owner (HITL), 2026-12-08.**
> Sections marked *Proposal* are refinements drafted on top of those decisions and stay suggestions until approved.

## Purpose

Findings (`reports/`) record single, reproducible observations.
Platform profiles (`platforms/`) summarize a platform's strengths and weaknesses **per criterion**, and every rating must point back to findings or other evidence.

This keeps the project an observatory, not a ranking engine:

- No aggregate score and no overall ranking.
- Each criterion is rated on its own.
- A rating without linked evidence is invalid.
- Strengths are documented with the same rigor as weaknesses.

## Rating scale

| Rating | Meaning |
| --- | --- |
| `strong` | Consistently good; supported by multiple findings or a stable reference. |
| `adequate` | Works for most learners; minor documented issues. |
| `weak` | Recurring documented issues that affect learning outcomes. |
| `insufficient-evidence` | Not enough verified evidence to rate. Default state. |
| `not-applicable` | Criterion does not apply to this platform. |

Each rating also carries a `confidence` value from the evidence model (`unverified`, `reproduced`, `confirmed`, `ambiguous`, `environment-specific`) and a `lastReviewed` date.

## Criteria

Each criterion lists the guiding question, observable indicators, the finding categories that usually feed it. Impact tiers are listed under *Evidence thresholds*.

The machine-readable source of truth for IDs, keys, tiers, and persona relevance is `data/criteria.json`.

### C01 — Pedagogy (`pedagogy`)

**Question:** Does the platform teach concepts, or only the steps needed to pass the exercise?

- Concepts are explained before they are required.
- Difficulty progresses in reasonable steps (scaffolding).
- Exercises require understanding, not pattern matching.
- Explanations cover the *why*, not only the *how*.

Feeds from: `pedagogy`, `content`, `positive-pattern`.

### C02 — Autograder quality (`autograder`)

**Question:** Does automatic checking judge correctness fairly?

- Valid alternative solutions are accepted.
- Failures name the actual problem.
- No false positives (wrong code accepted) and no false negatives (correct code rejected).
- Whitespace, formatting, and output-order rules are documented.

Feeds from: `autograder`.

### C03 — Feedback and hints (`feedback`)

**Question:** When a learner is stuck, does the platform help them think, or just give the answer away?

- Hints are graduated, from nudge to full solution.
- Error messages are understandable for the target level.
- Solutions are explained, not only shown.

Feeds from: `pedagogy`, `autograder`, `ux`.

### C04 — Content currency (`currency`)

**Question:** Does the content reflect current language versions, tools, and practice?

- Language and runtime versions are stated and current.
- No deprecated APIs or outdated idioms taught as best practice.
- Courses show visible update dates or changelogs.

Feeds from: `content`, `compatibility`.

### C05 — Technical accuracy (`accuracy`)

**Question:** Is what the platform says technically correct?

- No factual errors in explanations.
- Code examples run as described.
- Simplifications are marked as simplifications.

Feeds from: `content`.

### C06 — Runtime fidelity (`runtime`)

**Question:** Does the in-browser environment behave like a real one?

- Output and console rendering match a standard runtime.
- Sandbox limits are documented.
- Differences from local execution are explained.

Feeds from: `runtime`, `sandbox`, `compatibility`.

### C07 — Real-world transfer (`transfer`)

**Question:** Can learners do the same things outside the platform afterwards?

- Local setup, editor, terminal, and version control are covered.
- Projects go beyond fill-in-the-blank exercises.
- Debugging and reading documentation are taught.

Feeds from: `pedagogy`, `positive-pattern`.

### C08 — Curriculum breadth and depth (`curriculum`)

**Question:** What does the platform actually cover, and how deep does it go?

- Topics and languages offered.
- Depth beyond the basics (advanced tracks, CS fundamentals).
- Clear learning paths and prerequisites.

Feeds from: `content`, `pedagogy`.

### C09 — Pricing transparency (`pricing`)

**Question:** Is it clear what is free, what costs money, and what learners get for it?

- Prices and plan contents are visible before sign-up.
- Paywalls are announced rather than hit mid-lesson.
- Cancellation is as easy as subscribing.
- Regional pricing and student discounts are documented.

Feeds from: `ux`, `positive-pattern`. Requires dated `source-reference` evidence; prices change often.

### C10 — Accessibility (`accessibility`)

**Question:** Can learners with disabilities use the platform?

- Keyboard navigation works throughout, including the code editor.
- Screen reader support.
- Contrast, scalable text, captions for video.
- Reference: WCAG 2.2 AA.

Feeds from: `accessibility`.

### C11 — Reliability and UX (`reliability`)

**Question:** Does the platform work consistently across devices?

- Few crashes, lost progress, or broken lessons.
- Mobile, desktop, and web offer comparable functionality.
- Regressions are fixed in reasonable time.

Feeds from: `reliability`, `ux`, `compatibility`.

### C12 — Localization (`localization`)

**Question:** Do translated versions match the original in quality?

- No template or placeholder bugs.
- Technical terms are translated consistently or deliberately left in English.
- Code is not broken by translation.

Feeds from: `content`, `ux`.

### C13 — Engagement design ethics (`engagement`)

**Question:** Does gamification support learning, or does it optimize for time-on-app?

- Streaks, hearts, and energy systems do not block learning progress.
- No manipulative upgrade prompts or dark patterns.
- Progress metrics reflect skill, not just activity.

Feeds from: `ux`, `pedagogy`. Directly tied to the mission: *"You may be learning how to operate the platform, not how to build software."*

### C14 — Privacy and data handling (`privacy`)

**Question:** How does the platform treat learner data?

- Clear privacy policy; third-party trackers documented.
- Data export and account deletion are possible.
- Minimal data collection for core functionality.

Feeds from: `privacy`, `security`.

### C15 — Community and support (`support`)

**Question:** Do learners get help, and do reported issues get fixed?

- Active forum or community with moderation.
- Bug reports receive responses.
- Platform responses are recorded as `platform-response` evidence.

Feeds from: `reliability`, `positive-pattern`.

### C16 — Credentials (`credentials`)

**Question:** What is a certificate from this platform actually worth?

- What a certificate attests is stated transparently.
- Assessment rigor behind certificates.
- No exaggerated claims of industry recognition.

Feeds from: `content`, `positive-pattern`.

### Security platform criteria (S-series)

Apply to security-learning platforms (for example TryHackMe) **in addition** to C01–C16. Platforms where they do not apply rate them `not-applicable`.

#### S01 — Lab realism (`lab-realism`)

**Question:** Do labs resemble systems and attack paths found in real environments?

- Realistic services, configurations, and misconfigurations.
- No "CTF-only" tricks presented as typical real-world findings.
- Clear distinction between gamified puzzles and realistic scenarios.

#### S02 — Lab infrastructure (`lab-infrastructure`)

**Question:** Do machines, VPN, and in-browser attack boxes work reliably?

- Machines start in reasonable time and stay stable.
- VPN and in-browser attack environment work across common setups.
- Resets do not lose progress.

#### S03 — Legal and ethical framing (`ethics-legal`)

**Question:** Does the platform teach where the legal and ethical lines are?

- Authorization, scope, and responsible disclosure are taught early.
- Offensive techniques are framed for authorized testing.

#### S04 — Offense/defense balance (`blue-red-balance`)

**Question:** Are defensive skills (detection, response, hardening) covered alongside offensive ones?

#### S05 — Security tooling currency (`security-tooling`)

**Question:** Are tools, CVEs, and techniques current, and are outdated ones marked as historical?

#### S06 — Challenge design (`challenge-design`)

**Question:** Does progression move from guided walkthroughs to unguided challenges that require independent methodology?

## Learner personas

Decision (HITL): criteria are weighted per learner persona. Weighting changes **which criteria matter most for a reader**, never how a criterion is rated, and never produces an aggregate score.

*Proposal* for the initial persona set (to be refined):

| ID | Persona | Starting point |
| --- | --- | --- |
| P1 | `first-timer` | Has never written code. |
| P2 | `snippet-familiar` | Knows some code fragments, has not built anything on their own. |
| P3 | `career-changer` | Aims for a job; time and money are limited, needs job-relevant skills. |
| P4 | `hobbyist-returner` | Learned some programming before; returns or learns for fun. |
| P5 | `practitioner` | Has real-world programming experience; upskills in a new language or area. |
| P6 | `security-learner` | Learns cybersecurity, offensive and/or defensive. |

Relevance levels per persona: `core`, `important`, `secondary`, `n/a`. The full matrix lives in `data/criteria.json`. Summary of the proposal:

| Criterion | P1 | P2 | P3 | P4 | P5 | P6 |
| --- | --- | --- | --- | --- | --- | --- |
| C01 pedagogy | core | core | core | important | secondary | important |
| C02 autograder | core | core | important | important | secondary | secondary |
| C03 feedback | core | core | important | important | secondary | important |
| C04 currency | secondary | important | core | important | core | core |
| C05 accuracy | core | core | core | core | core | core |
| C06 runtime | secondary | important | important | secondary | core | important |
| C07 transfer | secondary | important | core | important | core | core |
| C08 curriculum | important | important | core | important | important | important |
| C09 pricing | important | important | core | important | secondary | important |
| C10 accessibility | core | core | core | core | core | core |
| C11 reliability | important | important | important | important | important | important |
| C12 localization | important | important | secondary | secondary | secondary | secondary |
| C13 engagement | core | core | important | important | secondary | secondary |
| C14 privacy | important | important | important | important | important | important |
| C15 support | important | important | important | secondary | secondary | important |
| C16 credentials | secondary | secondary | core | secondary | important | important |
| S01–S06 | n/a | n/a | n/a | n/a | secondary | core |

Accessibility is `core` for every persona because it decides whether a learner can use the platform at all.

## Evidence thresholds

Decision (HITL): the evidence needed for `strong` or `weak` depends on the criterion's importance and on how much evidence is available. It is assessed per case, and the reasoning is recorded.

*Proposal* for defaults that a reviewer may override with a written `evidenceRationale`:

| Impact tier | Criteria | Default for `strong` / `weak` |
| --- | --- | --- |
| `high` | accuracy, autograder, pricing, accessibility, privacy, ethics-legal, lab-realism | At least 2 independent findings, or 1 `confirmed` finding plus a stable reference. |
| `standard` | all others | At least 1 `reproduced` finding. |

- *Independent* means different reporters, sessions, or evidence types, not the same observation repeated.
- If evidence is scarce, a rating may still be given with lower `confidence` and a mandatory `evidenceRationale`.
- `adequate` needs at least 1 linked piece of evidence regardless of tier.

## Staleness

Decision (HITL): a rating becomes outdated when something changes, on the platform or in the field, not after a fixed time. This is judged per case.

Triggers that require re-review:

- **Platform change:** redesign, course update, new runtime, pricing or plan change, policy change.
- **Ecosystem change:** new language version, deprecation of a taught API or tool, updated standard (for example WCAG), new major vulnerability class.
- **Counterevidence:** a new finding contradicts the rating.
- **Fix or regression:** a linked finding changes status.

When a trigger applies, the reviewer sets the assessment's `staleness` to `review-due` or `outdated` and records the trigger in `stalenessReason`. *Proposal:* tooling may flag assessments without review for a long time as `review-due` as a reminder, never automatically as `outdated`.

## Criterion ID stability

Decision (HITL): criterion IDs stay permanently stable. Definition:

1. **Immutable identity.** An ID (`C01`, `S01`, `P1`) and its key (`pedagogy`, `lab-realism`, `first-timer`) always refer to the same concept. They are never renumbered, renamed, or reused.
2. **Clarify, don't change.** Wording, indicators, and examples may be improved as long as the guiding question keeps its meaning.
3. **Change of meaning means a new ID.** If the scope changes substantially, the old criterion gets `status: deprecated` with `supersededBy`, and a new ID is added.
4. **Deprecated stays resolvable.** Deprecated IDs remain in `data/criteria.json` and in the schema so that old profiles and links keep working.
5. **Append only.** New criteria get the next free number in their series; gaps are never filled.
6. **Logged.** Every change to a criterion is recorded in the changelog below with date and reason.

## Changelog

| Date | Change |
| --- | --- |
| 2026-12-08 | v0.3: C01–C16 and S01–S06 introduced; personas P1–P6; evidence thresholds, staleness rules, and ID stability rules approved in principle (HITL). |

## Still open

1. Final persona set and relevance matrix (proposal above).
2. Final default evidence thresholds per tier (proposal above).
3. Further security criteria beyond S01–S06.
