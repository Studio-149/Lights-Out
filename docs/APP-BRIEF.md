# Lights Out — app brief

Updated **3 December 2026 (Europe/Berlin)**.

## Decision and identity

Berkay proposed a five-red-light reaction game inspired by a race start, then approved moving it into naming and development preparation. Berkay created the public repository as Five Red, then chose the final name **Lights Out** after playing the prototype. This brief describes the implemented 0.13.0 baseline and its remaining validation limits. The original M0 prompt is retained as history, not the next implementation instruction.

| Item | Direction |
| --- | --- |
| App name | **Lights Out** — confirmed |
| Repository | [Studio-149/Lights-Out](https://github.com/Studio-149/Lights-Out) — created by Berkay |
| Creator | Studio 149 |
| Tagline | Hold your nerve. Beat your best. |
| Description | An offline race-start reaction game for BUSY Bar. Five red lights. Wait for lights out. Hit Start. |
| Manifest ID | `dev.studio149.lightsout` |
| Platform | Native BUSY Bar JavaScript app on stock firmware |
| Current baseline | Playable 0.13.0; catalog packet prepared; physical reaction latency remains uncalibrated |

The identity uses our own name and assets. The game takes its central interaction from race starts; it does not need official series branding, race data, accounts or a backend.

## Experience

The appeal is anticipation and a quick retry: five lights build tension, the final wait is unpredictable, and a physical button makes the response satisfying. A player should understand the game immediately and be able to hand the Bar to a friend.

Current sequence:

1. In Ready, press Start and release it to arm an attempt.
2. Illuminate five red lamps in sequence, approximately one second apart. An optional original 95 ms pip accompanies each acknowledged lamp at the Bar's current volume.
3. Keep all five lit for a randomized one-to-four-second hold. This is our gameplay interval, not a claim about official racing rules.
4. Extinguish all five together in one display update.
5. Capture the first Start `press` and show the approximate reaction time.
6. A clear early press produces the **Too soon** result. In solo modes, release and tap Start for another attempt. Versus first shows the next player's full-screen card and requires a separate press/release to arm it.

Use the 72×16 front for the lights and a large result with its unit. Keep margins, strong contrast and at most two lines. The current app uses firmware rear mirroring. Freeze drawing during measurement except for the single lights-out update.

Lights-out must remain an owned black canvas element or bitmap. Do not delete all drawing elements and inadvertently show the firmware's Loading fallback. Do not add a beep or new text at lights-out: the intended stimulus is the lights disappearing.

## Implemented release scope

| Feature | Behavior |
| --- | --- |
| Quick Run | Unlimited independent attempts with a quick retry and a saved best. Default menu selection. |
| Five Runs | Exactly five attempts. All five must be valid to produce a median and qualify for its separate record. A jump or timeout consumes an attempt and makes the series show No score with its foul count. Technical retries do not consume an attempt. |
| Versus | Two players alternate three attempts each. Lower median wins; equal medians draw. A foul contributes 5000 ms, while a technical retry keeps the same turn. Rematches reverse who starts. Full-screen player cards precede each turn. |
| Personal best | Quick Run and Five Runs use separate local records. Versus does not load or change them. Save after measurement; keep record formats distinct if the timing algorithm changes. |
| Native Setup | Optional start-light sound and optional local player names. Settings are read on app launch; no duplicate setup menu inside the game. |
| Offline operation | Gameplay, random hold and score storage work without external connectivity. |
| Clear controls | One main action on Start. Wheel/OK select a mode only when outside an active attempt. |

A single lucky valid attempt with four false starts cannot become a Five Runs record. The original proposal to calculate a median from only the valid subset has been superseded by the five-clean-attempt rule. Versus deliberately uses a different foul-penalty rule, described in [VERSUS.md](VERSUS.md).

Online rankings, player accounts, tournaments, achievements, a racing simulation and extra minigames remain outside the current release. Local display names are already supported; they are not online profiles.

## Controls and round lifecycle

| Control | Ready/results | During an attempt |
| --- | --- | --- |
| Start | Start/retry, followed by release before countdown; Versus results first reveal the next player | First `press` is the reaction or early press |
| Wheel | Select Quick Run, Five Runs or Versus on the play menu | Ignore movement |
| OK | Confirm the selected menu mode | No secondary gameplay action |
| Short Back | From Ready return to the play menu; from the play menu exit | Cancel the attempt/series/match and return to its Ready/player card |
| Long Back | Firmware-reserved force quit | Firmware-reserved force quit |

Do not pause and resume an armed countdown. Returning after a pause would compromise the intended anticipation; cancellation starts a fresh attempt instead.

Use an explicit state model:

`ready → awaiting-release → lighting → hold → extinguishing → reacting → result`

- Handle Start with `press`/`release`, not `short`. Ignore its `long` and `repeat` events. The arming press and its trailing events must never count as a reaction or second retry.
- During `lighting` and `hold`, an observed Start press is a false start.
- During `extinguishing`, while the draw request is pending, an observed Start press is an unscored **Retry**. This handles visible software ambiguity; it cannot detect every physical near-boundary press.
- During `reacting`, only the first Start press is eligible. A five-second timeout ends an unanswered attempt.
- Draw failure, invalid elapsed values or detectable clock discontinuity invalidate the attempt without a personal best. Explain a technical retry briefly.
- Back, retry and exit invalidate the round token and timers. An old draw completion must not relight lamps, advance a cancelled round or save a score. If a stale draw already reached the display, restore the current screen in the serialized draw queue.
- Save results once, after the attempt. A restarted app opens the play menu on Quick Run; it does not resume a partly timed attempt.

## Timing evidence and limits

The source investigation concerns stock firmware **1.5.1**, commit `2847aa037360490a2e7806fcc5c03f2ac3544bb3`. These are source findings, not measurements of Lights Out running on hardware.

| Finding | Design consequence |
| --- | --- |
| JavaScript time uses the RTC subsecond clock, with a nominal step of 1000/256 ≈ 3.9 ms. [JS port](https://github.com/busy-app/busybar-firmware/blob/2847aa037360490a2e7806fcc5c03f2ac3544bb3/targets/f21/jerryscript/jerryscript_glue.c) · [RTC](https://github.com/busy-app/busybar-firmware/blob/2847aa037360490a2e7806fcc5c03f2ac3544bb3/targets/f21/furi_hal/furi_hal_rtc.c) | Millisecond-format scores are possible. One-millisecond accuracy is not established. |
| This is wall-clock time; synchronization can change it. [Time correction](https://github.com/busy-app/busybar-firmware/blob/2847aa037360490a2e7806fcc5c03f2ac3544bb3/applications/services/time/time_update.c) | Reject detectable invalid timing. Do not claim simple sanity checks catch every small clock correction. |
| `press` follows debounce; `short` follows release. JS input events do not carry a hardware timestamp. [Input definitions](https://github.com/busy-app/busybar-firmware/blob/2847aa037360490a2e7806fcc5c03f2ac3544bb3/applications/services/input/input.h) · [JS events](https://github.com/busy-app/busybar-firmware/blob/2847aa037360490a2e7806fcc5c03f2ac3544bb3/applications/services/js_runner/js_input.c) | Timestamp at handler entry, using `press`; the result includes delivery delay. Do not subtract an assumed constant to call it calibrated. |
| Draw completion is not a physical LED-onset timestamp. Rendering and the front-display queue add latency. [Canvas](https://github.com/busy-app/busybar-firmware/blob/2847aa037360490a2e7806fcc5c03f2ac3544bb3/applications/services/canvas/canvas.c) · [Front display](https://github.com/busy-app/busybar-firmware/blob/2847aa037360490a2e7806fcc5c03f2ac3544bb3/applications/services/front_display/front_display.c) | Neither request start nor acknowledgement is exact visible lights-out. Choose and document a scoring convention after the physical probe. |

The input and display queues can move a physical press across the software boundary even after the explicit draw-pending retry rule. This is a casual local reaction game; physical testing must establish whether that uncertainty is acceptable in play.

The current implementation records lights-out request start, draw acknowledgement and reaction-handler entry, then reports both elapsed intervals after the attempt. Its provisional displayed score is elapsed time from draw acknowledgement, rounded to the nearest 10 ms, with a 10 ms minimum display value. Rounding does not create accuracy or remove variable latency. A revised timing convention must be tested and must not silently mix incompatible saved records.

Keep one draw request in flight. After the fifth lamp's short optional pip, keep the final hold/reaction period free of animation, extra rear-screen updates, further audio, localStorage writes, external requests and diagnostic-output bursts. Lights-out is silent. A continuously redrawn stopwatch is unnecessary.

## Development milestones

### M0 — playable timing probe

**Status:** Implemented; this is historical scope. See [validation](VALIDATION.md) for the subsequent versions and [readiness review](READINESS.md) for the current audit.

The original milestone covered Ready, five lights, randomized hold, reaction capture, false start, timeout and retry, with diagnostics emitted after the attempt. It has been completed and extended; do not strip the existing application back to M0.

Verify held/early/double presses, Back in every phase, ignored trailing events, transition presses, timeout, draw failure, stale callbacks and invalid time differences. These are meaningful state tests; avoid expanding a test suite around trivial rendering details.

Physical quality check: play roughly 20–30 rounds on the actual Bar and film the lights and button together at 120/240 fps if available. Compare reported intervals with visible behavior, including ordinary background activity, and record the firmware. This checks practical latency/jitter, not scientific calibration. It remains separate from official catalog eligibility, which accepts testing in the official emulator.

### M1 — complete first release

**Status:** Quick Run, Five Runs, saved records, original icons/sound and local Versus are implemented in 0.13.0. Preserve these features. Physical timing remains described as approximate rather than calibrated.

### M2 — packaging and submission preparation

**Status:** MIT license, lockfile, native screenshots and an exact-source submission packet are present. Follow [SUBMISSION.md](SUBMISSION.md) and [READINESS.md](READINESS.md). The catalog's own build/checks and moderator review still happen after a PR is opened; a prepared packet is not an entry or approval.

## Build and environment

Scaffolding is complete. Use the existing official BUSY tooling, manifest, package.json, lockfile, source and checked-in assets. The catalog build must not fetch private Lab content or depend on an asset-generation script. Keep emulator state, secrets and dependencies out of source control.

Lights Out's recorded official emulator is release 0.1.0-beta.8 at `dc97750700d5a8921d7b34a598b786bbd9381139`, using firmware 1.5.1 / API 27.16.0. The manifest API floor remains 27.15.0; earlier-firmware compatibility is not established by that field alone. The shared Lab's separate 1.4.1 baseline is unchanged. Review toolchain or compatibility changes deliberately.

## Discovery and references

On 3 December 2026, the reviewed BUSY catalog contained 143 application manifests, with 23 open and 170 closed PRs inspected. No exact race-start game surfaced in that bounded scan. [Catalog snapshot](https://github.com/busy-app/busy-apps-catalog/tree/cc7eb63e02559ffd501e6745cbd4102d68cdf632) · [Bop Back](https://github.com/busy-app/busy-apps-catalog/pull/223) is a nearby rhythm-game reference, not proof of calibrated reaction timing.

The name **Lights Out** is already used by other reaction games, including [F1RaceDraft](https://www.f1racedraft.com/games/lights-out). The working title Five Red was replaced by Lights Out after the first physical playtest. No exclusivity claim is made from the naming search.

Start each implementation task with **https://go.busy.app/agents**. Useful supporting references:

- [JS apps](https://docs.busy.app/bar/dev/js-apps) and [build guide](https://docs.busy.app/bar/dev/js-apps/build).
- [Official emulator](https://github.com/busy-app/busybar-emulator).
- [Catalog contribution guide](https://github.com/busy-app/busy-apps-catalog/blob/main/CONTRIBUTING.md) and [author terms](https://github.com/busy-app/busy-apps-catalog/blob/main/TERMS.md).
- [2026 contest rules](https://busy.app/pages/terms-of-js-apps-contest), relevant to that event only; recheck dates and terms before submission.
- [Private Studio149 Lab shortlist](https://github.com/Studio-149/BUSY-Bar-Lab/blob/main/docs/APP-IDEAS.md), optional collaborator context rather than a build dependency.
