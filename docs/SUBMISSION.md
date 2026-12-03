# BUSY catalog submission

**Source:** https://github.com/Studio-149/Lights-Out  
**Application ID:** `dev.studio149.lightsout`  
**Category:** Games  
**License:** MIT  
**Catalog status:** Submitted as [PR #309](https://github.com/busy-app/busy-apps-catalog/pull/309). Contest participation is selected. Awaiting maintainer workflow approval, catalog validation and review; not yet published.

## Submission record

| Item | Submitted value |
| --- | --- |
| App version | 0.13.0 |
| Application source | `21b369b5135f7a692310537318d6d3575eb6960e` |
| Catalog PR | [busy-app/busy-apps-catalog#309](https://github.com/busy-app/busy-apps-catalog/pull/309) |
| PR author / contest entrant | `btutal` |
| Source owner / catalog author | `Studio-149` |
| Opened | 3 December 2026, 22:45 UTC / 23:45 CET in Munich |
| Catalog branch | `btutal/busy-apps-catalog:add-lights-out` |
| Catalog commit | `fdb713590ab816667383ad82b80a450ff072283c` |
| Changed files | Only `applications/dev.studio149.lightsout/manifest.yml` |
| Declarations | All seven author-checklist boxes checked in the initial PR, including contest participation |
| AI disclosure | Fully AI-generated, under Berkay's direction and physical playtesting feedback |

The owner explicitly authorized submission to the competition after the readiness review. The [submitted PR description](submission/PR-DESCRIPTION.md) records the testing evidence, approximate timing limitation and AI disclosure.

### External checks at submission

GitHub displays **“2 workflows awaiting approval”** and **“This workflow requires approval from a maintainer.”**

- [Validate workflow](https://github.com/busy-app/busy-apps-catalog/actions/runs/47220701312): `action_required`.
- [Workflow security](https://github.com/busy-app/busy-apps-catalog/actions/runs/47220701340): `action_required`.
- Required `validate` and `catalog-checks` statuses are expected but have not reported.
- At least one approving review from a reviewer with write access is required.

These workflows have not executed validation yet. This is an upstream maintainer approval gate, not evidence that the app passed or failed the catalog checks. Do not bypass it or claim catalog acceptance. Keep the existing PR for follow-up.

## Build and check

Use the repository's Node version. From the repo root:

```sh
npm ci
npm test
npm run typecheck
npm run build
busy-emulator check .
```

The catalog builds from the pinned public commit, not a local .tgz. `catalog.json` holds the listing text and the ordered, native-size screenshots. The package includes 8×8 color and 11×11 monochrome menu icons. Assets can be regenerated with `python3 design/make-assets.py`. The app uses the Bar's local device API only, and stores names, sound preference and records locally. No official Formula 1 or EA recordings or artwork are included.

The [submitted manifest](submission/applications/dev.studio149.lightsout/manifest.yml) pins `21b369b5135f7a692310537318d6d3575eb6960e` (0.13.0). The official local preflight reported 54 passed, zero failures, and zero warnings. Five checks were reserved for the catalog PR or its own build service. The actual PR's single-file scope and initial authorship declaration have now been verified; upstream automated validation is pending.

The [3 December readiness review](READINESS.md) independently reproduced those counts and reran all 20 tests, typecheck and a direct `busy-cli build`. The emulator's bundled rule snapshot was also compared with the current official documents. Keep the existing source pin unless the intended application, listing or assets change; later maintainer documentation does not by itself make the tested candidate stale.

## Follow-up and contest deadlines

1. A BUSY catalog maintainer must approve the pending workflow runs.
2. Check the resulting `validate`, `catalog-checks` and bot feedback on [PR #309](https://github.com/busy-app/busy-apps-catalog/pull/309). Resolve actionable findings in the existing submission. If application content changes, test the new source and update its full SHA in the manifest.
3. Catalog approval, merge and publication remain with the BUSY maintainers. The [contest rules](https://go.busy.app/terms-of-js-apps-contest) require approval and publication by 10 December 2026 for prize eligibility; no exact time is given for that condition.
4. The entry period ends 7 December 2026 at 23:59 UTC (8 December, 00:59 CET in Munich). The judges use the source version referenced in the PR at that deadline. Changes after it do not count for judging; 10 December is the approval/publication condition, not extra development time.

Studio-149 is the catalog author because it owns the repository. The person opening a collaborative entry's PR is the entrant and prize recipient. Multiple apps are allowed, with one category per app. Keep published source commits public as required by the [Terms for Authors](https://github.com/busy-app/busy-apps-catalog/blob/main/TERMS.md), and follow the current [contribution guide](https://github.com/busy-app/busy-apps-catalog/blob/main/CONTRIBUTING.md) and [agent guidance](https://go.busy.app/agents).

## AI disclosure

Submitted classification: **Fully AI-generated**. The code, original assets, tests and documentation were generated with AI under Berkay's product direction and iterative device feedback. The app implements the start-light timing, click-wheel mode selection, local records, and same-device Versus with explicit player handoffs. The PR uses the current catalog template and does not imply affiliation with BUSY or a racing brand.
