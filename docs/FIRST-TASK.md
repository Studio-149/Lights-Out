# Historical first development task — Lights Out

**Completed prototype task; retained for history.** Lights Out is now at 0.13.0 with Quick Run, Five Runs, persistent solo records and local Versus. Do not rerun this prompt as a fresh scaffold or treat its M0-only exclusions as current scope. Use [README](../README.md), [the current brief](APP-BRIEF.md), [validation](VALIDATION.md) and [readiness review](READINESS.md) for the next task.

Use this task in the **Studio-149/Lights-Out** repository after its current instructions and files are available to the development environment. The app must remain buildable without access to the private Lab.

## Ready-to-use prompt

```text
Build the first playable native BUSY Bar timing prototype for Lights Out in this repository.

Read AGENTS.md and docs/APP-BRIEF.md first. Fetch https://go.busy.app/agents and follow its current guidance for the environment. Inspect existing files and preserve them when scaffolding. Use the official tools, stock firmware, and supported APIs. Keep the app independently buildable with its own package.json and committed supported lockfile.

Identity: Lights Out, by Studio 149. Intended manifest ID: dev.studio149.lightsout. Choose the API minimum from actual endpoint requirements. Record actual Node, CLI, library, emulator and firmware versions. The physical timing target is firmware 1.5.1; do not assume the Lab's existing 1.4.1 emulator proves that behavior, and do not silently change the Lab pins.

Implement M0 only: Ready, Start press followed by release, five sequential red lights, a randomized final hold, one lights-out update, first Start-press capture, jump start, timeout and quick retry. Use the explicit state model in the brief. Ignore trailing Start short/long/repeat events. Require release before each attempt. Back cancels; long Back remains firmware-controlled. Do not resume a paused countdown.

Use a retained black drawing element for lights-out. Serialize drawing and invalidate stale timers/callbacks with a round token. A press while the extinguishing draw is pending gives an unscored Retry. Draw failure and detectable invalid timing must not create a score. Neither this rule nor a draw acknowledgement proves the LEDs' exact physical state.

Record lights-out request start, draw acknowledgement and reaction-handler entry. Keep diagnostics in memory during the measurement and emit them afterward. Date.now is not established as monotonic, and input events lack hardware timestamps. Do not subtract guessed debounce/display latency or claim 1 ms accuracy. Preserve enough evidence to choose a consistent scoring reference and rounding after the physical test.

Keep the final hold/reaction window quiet: no continuous stopwatch, extra front/rear rendering, storage writes, external network requests, audio cue or log bursts. Keep gameplay offline and memory bounded. Defer five-attempt mode, persistent bests and decorative assets until the timing probe is checked.

Verify state risks with focused checks: early and held buttons, double/trailing events, transition input, Back in each phase, timeout, failed/delayed draw, stale completion and invalid elapsed values. Typecheck/build, install/run in the official emulator, inspect logs and capture native 72x16 front and 160x80 rear screenshots. Read the actual generated scripts before giving commands.

Deliver the runnable M0 source and package, concise controls, exact local build/install commands, version/test evidence, and a short physical-Bar test procedure. If the physical device is unavailable in this environment, finish the emulator work and package; clearly leave the physical timing verdict pending. Update README and the brief with observed status. Do not claim hardware validation from emulator results.
```

## Result expected from this task

A small working game and evidence about its behavior, ready for a physical timing check. The next decision is whether the timing is consistent enough for a casual reaction challenge. That decision precedes polishing a full release.
