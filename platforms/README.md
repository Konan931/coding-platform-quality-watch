# Platform Profiles

Each file `platforms/<slug>.json` holds one platform's **research snapshot** and its **per-criterion assessments**. The registry of all platforms, including candidates still queued for research, is `data/platforms.json`.

## Snapshot vs. assessment

- **Snapshot** (`snapshot`): dated, observable facts such as plans, prices, access channels, and announced changes. Every fact cites a source listed in `snapshot.sources`. Facts are not ratings.
- **Assessments** (`assessments`): ratings per criterion from `docs/CRITERIA.md`. Most start as `insufficient-evidence` and are only upgraded when findings or dated sources meet the evidence thresholds.

## Source kinds

| Kind | Meaning | Weight |
| --- | --- | --- |
| `official` | The platform's own documentation, support pages, or announcements. | Primary for what the platform states. |
| `vendor-comparison` | The platform comparing itself with competitors. | Useful for its own prices; treat claims about others with care. |
| `store-listing` | App Store or Google Play listings, including privacy and accessibility labels. | Primary for in-app prices and declared data practices. |
| `third-party` | Independent reviews, price trackers, and user reviews. | Corroboration only; anecdotal user reviews are leads, not findings. |

## Snapshot 2026-12-08 (desk research)

Profiled: Mimo, Boot.dev, SoloLearn, freeCodeCamp, TryHackMe, Encode, W3Schools, Enki, Programiz.
Candidates: Codecademy, Scrimba, The Odin Project, Coddy, Hack The Box Academy.

Cross-platform observations worth turning into findings:

1. **Price opacity in mobile apps.** Several apps list many concurrent price points for the same plan in one storefront (SoloLearn, Programiz, Enki, Mimo). Official pages often describe features without prices.
2. **Tier shifts.** TryHackMe moved advanced paths from Premium to the new MAX tier for new subscribers (29 June 2026), with a grace period that ends permanently on cancellation.
3. **Declared tracking.** App Store privacy labels for Enki and Programiz declare data used to track users across other companies' apps.
4. **Accessibility declarations missing.** Several developers have not declared supported accessibility features in the App Store. This is a signal to test, not a result.
5. **Brand lookalikes.** Third-party App Store apps use W3/W3School names; the official app is W3Schools Adventure.
6. **Curriculum rebuilds.** freeCodeCamp (version 10, exam-based certifications) and TryHackMe (Jr Penetration Tester path, 2026) rebuilt core content, so older reviews may be outdated.

## Next steps

- Hands-on findings in `reports/` for the open questions listed in each profile.
- Re-check prices on the live pricing pages before upgrading any `pricing` rating.
- Research the candidates and add their profiles.
