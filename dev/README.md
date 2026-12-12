# Authoring tools for the flow skill

These tools run from the source checkout and stay outside the installed skill. Follow the [repository standards](../AGENTS.md) for checks, pull requests, and releases.

| File | Purpose |
| --- | --- |
| `release.mjs` | `node dev/release.mjs <version> [--with-browser] [--with-claude]` validates frontmatter, links, syntax and names, runs the tests, writes `deliverables/flow.tar.gz`, checks the archive round trip with the system `tar`, and records `dev/release-result.json` |
| `tests/vector.mjs` | Rehearses the README showcase in Chromium: the four stages of the Vector desk and the phone view. Add `--capture` to regenerate its PNGs (four stages, the phone view and the journey hero) from the verified states. Uses the same browser environment variables as the other browser tests. |
| `voice-note-journey.mjs` | Builds the [Voice Note App README hero](../docs/examples/voice-notes/README.md). Use `--svg` for browser-free sketches or `--headless` for the rehearsed final state. |
| `tests/browser.mjs` | Rehearses the bundled workbench in Chromium |
| `tests/flow-trace.mjs` | Checks the recorder, the script diff (including a deliberately broken page) and the tune panel in a real browser |
| `tests/stability.mjs` | Runs one scenario against the stable-list example (must be clean, including its empty and no-results path) and against `tests/fixtures/unstable-list.html` (must be caught: false empty state, rebuilt container, lost focus) |
| `tests/wizard.mjs` | Rehearses every path of the vendor-wizard example: inline errors, browser Back, reload restore, clamped deep links, the reserved-space PO field, Edit from Review, busy submit, 422, and a retry that reuses the idempotency key |
| `tests/skin.mjs` | Rehearses the skinned-console example: the skin sets only variables the component reads, every image loads and is listed in the guide, every path of its script, a blocked image falls back to a readable button, and the craft bar in every state at 375 and 1280 px, light and dark |
| `tests/preview.mjs` | Runs `scripts/preview.mjs`: one state at a size, scale and scheme; a what-if that changes the picture; a crop; a labeled strip of states; a clear failure; and the Chrome fallback |
| `tests/craft.mjs` | Runs `scripts/craft-audit.js` on the three form and list examples and the workbench (all scenes and acted states, plus tooltip behavior). Each must have no findings in its main states at 375 and 1280 px, in light and dark mode, and a deliberately plain page must be flagged |
| `craft-shots.mjs`, `craft-shots-contact.mjs`, `craft-shots-workbench.mjs`, `craft-run.mjs` | Authoring aids: audit an example page or the workbench and save screenshots of its states to a folder for review |
| `tests/claude-loader.mjs` | Checks that Claude Code discovers `/flow` and expands `${CLAUDE_SKILL_DIR}`, against a local mock endpoint. Requires `claude` on PATH |
| `evals/` | Prompts, competitor descriptions (`trigger-competitors.json`), raw router answers, blind answers and scoring from effectiveness and trigger evaluations |

Browser tests need an existing Playwright package (`SCENE_PLAYWRIGHT`, default `playwright`) and optionally a browser executable (`SCENE_BROWSER_PATH`). Set `SCENE_EVIDENCE_DIR` to a disposable folder to keep screenshots and results.
