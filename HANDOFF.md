# Flow handoff (2026-12-12)

Paste the prompt at the bottom into a new Claude Code or Codex session in a clone of `ralleh-ai/flow`.

## Where things stand

- **Latest release: [v2.11.1](https://github.com/ralleh-ai/flow/releases/tag/v2.11.1)** on `8cb080b`, marked Latest. Its `flow.tar.gz` has SHA-256 `704de8f8f93994f9a9f9ea8d9261960d2a4f408b805d6dc483fb0bc3483dca4a`, and `releases/latest/download/flow.tar.gz` serves it.
- **Every release has a page:** v2.8.1, v2.9.0, v2.10.0, v2.11.0 and v2.11.1, each with its tag and `flow.tar.gz`.
- **Clean repo:** `main` is the only branch, with no open pull requests, no open issues and no extra worktrees. All work is merged (PRs #1–#11). `CHANGELOG.md` has no Unreleased section.
- **Release check:** `node dev/release.mjs 2.11.1 --with-browser --with-claude` passed every check: unit tests, all 7 browser suites, the Claude Code loader and the archive round trip.

## What 2.11.x changed

- **2.11.0:** one shared skill installs in Codex or Claude Code. Resources resolve from the installed skill, not the consumer project. The four-pass Vector showcase heads the README.
- **2.11.1 (#10):** `stability()` in `scripts/flow-script.mjs` scores a layout shift during a running size transition as low (grid-template, width/height, margin, padding, flex, gap; from `transitionstart` to `transitionend`/`transitioncancel`).
  - **Why:** Chromium reports an animated insert or collapse one frame at a time, and with ease-out the first frames can move more than 8 px. The stable-list example was flagged as "jump after input" on every run, on Chrome for Testing 159 and 160.
  - **Unchanged:** a jump outside a transition still scores medium, and an unexpected jump still scores high. A fade alone does not excuse a jump.

## Where the skill is installed

| Copy | Version | How it updates |
| --- | --- | --- |
| `ralleh-ai/flow` `.claude/skills/flow/` | source | Edit here, then release |
| `ralleh-ai/ralleh` `.claude/skills/flow/` on `main` | v2.11.1 (merged in ralleh#411) | Vendored copy; follow the update commands in its `flow/README.md`, then bump the version named there |
| BORG user skill `C:\Users\rwald\.claude\skills\flow` | v2.11.1 | Replaced by hand from the release archive |

- **Shadowing:** a personal skill named `flow` overrides a repository's copy. The ralleh README recommends deleting personal copies. BORG keeps one by choice, so replace it at every release, or it will hide the newer repo copy.
- **Committing the vendored copy:** in `ralleh-ai/ralleh`, `.claude` is gitignored apart from the tracked flow files, so `git add .claude/skills/flow` is refused. Use `git add -u`, or let the README's `git read-tree` stage the files.

## How to release

1. Add the entry to `CHANGELOG.md` under `## X.Y.Z (YYYY-MM-DD)`.
2. Run `node dev/release.mjs X.Y.Z --with-browser --with-claude`. It must pass, and it writes `deliverables/flow.tar.gz` (gitignored).
3. Commit to `main`, then run `gh release create vX.Y.Z --target <main sha> --title "Flow X.Y.Z" --notes-file <notes> --latest deliverables/flow.tar.gz`. Release notes follow the earlier ones: a `## Highlights` list, then a line saying where to extract `flow/`.
4. Check that the `releases/latest/download/flow.tar.gz` checksum matches the release result.
5. Update the vendored copy in `ralleh-ai/ralleh` and any personal installs.
6. Leave the repo clean: no leftover branches, worktrees, pull requests or build outputs.

### Test setup

- **No `package.json`:** install Playwright outside the repo (`npm install --prefix <scratch> playwright`), then set `SCENE_PLAYWRIGHT` to the absolute path of its `node_modules/playwright` and run `npx playwright install chromium`. Don't commit a lockfile.
- **`--with-claude`:** needs `claude` on PATH. On BORG, the desktop app's bundled CLI is not on PATH by default.
- **Git identity on BORG:** global, `Richard Waldvogel <rick@ralleh.com>`.

## Open items

- **None in `ralleh-ai/flow`.**
- **`ralleh-ai/ralleh`:** feature branches cut before ralleh#411 (for example `claude/project-thread-vaykki`) still carry v2.10.0 until they merge `main`.

## Prompt

```
You are picking up work on the Flow skill (ralleh-ai/flow). Read HANDOFF.md at the
repo root, then CHANGELOG.md and dev/README.md. Confirm the state it describes:
main is the only branch, no open PRs, latest release v2.11.1 with the checksum
listed. Report any difference before changing anything. Then ask me what to work
on next. Release only through dev/release.mjs with --with-browser, and leave the
repo clean when you finish: no leftover branches, worktrees, PRs or build outputs.
```
