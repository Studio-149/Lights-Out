# Lights Out — app brief

Updated **3 December 2026 (Europe/Berlin)**.

## Decision and identity

Berkay proposed a five-red-light reaction game inspired by a race start, then approved moving it into naming and development preparation. Berkay created the public repository as Five Red, then chose the final name **Lights Out** after playing the prototype. This brief is the implementation starting point; detailed gameplay defaults below may change after the prototype.

| Item | Direction |
| --- | --- |
| App name | **Lights Out** — confirmed |
| Repository | [Studio-149/Lights-Out](https://github.com/Studio-149/Lights-Out) — created by Berkay |
| Creator | Studio 149 |
| Tagline | Hold your nerve. Beat your best. |
| Description | An offline race-start reaction game for BUSY Bar. Five red lights. Wait for lights out. Hit Start. |
| Intended manifest ID | `dev.studio149.lightsout` |
| Platform | Native BUSY Bar JavaScript app on stock firmware |
| First milestone | Small practice/timing prototype, followed by physical validation |

The identity uses our own name and assets. The game takes its central interaction from race starts; it does not need official series branding, race data, accounts or a backend.

## Experience

The appeal is anticipation and a quick retry: five lights build tension, the final wait is unpredictable, and a physical button makes the response satisfying. A player should understand the game immediately and be able to hand the Bar to a friend.

Proposed sequence:

1. In Ready, press Start and release it to arm an attempt.
2. Illuminate five red lamps in sequence. Begin with approximately one second between lamps; keep this configurable in code while testing.
3. Keep all five lit for a randomized hold. A proposed initial range is one to four seconds, not a claim about official racing rules.
4. Extinguish all five together in one display update.
5. Capture the first Start `press` and show the approximate reaction time.
6. A clear early press produces **Jump start**. Start begins the next attempt after its release.

Use the 72×16 front for the lights and a large result with its unit. Keep margins, strong contrast and at most two lines. Begin the prototype with the default rear mirroring; add a custom 160×80 rear summary only when round count, best and instructions justify it. Freeze both screens during measurement except for the single lights-out update.

Lights-out must remain an owned black canvas element or bitmap. Do not delete all drawing elements and inadvertently show the firmware's Loading fallback. Do not add a beep or new text at lights-out: the intended stimulus is the lights disappearing.

## First-release scope

| Feature | Behavior |
| --- | --- |
| Practice | Unlimited independent attempts with a quick retry. |
| Five-attempt challenge | Exactly five player attempts, then a summary. False starts and timeouts consume an attempt; technical retries do not. |
| Results | Individual accepted reaction times, best, median of valid times, valid-attempt count, false-start count and timeout count. Use `—` when no valid times exist. |
| Personal best | Save only accepted single-attempt scores locally, after measurement. Separate records if the timing algorithm changes. |
| Offline operation | Gameplay, random hold and score storage work without external connectivity. |
| Clear controls | One main action on Start. Wheel/OK select a mode only when outside an active attempt. |

A session summary must show how many results were valid. A single lucky valid attempt with four false starts must not look like a consistently excellent session. Do not add a composite session leaderboard in v1.

Named player profiles, online rankings, tournaments, achievements, a racing simulation and extra minigames are later possibilities. The timing prototype does not need those features, custom animation assets or a settings screen.

## Controls and round lifecycle

| Control | Ready/results | During an attempt |
| --- | --- | --- |
| Start | Start/retry, followed by release before countdown | First `press` is the reaction or early press |
| Wheel | Select Practice or Challenge when available | Ignore movement |
| OK | Confirm mode when available | No secondary gameplay action |
| Short Back | Return to menu; exit from the top level | Cancel the attempt and return to menu |
| Long Back | Firmware-reserved force quit | Firmware-reserved force quit |

Do not pause and resume an armed countdown. Returning after a pause would compromise the intended anticipation; cancellation starts a fresh attempt instead.

Use an explicit state model:

`ready → awaiting-release → lighting → hold → extinguishing → reacting → result`

- Handle Start with `press`/`release`, not `short`. Ignore its `long` and `repeat` events. The arming press and its trailing events must never count as a reaction or second retry.
- During `lighting` and `hold`, an observed Start press is a false start.
- During `extinguishing`, while the draw request is pending, an observed Start press is an unscored **Retry**. This handles visible software ambiguity; it cannot detect every physical near-boundary press.
- During `reacting`, only the first Start press is eligible. A proposed five-second timeout ends an unanswered attempt; confirm that duration during playtesting.
- Draw failure, invalid elapsed values or detectable clock discontinuity invalidate the attempt without a personal best. Explain a technical retry briefly.
- Back, retry and exit invalidate the round token and timers. An old draw completion must not relight lamps, advance a cancelled round or save a score. If a stale draw already reached the display, restore the current screen in the serialized draw queue.
- Save results once, after the attempt. A restarted app returns to Ready; it does not resume a partly timed attempt.

## Timing evidence and limits

The source investigation concerns stock firmware **1.5.1**, commit `2847aa037360490a2e7806fcc5c03f2ac3544bb3`. These are source findings, not measurements of Lights Out running on hardware.

| Finding | Design consequence |
| --- | --- |
| JavaScript time uses the RTC subsecond clock, with a nominal step of 1000/256 ≈ 3.9 ms. [JS port](https://github.com/busy-app/busybar-firmware/blob/2847aa037360490a2e7806fcc5c03f2ac3544bb3/targets/f21/jerryscript/jerryscript_glue.c) · [RTC](https://github.com/busy-app/busybar-firmware/blob/2847aa037360490a2e7806fcc5c03f2ac3544bb3/targets/f21/furi_hal/furi_hal_rtc.c) | Millisecond-format scores are possible. One-millisecond accuracy is not established. |
| This is wall-clock time; synchronization can change it. [Time correction](https://github.com/busy-app/busybar-firmware/blob/2847aa037360490a2e7806fcc5c03f2ac3544bb3/applications/services/time/time_update.c) | Reject detectable invalid timing. Do not claim simple sanity checks catch every small clock correction. |
| `press` follows debounce; `short` follows release. JS input events do not carry a hardware timestamp. [Input definitions](https://github.com/busy-app/busybar-firmware/blob/2847aa037360490a2e7806fcc5c03f2ac3544bb3/applications/services/input/input.h) · [JS events](https://github.com/busy-app/busybar-firmware/blob/2847aa037360490a2e7806fcc5c03f2ac3544bb3/applications/services/js_runner/js_input.c) | Timestamp at handler entry, using `press`; the result includes delivery delay. Do not subtract an assumed constant to call it calibrated. |
| Draw completion is not a physical LED-onset timestamp. Rendering and the front-display queue add latency. [Canvas](https://github.com/busy-app/busybar-firmware/blob/2847aa037360490a2e7806fcc5c03f2ac3544bb3/applications/services/canvas/canvas.c) · [Front display](https://github.com/busy-app/busybar-firmware/blob/2847aa037360490a2e7806fcc5c03f2ac3544bb3/applications/services/front_display/front_display.c) | Neither request start nor acknowledgement is exact visible lights-out. Choose and document a scoring convention after the physical probe. |

The input and display queues can move a physical press across the software boundary even after the explicit draw-pending retry rule. This is a casual local reaction game; physical testing must establish whether that uncertainty is acceptable in play.

For the prototype, record three timestamps: lights-out request start, draw acknowledgement, and first reaction-handler entry. Record both candidate elapsed intervals in diagnostics after the attempt. Choose a consistent reference and display rounding only after reviewing the observations. Rounding to 10 ms is a candidate, not a way to create accuracy or remove variable latency.

Keep one draw request in flight. During the final hold/reaction period, avoid animation, extra rear-screen updates, audio, localStorage writes, network calls and diagnostic-output bursts. A continuously redrawn stopwatch is unnecessary.

## Development milestones

### M0 — playable timing probe

**Status:** Implemented and exercised on the official 1.5.1 emulator. See [M0 validation](VALIDATION.md) for the tests, provisional display convention, and remaining physical-device check.

Build only Ready, the five lights, randomized hold, reaction capture, false start, timeout and retry. Include unobtrusive timing diagnostics captured in memory and emitted after the attempt. Use the official emulator to verify state behavior and prepare a package for the physical Bar.

Verify held/early/double presses, Back in every phase, ignored trailing events, transition presses, timeout, draw failure, stale callbacks and invalid time differences. These are meaningful state tests; avoid expanding a test suite around trivial rendering details.

Physical check: play roughly 20–30 rounds on the actual 1.5.1 Bar and film the lights and button together at 120/240 fps if available. Compare the reported intervals with visible behavior, including ordinary background activity. This is a practical latency/jitter check, not scientific calibration. Record the observed limits and the chosen timing convention. Emulator success alone does not pass this milestone's physical check.

### M1 — complete first release

After the timing is acceptable, add the five-attempt challenge, compact saved scores, final front/rear layouts, both app icons and small result feedback. Keep the lights-out cue visual and the critical timing window quiet.

### M2 — packaging and submission preparation

Verify a clean independent install and build from a supported committed lockfile. Add the chosen open-source license, actual controls, accurately attributed assets/AI assistance, real native screenshots and separate emulator/hardware test notes. Reread current catalog and contest requirements; preparation is separate from making a submission.

## Build and environment

Use the official scaffolder and BUSY tooling according to current guidance. The repository owns its manifest, package.json, lockfile, source and required assets. The catalog build must not fetch private Lab content. Keep emulator state, secrets and dependencies out of source control.

The shared Lab currently pins emulator commit `ffd689bb3b29736062d025dbd169bf7d20b8ebd5`, firmware 1.4.1 and API 27.15.0. That is a historical verified baseline, not proof of parity with the physical 1.5.1 device. Review a suitable official emulator revision for Lights Out, record it separately, and leave the Lab's pins unchanged unless an update is independently reviewed. Choose the manifest API minimum from the endpoints actually used.

## Discovery and references

On 3 December 2026, the reviewed BUSY catalog contained 143 application manifests, with 23 open and 170 closed PRs inspected. No exact race-start game surfaced in that bounded scan. [Catalog snapshot](https://github.com/busy-app/busy-apps-catalog/tree/cc7eb63e02559ffd501e6745cbd4102d68cdf632) · [Bop Back](https://github.com/busy-app/busy-apps-catalog/pull/223) is a nearby rhythm-game reference, not proof of calibrated reaction timing.

The name **Lights Out** is already used by other reaction games, including [F1RaceDraft](https://www.f1racedraft.com/games/lights-out). The working title Five Red was replaced by Lights Out after the first physical playtest. No exclusivity claim is made from the naming search.

Start each implementation task with **https://go.busy.app/agents**. Useful supporting references:

- [JS apps](https://docs.busy.app/bar/dev/js-apps) and [build guide](https://docs.busy.app/bar/dev/js-apps/build).
- [Official emulator](https://github.com/busy-app/busybar-emulator).
- [Catalog contribution guide](https://github.com/busy-app/busy-apps-catalog/blob/main/CONTRIBUTING.md) and [author terms](https://github.com/busy-app/busy-apps-catalog/blob/main/TERMS.md).
- [2026 contest rules](https://busy.app/pages/terms-of-js-apps-contest), relevant to that event only; recheck dates and terms before submission.
- [Private Studio149 Lab shortlist](https://github.com/Studio-149/BUSY-Bar-Lab/blob/main/docs/APP-IDEAS.md), optional collaborator context rather than a build dependency.
