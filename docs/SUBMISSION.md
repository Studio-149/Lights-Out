# BUSY catalog submission

**Source:** https://github.com/Studio-149/Lights-Out  
**Application ID:** `dev.studio149.lightsout`  
**Category:** Games  
**License:** MIT  
**Catalog status:** Prepared. No catalog pull request or contest entry has been made.

## Build and check

Use the repository’s Node version. From the repo root:

```sh
npm ci
npm test
npm run typecheck
npm run build
busy-emulator check .
```

The catalog builds from the pinned public commit, not a local .tgz. `catalog.json` holds the listing text and the ordered, native-size screenshots. The package includes 8×8 color and 11×11 monochrome menu icons. Assets can be regenerated with `python3 design/make-assets.py`. The app uses the Bar’s local device API only, and stores names, sound preference and records locally. No official Formula 1 or EA recordings or artwork are included.

The [prepared manifest](submission/applications/dev.studio149.lightsout/manifest.yml) pins `21b369b5135f7a692310537318d6d3575eb6960e` (0.13.0). The official local preflight reported 54 passed, zero failures, and zero warnings. Five checks need the catalog PR or its own build service.

The [3 December readiness review](READINESS.md) independently reproduced those counts and reran all 20 tests, typecheck and a direct `busy-cli build`. The emulator's bundled rule snapshot was also compared with the current official documents. Keep the existing source pin unless the intended application, listing or assets change; later maintainer documentation does not by itself make the tested candidate stale.

## What to submit

1. Review the [Terms for Authors](https://github.com/busy-app/busy-apps-catalog/blob/main/TERMS.md) and [contribution guide](https://github.com/busy-app/busy-apps-catalog/blob/main/CONTRIBUTING.md).
2. In [busy-app/busy-apps-catalog](https://github.com/busy-app/busy-apps-catalog), open a pull request that adds only `applications/dev.studio149.lightsout/manifest.yml`. Use the [prepared manifest and draft PR](submission/). The manifest pins the exact source SHA and references files present at that commit.
3. Review the authorship and device-testing declarations personally. The author played earlier versions on a physical Bar; the candidate was exercised in the official stock firmware emulator. Confirm the statements you intend to sign. No boxes have been ticked on your behalf.
4. Contest participation is optional and separate. If entering, read the [contest rules](https://go.busy.app/terms-of-js-apps-contest) and select the optional checkbox only if you accept. The entry period ends December 7, 2026 at 23:59 UTC (December 8, 00:59 Munich); the rules also require publication by December 10 for prize eligibility. Catalog review and acceptance are not guaranteed.

The judges use the source version referenced in the PR at the entry deadline. Changes after that deadline do not count for judging; December 10 is the approval/publication condition, not extra development time. The rules give no exact time for the December 10 condition. Studio-149 is the catalog author because it owns the repository; the person opening a collaborative entry's PR is the entrant and prize recipient. Multiple apps are allowed, with one category per app.

## AI disclosure

Suggested classification: **Fully AI-generated** (implementation). The code, original assets, tests and documentation were generated with AI under Berkay’s product direction and iterative device feedback. The app implements the start-light timing, click-wheel mode selection, local records, and same-device Versus with explicit player handoffs. Use the catalog’s current template; do not imply the software is affiliated with BUSY or a racing brand.
