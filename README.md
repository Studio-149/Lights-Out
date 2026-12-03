# Lights Out

![Lights Out, a race-start reaction game by Studio 149](design/lights-out.svg)

**Hold your nerve. Beat your best.**

An offline race-start reaction game for BUSY Bar, by **Studio 149**.

The opening menu defaults to **Quick Run**: press and release **Start** to begin. Turn the wheel to browse and click **OK** to select. Five red lights come on. Each red light plays a short original pip at the Bar’s current volume; lights-out itself is silent. Wait for all five to go dark, then hit **Start**. Pressing early is a jump start. Release Start after a result, then tap it once more for an instant rematch. The fastest valid time is saved on the Bar, including after reopening the app. A short **Back** cancels the attempt, returns from Ready to the menu, or exits the app from the menu.

![Five red lights on the BUSY Bar front display](docs/emulator/lights-out-v030-grid-front@4x.png)

## Five Runs

Quick Run is still the default. On the Bar, turn the wheel on the main menu to **Five Runs**, then select it. Score five clean starts and the middle time is your result. Jump starts and timeouts count as attempts and make that series ineligible for a record. A technical RETRY does not consume an attempt. Back abandons the current series. Five Runs keeps its own best.

## Playable prototype

The practice round runs on the official headless emulator with firmware **1.5.1**. The download is a test package, not a catalog release. Physical display and input latency are not validated; the provisional score is an approximate elapsed time from draw acknowledgement, rounded to the nearest 10 ms. All rounds and records stay offline. There is no leaderboard or account. For quiet play, open **Setup** from the app menu. Click **OK** to toggle sound and **Back** to return. Your choice is saved, and it does not change the Bar’s main volume. The previous native sound preference is kept as the default until you choose a value in Setup.

- [Validation and physical test checklist](docs/VALIDATION.md)
- [App brief](docs/APP-BRIEF.md) and [original first development task](docs/FIRST-TASK.md)
- [Current BUSY agent guidance](https://go.busy.app/agents)

## Build and run

Use Node 24 and run these from the repository root:

```sh
npm ci
npm test
npm run typecheck
npm run build
```

The build produces `dist/dev.studio149.lightsout.tgz`. Connect the intended Bar by USB, move the selector to **APPS**, and verify the device before installing:

```sh
curl -fsS --max-time 3 http://10.0.4.20/api/status/firmware
npm run app:install
npm run app:run
```

For a loopback emulator use the same commands with `-- --addr 127.0.0.1:<device-port>` after `app:install` and `app:run`. Do not pass an address to the build. No accounts, external service, or private Lab checkout are required. The [Studio 149 Lab](https://github.com/Studio-149/BUSY-Bar-Lab) is optional maintainer context.
