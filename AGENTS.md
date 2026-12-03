# Lights Out

Lights Out is a native JavaScript reaction game for BUSY Bar. The name and repository `Studio-149/Lights-Out` are confirmed. Read [the app brief](docs/APP-BRIEF.md) and [the first task](docs/FIRST-TASK.md) before implementation. Update the status and evidence as work progresses.

## Current guidance and scope

- At the start of every BUSY task, fetch **https://go.busy.app/agents** and follow its current applicable guidance. Keep this canonical short URL in project instructions; do not replace it with a fixed redirect target or a copied routing guide.
- Inspect existing files before scaffolding. Preserve work and follow the generated project's instructions alongside these app-specific requirements. A scaffolder must not overwrite this documentation without reconciliation.
- Use stock firmware and supported JavaScript/device APIs. Do not modify firmware or weaken emulator protections.
- Implement the timing prototype first. A working emulator build is not physical timing validation. Record actual firmware, emulator and dependency versions in the validation report.

## Game-specific requirements

- Use Start `press` and `release` for the reaction mechanic. This is an intentional exception to the usual `short`-event UI convention: `short` occurs after release and adds holding time to a reaction score.
- Require a fresh release before each countdown. Ignore Start `short`, `long` and `repeat`; one physical press must cause at most one game action.
- Follow the state model and ambiguous-transition policy in the brief. Cancel stale timers and asynchronous draw completions using a round token or equivalent.
- Keep rendering event-driven, with one draw in flight. Use a retained black element for lights-out; clearing every element can expose the firmware's Loading state.
- During the final hold and reaction window, perform only the lights-out update and necessary input/time handling. Defer storage, extra drawing, audio and diagnostic output until the attempt ends.
- Treat measured times as approximate. Do not assume a monotonic clock, hardware input timestamps, a display-onset timestamp, or a fixed latency correction. Never present untested millisecond accuracy.

## Independent build

- Node runs development tools; app code runs in embedded JerryScript. Start with Node 24, then follow verified upstream requirements and record deliberate version changes.
- Keep the app's manifest, package.json, supported lockfile, required resources and build instructions in this repository. Do not fetch the private Lab during install, build or catalog packaging.
- The intended app ID is `dev.studio149.lightsout`. Select the minimum API version from actual endpoint requirements and distinguish it from the firmware versions tested.
- The Lab currently pins firmware 1.4.1; the physical timing investigation concerns 1.5.1. Review and record an appropriate official emulator pin for this app. Do not silently change the Lab's pin or claim version parity without checking it.

## Evidence required

Verify the state transitions and boundary cases in the brief, typecheck and build, then install and exercise the app in the official emulator. Capture native front/rear screenshots and inspect logs. Report physical-device testing separately, including what was not measured. Keep automated tests focused on real timing/state risks rather than duplicating implementation details.

The shared [private Lab](https://github.com/Studio-149/BUSY-Bar-Lab) is optional maintainer context. The app brief and public upstream references must be enough to work on Five Red without that access.
