# Five Red

**Hold your nerve. Beat your best.**

An offline race-start reaction game for BUSY Bar, by **Studio 149**.

Five red lights illuminate. Wait for them to go out, then hit Start. Press early and it is a jump start.

## Status

The name and repository were confirmed on **3 December 2026**. The first milestone is a small timing prototype on stock BUSY Bar firmware. No installable app release or physical timing validation is available yet.

The intended first release has quick practice, a five-attempt challenge, and a locally saved personal best. Reaction times will be approximate; their scoring convention and display precision must be validated on a physical Bar.

## Development

- [App brief](docs/APP-BRIEF.md): game loop, controls, scope, timing evidence and acceptance criteria.
- [First development task](docs/FIRST-TASK.md): a ready-to-use prompt for the first playable prototype.
- [Agent instructions](AGENTS.md): repository-specific development rules.
- [Current BUSY guidance](https://go.busy.app/agents): the canonical starting point for each BUSY task.

The proposed manifest ID is `dev.studio149.fivered`. The app will build from this repository's own source, package manifest and committed lockfile. Build and install commands will be documented when the prototype exists.

## Project context

The [Studio149 BUSY Bar Lab](https://github.com/Studio-149/BUSY-Bar-Lab) holds shared planning and tooling for collaborators who have access. That private repository is optional context; Five Red's public build must be self-contained.
