# Lights Out

Lights Out is a native JavaScript reaction game for BUSY Bar. The name and repository `Studio-149/Lights-Out` are confirmed. Version 0.13.0 already implements Quick Run, Five Runs and local Versus. Start with [README](README.md), [the current app brief](docs/APP-BRIEF.md), [validation](docs/VALIDATION.md) and [submission readiness](docs/READINESS.md). [The first task](docs/FIRST-TASK.md) is historical; do not restart M0 or remove completed features because of that prompt. Update status and evidence as work progresses.

## Current guidance and scope

- At the start of every BUSY task, fetch **https://go.busy.app/agents** and follow its current applicable guidance. Keep this canonical short URL in project instructions; do not replace it with a fixed redirect target or a copied routing guide.
- Work in the existing application. Preserve its source, assets, app identity and saved-score formats. Scaffolding is already complete.
- Use stock firmware and supported JavaScript/device APIs. Do not modify firmware or weaken emulator protections.
- Preserve the tested behavior while fixing or extending it. A working emulator build is not physical timing validation. Record actual firmware, emulator and dependency versions in the validation report. Official catalog rules accept emulator testing; uncalibrated physical timing remains a product limitation to describe accurately.

## Game-specific requirements

- Use Start `press` and `release` for the reaction mechanic. This is an intentional exception to the usual `short`-event UI convention: `short` occurs after release and adds holding time to a reaction score.
- Require a fresh release before each countdown. Ignore Start `short`, `long` and `repeat`; one physical press must cause at most one game action.
- Follow the state model and ambiguous-transition policy in the brief. Cancel stale timers and asynchronous draw completions using a round token or equivalent.
- Keep rendering event-driven, with one draw in flight. Use a retained black element for lights-out; clearing every element can expose the firmware's Loading state.
- After the fifth lamp's optional short pip, keep the final hold and reaction window quiet except for the lights-out update and necessary input/time handling. Defer storage, extra drawing and diagnostic output until the attempt ends; lights-out itself is silent.
- Treat measured times as approximate. Do not assume a monotonic clock, hardware input timestamps, a display-onset timestamp, or a fixed latency correction. Never present untested millisecond accuracy.

## Independent build

- Node runs development tools; app code runs in embedded JerryScript. Start with Node 24, then follow verified upstream requirements and record deliberate version changes.
- Keep the app's manifest, package.json, supported lockfile, required resources and build instructions in this repository. Do not fetch the private Lab during install, build or catalog packaging.
- Preserve app ID `dev.studio149.lightsout`. Its manifest API floor is 27.15.0; distinguish this from tested firmware and do not lower it based only on a static compatibility hint.
- The app's recorded emulator is official release 0.1.0-beta.8, commit `dc97750700d5a8921d7b34a598b786bbd9381139`, using firmware 1.5.1 / API 27.16.0. The private Lab's older 1.4.1 pin is independent. Review version changes deliberately.

## Evidence required

Verify the state transitions and boundary cases in the brief, typecheck and build, then install and exercise the app in the official emulator. Capture native front/rear screenshots and inspect logs. Report physical-device testing separately, including what was not measured. Keep automated tests focused on real timing/state risks rather than duplicating implementation details.

The shared [private Lab](https://github.com/Studio-149/BUSY-Bar-Lab) is optional maintainer context. The app brief and public upstream references must be enough to work on Lights Out without that access.
