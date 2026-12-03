# Author checklist

- [ ] I've read the [terms for authors](https://github.com/busy-app/busy-apps-catalog/blob/main/TERMS.md) and my app follows them
- [ ] I'm the author of the app or have write access to its repository
- [ ] The app builds with `busy-cli build`, and its lock file is committed
- [ ] The manifest follows the Catalog manifest format
- [ ] I've tested the app on a BUSY Bar running the latest release firmware or using the official [BUSY Bar Emulator](https://github.com/busy-app/busybar-emulator)
- [ ] All screenshots were captured from a BUSY Bar or the official [BUSY Bar Emulator](https://github.com/busy-app/busybar-emulator)
- [ ] (optional) My app takes part in the BUSY JS Apps Contest, and I accept the [contest rules](https://go.busy.app/terms-of-js-apps-contest)

# Device testing

The pinned source was built and run in the official BUSY Bar Emulator 0.1.0-beta.8 with stock release firmware 1.5.1 (API 27.16.0). Native PNGs are direct captures from both emulated screens. Tests covered both solo modes, a full three-starts-each Versus match, named handoffs, the silent blackout, and local record preservation. Timing is approximate; there is no hardware calibration claim.

The local BUSY preflight passed 54 checks with no failures or warnings. The actual catalog PR checks and review have not yet run.

# AI usage

- Fully AI-generated: AI wrote the application code, tests, documentation, and original artwork and sounds. Berkay directed the design and provided physical playtesting feedback. The app implements a race-start reaction game with offline solo records and same-device two-player Versus.
