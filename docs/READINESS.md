# Lights Out readiness review

Reviewed **3 December 2026 (Europe/Berlin)**.

## Submission follow-through

[Catalog PR #309](https://github.com/busy-app/busy-apps-catalog/pull/309) was opened by `btutal` on 3 December 2026 at 22:45 UTC (23:45 CET), with contest participation and all author declarations selected in the initial PR. It submits version 0.13.0 from the reviewed source pin below and changes exactly one catalog manifest.

The upstream Validate and Workflow security runs are awaiting maintainer approval (`action_required`). Catalog validation, a maintainer review and publication remain pending. See [SUBMISSION.md](SUBMISSION.md) for run links and the submission record. The audit below describes the checks performed before submission.

## Verdict at review time

**Ready for continued development and for the final catalog submission step.** Lights Out 0.13.0 already implements Quick Run, Five Runs and local Versus. No blocking implementation or catalog-format issue was found in this review. A prepared packet and a local preflight are not catalog approval or a contest entry.

Reviewed repository head: `4561d2525c0a7bc2bd54a2eeafcd5ac0f0574c5e`. Prepared application source: `21b369b5135f7a692310537318d6d3575eb6960e`. The difference between those commits is three submission-documentation files; application code, dependencies, assets, listing and screenshots are identical. This review's follow-up changes correct maintainer documentation and preserve that application candidate.

## Fresh verification

Checks ran in an isolated Linux checkout with Node 24.22.3 and npm 11.19.1. The repository's .nvmrc remains v24.16.0; this review used the supported Node 24 major, not that exact minor. Existing GitHub CI also passed for both reviewed commits using the workflow's configured Node version.

| Check | Result |
| --- | --- |
| Locked dependencies | `npm ci --ignore-scripts --no-audit --no-fund` succeeded. Exactly one supported lockfile; CLI pinned to 0.6.0. |
| Focused state tests | `npm test`: **20 passed, 0 failed**. |
| TypeScript | `npm run typecheck`: passed. |
| Official builder | Direct `./node_modules/.bin/busy-cli build`: passed, without a project prebuild or asset-generation step. |
| App manifest | 249 bytes; ID `dev.studio149.lightsout`; version 0.13.0; API 27.15.0; no debug flag. |
| Package | 20,127-byte archive; 44,996 bytes unpacked; 13 entries. Largest JS file 30,566 bytes. All below catalog limits. |
| Listing text | Short description 79 characters; expanded description 690; changelog 179. |
| Native screenshots | All 5 referenced fronts are PNG 72×16; both referenced backs are PNG 160×80; all are 8-bit and below size limits. |
| Icons | Front 8×8 and rear 11×11 PNG, 8-bit channels; included in the built package. |
| Source/license | Public repository with standard MIT LICENSE present at the pinned candidate. |
| GitHub CI | [Candidate run](https://github.com/Studio-149/Lights-Out/actions/runs/47215178696) and [reviewed-head run](https://github.com/Studio-149/Lights-Out/actions/runs/47215296262) succeeded. |

The official emulator CLI at `dc97750700d5a8921d7b34a598b786bbd9381139` was run with `check <project> --json` against the freshly built package. Result: **54 passed, 0 failures, 0 warnings, 5 unchecked, 7 not applicable**. Its firmware reference was 1.5.1 / API 27.16.0. This read-only check does not require the desktop emulator to run and does not execute the game.

The local checker bundles catalog rules from `cd70f339688523a0d0be6869ed8835f17ad941d4` dated 12 November 2026. This review separately read the live official development guide, catalog Contribution Guide, Terms for Authors and contest rules, rather than treating the bundled snapshot as automatically current.

The five checks reserved for the real catalog flow are:

1. The PR changes exactly the single allowed application manifest.
2. The catalog's own isolated offline build succeeds.
3. The submitted version is acceptable relative to any published version.
4. The source repository matches the original publication identity, if this is an update.
5. The PR author makes the required authorship/write-access declaration.

A separate static firmware hint suggested testing older firmware before lowering the API floor. It is not a failure or catalog warning. Keep 27.15.0 until earlier-firmware behavior is actually verified; a text scan cannot prove compatibility.

## Code and gameplay review

The state machine uses Start press/release, release-before-countdown, duplicate/trailing-event guards, token cancellation and serialized drawing. A press while the blackout request is pending is an unscored retry. Stored solo records are validated and isolated by mode; storage writes occur after capture. Versus alternates six turns, substitutes 5000 ms for fouls, compares three-attempt medians and changes the first player on rematch. No external service, account or telemetry transport was found in the application code.

No new physical-device session or live emulator gameplay session was run in this audit. Gameplay-on-emulator evidence and capture provenance are recorded in [VALIDATION.md](VALIDATION.md) and its logs/screenshots. This review independently checked the code, tests, built package, screenshot metadata and local preflight; it does not turn earlier evidence into a new hardware test.

Timing remains approximate: elapsed wall-clock time from draw acknowledgement, rounded to 10 ms. The firmware does not expose a physical LED-onset or button-contact timestamp to this app. Debounce, queues and small clock corrections can still affect a plausible result. This limitation is already disclosed in README and the draft PR. Physical playtesting should check perceived fairness; calibrated millisecond accuracy is not claimed or required by the catalog.

## Official-rule comparison

| Area | Assessment |
| --- | --- |
| Current agent guidance | The canonical entry remains [go.busy.app/agents](https://go.busy.app/agents). Stock firmware, supported local APIs and an independent app build fit that guidance. |
| Catalog preparation | Public source, MIT license, locked CLI, direct build, native PNGs, valid metadata and full 40-character source SHA are present. [Contribution Guide](https://github.com/busy-app/busy-apps-catalog/blob/main/CONTRIBUTING.md) |
| Testing | Official emulator testing is expressly accepted. Hardware calibration is a separate quality question. [Contribution Guide](https://github.com/busy-app/busy-apps-catalog/blob/main/CONTRIBUTING.md) |
| Rights and data | Retain public published source and respect third-party rights. The current app keeps names/settings/scores local; no external personal-data transmission was found. The terms require a linked privacy policy if personal data is sent. [Terms for Authors](https://github.com/busy-app/busy-apps-catalog/blob/main/TERMS.md) |
| AI assistance | The draft accurately declares AI-generated implementation/assets/tests/docs under Berkay's direction. Use the current official PR template. [Author guidance](https://github.com/busy-app/busy-apps-catalog/blob/main/AGENTS.md) |
| Contest | Category `games`; submit by 7 December 2026, 23:59 UTC (**8 December, 00:59 CET in Munich**). The PR's referenced version at that deadline is the judged version. Approval and publication are also required by 10 December; no exact time is given for that condition. Multiple apps are permitted. [Official rules](https://busy.app/pages/terms-of-js-apps-contest) |

## Documentation corrected in this review

- Current AGENTS and brief now describe implemented 0.13.0 rather than instructing a fresh M0 scaffold.
- The first-task prompt is explicitly historical.
- The brief matches Five Runs' five-clean-attempt record rule and implemented Versus, native Setup, audio and Back behavior.
- The active physical checklist uses Lights Out, while historical Five Red records remain identifiable as history.
- Submission instructions explain the judging-version freeze and distinguish organization author from individual entrant.

No runtime code, gameplay, app version, dependency pin, catalog listing, screenshot, prepared source SHA or acceptance declaration was changed by these documentation corrections. The catalog PR has since been opened with the owner's explicit authorization. The remaining external steps are maintainer workflow approval, the catalog's own checks, review and publication. See [SUBMISSION.md](SUBMISSION.md).
