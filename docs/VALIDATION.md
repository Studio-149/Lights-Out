# Validation history and current checks

The current application is **Lights Out 0.13.0**. Its [readiness review](READINESS.md) records the fresh build, tests, package checks and official local preflight. The sections below preserve the original prototype and subsequent version evidence; they are not instructions to restart M0. Physical display/input latency remains uncalibrated.

## Original M0 observations


- macOS arm64; Node 24.23.0, npm 11.21.3; official scaffold 0.4.0, BUSY CLI 0.6.0, busy-lib 0.21.1, TypeScript 6.0.3, Vite 8.1.4.
- Six automated timing tests passed, including held and duplicate input, early press, ambiguous pending draw, Back in all five active phases, timeout, draw failure, stale completion and detectable clock jumps. Typecheck and package build passed.
- Official headless emulator release v0.1.0-beta.8, commit `dc97750700d5a8921d7b34a598b786bbd9381139`; stock emulated 1.5.1, API 27.16.0. The independent app manifest keeps an API 27.15.0 compatibility floor for the documented Back behavior. 1.4.1 compatibility is not verified for Five Red.
- Installed and launched the native package, observed five successive lamps then an all-black front frame, tried jump start, a timed reaction, timeout, and Back cancel/exit. The virtual session exited normally with a 67.2 KiB peak of the default 128 KiB. See [run log](emulator/run-log.json) and native [front](emulator/five-lamps-front.png) / [rear](emulator/five-lamps-back.png) captures. The rear uses firmware mirroring.
- One scripted emulator sample recorded 37 ms between draw request and acknowledgement, and 257 ms from acknowledgement to virtual input handler. That is not a hardware latency estimate.
- npm's production dependency audit reported no advisories. Its development audit reported CLI and Vite advisories with no fix offered on these pins; this project uses the package builder, not a Vite dev server.

## Current physical quality check

1. Install Lights Out on the intended stock Bar and record its firmware. Verify the play menu, a held arming press, a jump start, timeout and Back during the countdown. Confirm that the black stimulus is clean and the rear follows without a conflicting cue. Exercise Quick Run, Five Runs, a complete Versus match and a rematch.
2. Run about 20–30 attempts and, if possible, film the front LEDs and Start button in the same frame at 120/240 fps. Include a few presses near the boundary and ordinary background activity.
3. Compare visible lights-out/button frame intervals to the two raw software intervals in post-round logs. Note typical spread and unexpected outliers. Do not treat either camera or software timestamps as calibrated hardware timing, or subtract a guessed constant.
4. Confirm whether the approximate results feel fair enough for a casual game. Five Runs, Versus and saved solo bests are already implemented; preserve their behavior while checking timing. This is a product-quality check, separate from the catalog rule that accepts official emulator testing.

## Lights Out 0.2.0

- Renamed the playable app to Lights Out and changed its ID to `dev.studio149.lightsout`; the original Five Red prototype used `dev.studio149.fivered`.
- Eight timing and persistence tests, TypeScript checking, and the production package build passed. Only improved, valid results are saved; storage failure leaves an in-session best and does not interrupt play.
- In the official stock 1.5.1 emulator, verified a jump start, a fresh Start rematch, five lit lamps followed by a true black frame, and a valid best that survived quitting and relaunching the app. See the [run log](emulator/lights-out-v020-log.json) and the [reopened front](emulator/lights-out-reopened-front@4x.png). The 210 ms sample is software timing, not physical calibration.

## Lights Out 0.3.0

- Custom 8×8 color and 11×11 monochrome menu icons, a race-grid title and results treatment, and a short original first-light buzzer. Native icons and the 145 ms mono cue are reproducible with `python3 design/make-assets.py`.
- The cue uses the device's current volume, plays only on the first lamp and ends well before the final hold. Lights-out remains black and silent. The reaction state machine is unchanged.

- Official stock 1.5.1 emulator: the Apps response referenced the custom icon, an existing 0.2.0 best survived the update, audio playback was logged once at the first lamp in each of two rounds, and the final all-black frame remained intact. See [final run log](emulator/lights-out-v030-log.json). Physical audio loudness and timing are separate checks.

## Lights Out 0.4.0

- Replaced the first-light buzzer with one original 95 ms pip per acknowledged red lamp. Audio is optional and non-blocking. Cancelled or failed frames cannot queue a pip; there is no sixth cue at lights-out.
- Ten tests, typecheck and package build passed. Stock 1.5.1 emulator verified five audio plays spaced about one second apart, a true black reaction frame, no audio at blackout, a scored reaction, and preservation of the 0.3.0 best. See [final run log](emulator/lights-out-v040-log.json).

## Lights Out 0.6.0

- Moved game audio into native app Settings, with no control or indicator on the play screens. One boolean, enabled by default, read at app startup. Changing it does not change the device volume.
- Ten tests, typecheck and package build passed. On the official stock 1.5.1 emulator the setting muted and restored the five pips after reopening; wheel presses changed neither display nor preference; the black frame and personal best were preserved. See [final run log](emulator/lights-out-v060-log.json).
- This supersedes the briefly developed 0.5.0 wheel toggle, which was not installed on the physical Bar.

## Lights Out 0.7.0

- Quick Play remains default. Five Runs is an optional mode with a distinct saved median. Unit tests cover exact median, restarting, faults, retries, and record isolation.
- Twelve tests, typecheck and package build passed. Stock 1.5.1 emulator completed all five blackouts and scored a 270 ms median, retained Quick Play's 210 ms best and existing mute setting, and reopened with the saved median. See the [run log](emulator/lights-out-v070-log.json).

## Lights Out 0.8.0

- Main menu opens on Quick Run; Start immediately arms it. Turn the wheel to Five Runs or Setup and click OK. Setup changes only the game’s sound, remembers the choice, and uses the previous native preference until a choice is made.
- Fourteen tests, typecheck and package build passed. Stock 1.5.1 emulator verified the default direct start, physical-style wheel navigation, one scored challenge attempt with a true black frame, and sound that persisted across relaunch. Both existing records were unchanged. See [run log](emulator/lights-out-v080-log.json) and [opening screen](emulator/lights-out-v080-menu-front@4x.png).

## Lights Out 0.9.0

- Stock launcher **Setup** is again the only home for game sound. Stock launcher **Start** opens the two-entry play picker; no duplicate Setup. Quick Run still starts immediately with Start.
- Fourteen tests, typecheck and package build passed. Walked both routes with the stock 1.5.1 emulator buttons, saw Start-light sound under native Setup, verified only Quick Run and Five Runs under Start, and verified direct Start, existing mute, and both records. See [launcher](emulator/lights-out-v090-launcher-front@4x.png), [native Setup](emulator/lights-out-v090-setup-back@4x.png), and [play picker](emulator/lights-out-v090-quick-front@4x.png).

## Lights Out 0.10.0

- Local Versus under the existing Start menu, with five turns per player and a median winner. Native Setup remains the sole sound control. Versus does not read or write solo records.
- Seventeen tests, typecheck, and package build passed. Stock 1.5.1 emulator ran all ten turns: Player 1 fouled, Player 2 completed five starts and won, and the rematch showed Player 2 first. Both pre-existing records were unchanged. See [final run log](emulator/lights-out-v0100-log.json) and [winner](emulator/lights-out-v0100-winner-front@4x.png).

## Lights Out 0.11.0

- Versus fouls now use one 5000 ms attempt, with a 5S notice at handoff. A technical retry is still free. Solo score rules are unchanged.
- Eighteen tests, typecheck and package build passed. Stock 1.5.1 emulator reproduced fouls by both players through all ten turns and showed a numeric draw and rematch. The mixed-result unit case verified a meaningful winner when both foul once. Both solo records were unchanged. See [penalty](emulator/lights-out-v0110-penalty-front@4x.png) and [draw](emulator/lights-out-v0110-draw-front@4x.png).

## Lights Out 0.12.0

- Versus uses three starts per player (six total), the middle result, and the same foul and rematch rules. Solo Five Runs still uses five.
- Eighteen tests, typecheck, and package build passed. Stock 1.5.1 emulator displayed 1/3 and the final handoff, finished after six attempts, and started the rematch with the other player. Both solo records were unchanged.

## Lights Out 0.13.0

- Versus shows a full-screen player card before every first, subsequent, retry and rematch turn. A quick press on the previous result displays the card instead of arming the wrong player. Names can be set locally; generic names remain the default.
- Twenty tests, typecheck and package build passed. Official stock 1.5.1 emulator ran six alternating turns, verified named handoffs, the early-press gate, silent blackout, and both saved solo records. Native catalog screenshots are captured from this run. Physical reaction latency remains uncalibrated; app times are approximate.
