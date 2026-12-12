# flow skill changelog (formerly scene-design)

## 2.11.1 (2026-12-12)

- `stability` scores a layout shift during a running size transition (a row growing in or collapsing out) as low. Chromium reports such a glide one frame at a time, and an eased frame can exceed 8 px. A jump outside a transition still scores medium, and an unexpected jump still scores high.

## 2.11.0 (2026-12-09)

- Install one shared Flow skill in Codex or Claude Code. Resolve resources from the installed skill, independently of the consumer project.
- Rehearse an interrupted draft in the four-pass Vector showcase.

## 2.10.0 (2026-12-07)

- Teach quadratic easing and velocity continuity. Require intentional exits, handoffs and entries for content replacements, followed by a timed review of readability, responsiveness and interruption.

## 2.9.0 (2026-12-06)

- Add `/flow spec` for text-only component specs with a comment header, one `.flow` file per interaction and a lint result per file.
- Render selected moments from a settled spec on request. Edit behavior in the `.flow` before updating the visual.
- Verify that a complete component header passes lint and preserves beat and path counts.
- Add `lint --settled` to check render readiness, plus `readback`, `revdiff` and Mermaid state diagrams for text review.

## 2.8.1 (2026-12-05)

- Make a rendered self-review part of the default craft pass. Inspect the first pass at actual size and stress one assumption that could affect the task.
- Judge surfaces and control details by their purpose and the host design. Confirm audit flags against the rendered result.

## 2.8.0 (2026-12-05)

- Give each intent a stopping point so coaching, previews, prototypes and audits match the requested depth.
- Triage craft flags by user impact, accessibility and host conventions.
- Compare revisions with the same fixture and actions. Verify write guarantees at the source and report evidence gaps.
- Extend Print desk with an ambiguous ink request, clarification and protection from superseded lookup results.
- Add evaluation cases for scope and a browser regression that distinguishes draft loss from a shared success screen.

## 2.7.1 (2026-12-05)

- SKILL.md: the description is now a single-quoted YAML value. Unquoted, its ": " made strict YAML parsers reject the frontmatter ("mapping values are not allowed in this context").
- `release.mjs` reads quoted values and blocks a release when a plain frontmatter value contains ": " or " #", or starts with a YAML indicator.

## 2.7.0 (2026-12-05)

Skinning with images, a structure model for parent and child elements, and image previews instead of refreshing.
- New example `assets/examples/skinned-console/`: the default CSS look, a "chrome steel with rusted buttons" skin made of 15 swappable SVGs (tile, stretch, 9-slice, sprite animation, icons), and a generated guide to every image slot. The skin sets only variables; any blocked image falls back to a readable control. Tested by `dev/tests/skin.mjs`.
- `scripts/preview.mjs`: one PNG of a page, a what-if (`--css`), a crop, or a labeled strip of states. Borrows Playwright or a headless Chrome/Edge and installs nothing. Tested by `dev/tests/preview.mjs` and `tests/preview.test.mjs`.
- New guides: `skinning.md` (brief to materials to slots, recipes, techniques, pitfalls), `structure.md` (scene, module, submodule, micro; five relations: above, below, alongside, between, on top; the structure map) and `previews.md` (when to make one image, and when not).
- SKILL.md: intents for structure, "show me / what if" and skinning; the description covers them. Coaching, craft and prototyping point to the new guides.
- New guide `screenshots.md`: reading a shared screenshot as a reference to borrow from, work in progress to review, a glitch or a flow; facts, structure, then craft; seen kept apart from inferred; what a still cannot show; no copied brand assets or repeated personal data. The description and coaching table route to it.
- `stable-list`: the filter crossfade swapped rows on a timer as long as its fade, so on a busy frame they moved while still visible. It now waits for the fade to finish. `transitions.md` states the rule. `dev/tests/stability.mjs` waits for the page to settle instead of fixed times, which exposed the race (3 of 6 runs) and now passes every time.
- Trial runs: a what-if produced exactly one checked image and left the project untouched; a skin brief mapped materials to slots with two questions; a structure question returned a map covering all five relations.

## 2.6.1 (2026-12-05)

Lessons from rerunning the multi-turn coaching evaluation: 14/14 with the skill against 11/14 without (12/12 against 8/12 per turn). See `dev/evals/effectiveness-result.md`.
- `coaching.md`: the shortcut rule is stated inline, because a link to `craft.md` was not followed and single-key approve came back. Parking an idea leads with "not yet", never "yes" followed by a deferral.
- `patterns.md` (fast triage): arrivals wait behind a count whenever the list is on screen, not only mid-read. Urgent items restyle the count and are served next; they never re-sort the visible list.

## 2.6.0 (2026-12-05)

A worked multi-step wizard for data collection, and a line-by-line review of every script so that each line earns its place.

**New example: `assets/examples/vendor-wizard/`**
- `vendor-wizard.flow`: 13 beats and 7 paths, lint-clean. `page.html` implements it:
  - each step validates in place and focuses the first problem
  - every step has a URL and a history entry, so browser Back and the page's Back agree, even after a reload
  - the draft is saved as you type and restored on reload; a deep link can't skip past the furthest step reached
  - the PO field opens in reserved space, so nothing moves
  - Review has Edit links that return to Review
  - submit is busy once, sends an idempotency key kept in the draft, explains a 422 with "Fix it", and offers a retry with the same key when the outcome is unknown
  - after success, Back cannot resubmit
- `dev/tests/wizard.mjs` rehearses every path (part of `release.mjs --with-browser`). `craft.mjs` audits four wizard states.
- `patterns.md` gains a "Collect data in steps" row. `example-scripts.md`'s multi-step script now focuses the first invalid field, matching `craft.md`, and points to the worked example.

**JavaScript review**
- Workbench player: a press on the seek bar that never moves no longer leaves it stuck in scrubbing. A dead restore branch in `popstate` is gone.
- `flow-trace.js`:
  - field messages are found through both `aria-describedby` and `aria-errormessage`
  - a malformed URL escape no longer throws
  - nothing is recorded after `stop()`
  - the unused `options` and `scan` members are removed
- `flow-script.mjs`: `diff` with an unknown path throws instead of silently diffing the first path. The redundant check and the `events` export are removed.
- `workbench.mjs`: export picks up `let`, `class`, `async function` and generators; live reload marks any `<html>` tag.
- `tune-panel.js`: the injection guard is set at once, so injecting twice can't add two panels.
- `craft-audit.js`: an always-true filter is removed.
- Examples:
  - every page now runs as a module, so nothing leaks onto `window`
  - save-contact: only a 422 is reported as a refused name
  - stable-list:
    - lingering timers are kept per task, so re-toggling doesn't fire twice
    - pending ids come from a counter
    - `leave()` finishes once
    - unused test hooks are removed
- Wizard fixes found by screenshot:
  - `[hidden]` now wins over author `display` rules, so an empty alert no longer shows and the footer no longer stays after success
  - the confirmation card fits its content

## 2.5.0 (2026-12-05)

Lessons from the multi-turn coaching evaluation, and a pass for consistency and organization.

**Coaching (`coaching.md`)**
- Every suggested idea must meet the bar you would ship to:
  - consequential shortcuts follow the craft shortcut rule
  - nothing celebrates before the server confirms
  - team metrics rather than per-person ones
  - risks the domain implies become "Must hold" requirements
- Brainstorms requested in bulk are grouped, capped at six to eight ideas, and two or three are flagged.
- When someone is stuck: a reframe and a cheap test, then one question that is theirs to answer.
- When someone asks for code early: say yes, name the assumption, write the behavior and its checks, ask for the host context, and let them confirm the assumption before writing the code.
- The Decided / Open / Next summary appears only when something changed, and always at the close.

**Consistency**
- One shortcut rule, kept in `craft.md` and linked from coaching and game vocabulary.
- One set of test widths: 360, 768 and 1280 px.
- One cap of three open questions, plus a stated length for coaching turns (about 250 words).
- One rule for asking against proceeding: proceed on assumptions marked `(assumed)`, and ask only before writing in the host repository or adding a dependency. The prototyping option of a temporary file inside the dev server now serves the file from the scratchpad instead.
- `patterns.md`: the media row now matches the player: one toggle and a seekable position, with no separate Stop.
- Motion timing in `interaction-narratives.md` cites the transition tokens.

**Organization**
- SKILL.md is down from 2353 to 2176 words:
  - once-only side effects and lifetimes moved to `interaction-contracts.md`
  - the delivery checklist after the Always checks moved to `verification.md`
  - the test command moved to `prototyping.md`
  - repeated footprint reminders and the long coaching rows were trimmed
- The Tools table lists the workbench and its four scenes. Explore routes to `composition.md`.
- `prototyping.md`, `example-scripts.md` and `interaction-contracts.md` open with a "read this when" line.

**Gaps filled**
- `patterns.md`: optimistic update with rollback, and concurrent edit conflicts.
- `craft.md` checklist: long strings and right-to-left text.
- `resources.md`: re-verify facts older than six months.

**Evaluations**
- Multi-turn coaching, six scripted turns, judged blind: 13/14 with the skill against 10/14 without (11/12 against 9/12 per turn). See `dev/evals/effectiveness-result.md` and `multiturn-script.md`.

## 2.4.0 (2026-12-05)

Coaching for the early stages, and a simpler player.

**Coaching (`references/coaching.md`, new)**
- Read the stage first: discover, frame, diverge, converge, prototype, or decide and build. For each stage, what helps and what doesn't.
- Draw out what the person knows: a ladder of questions (who and when, the job, the moment that hurts, stakes, constraints, what exists, what success looks like), asked one or two at a time, with a reflection back before any ideas.
- Organize the thinking: a one-screen brief that keeps what is known apart from what is assumed.
- Prefer improving what exists over inventing something new.
- A table of capabilities, each with when to use it and when not to, including "no interaction design needed".
- Brainstorming moves: invert, remove a step, make it reversible, move the feedback, borrow a pattern, change the scale, hold the awkward moment, and one wildcard. Offer two or three at a time.
- Helping without taking over: signals that someone is stuck and what helps, and guardrails against drifting, shutting down ideas, over-delivering and distracting. The decision stays with the person.
- `SKILL.md` has a new `coach` intent, a step 0 "read the stage", a reference entry and a description trigger (now 1005 characters).

**Workbench**
- The player is one Play/Pause toggle with a seekable position slider. The separate Stop button is gone: stopping only meant pausing and rewinding, which the slider does more directly. The slider responds to the arrow keys and Home, announces its position (for example "0:03 of 0:12"), fills to the current position, and shows its thumb larger on hover or focus.

**Guidance**
- `craft.md`: counts exclude an item whose undo is pending, the undo row follows the current filter, and adding an item never clears a search silently.

**Evaluations**
- Trigger evaluation: 36/36, with three new coaching prompts (two should trigger the skill, one should not). The competing skill descriptions are now saved in `trigger-competitors.json`, so the run can be repeated.
- Polish A/B rerun: 13/14 with the skill against 9/14 without.
- New coaching A/B: 14/14 with the skill against 12/14 without.

## 2.3.0 (2026-12-05)

The bundled workbench now meets the craft bar.

**Workbench (`assets/workbench/`, `deliverables/flow-workbench.html`)**
- Controls:
  - Play, pause, stop, reorder, theme, help and reset use inline SVG icons from one family. There are no text glyphs.
  - Every icon button has a real tooltip instead of a `title`. It appears after 500 ms of hover, at once on keyboard focus, and at once when moving to a neighbor. It stays while the pointer is over it, and Esc, blur or a press closes it (WCAG 1.4.13).
  - The Starting state select is filled in the HTML, so it is never empty, even before the script runs. The Rehearsal and Observe panels also carry their default content.
  - A help popover lists what each control does and the keyboard keys. The workbench has no single-key shortcuts.
- Layout: one control-height token (40 px, or 44 px on coarse pointers). The transport, the view tabs and the track list share their edges exactly. The Rehearsal buttons line up in a grid at narrow widths. Upload and Cancel are the same height.
- Feedback at the action:
  - Upload has a hint line for each phase: neutral, busy, failed with what Retry keeps, and added.
  - Each scene has its own reserved note line.
  - The trace shows a status pill: Resolved, Waiting, Failed or Unknown.
  - The empty queue teaches the next step.
  - The page-bottom result line is now a visually hidden status region for screen readers.
- Finish: refreshed light and dark tokens, raised surfaces, a custom select arrow, styled progress bars, numbered rehearsal steps and rule numbers, and hover states that reveal Edit on rules. Theme changes switch colors in a single frame instead of easing through unreadable mid-tones.
- The audit reports no findings in all 10 starting states at 375 and 1280 px, in light and dark mode, or in the reorder-tools, rule-error, transfer, added and help-open states.

**Tests and tools**
- `dev/tests/craft.mjs` now covers the workbench: every starting state, five states reached by acting, and the behavior of its tooltips.
- New authoring aid: `dev/craft-shots-workbench.mjs`, which audits and screenshots every scene and state.

**Guidance**
- `craft.md`:
  - A new item is inserted where the person is already looking.
  - A fixed-height page is sized to its content when everything fits on one page.
  - Single-key shortcuts can always be turned off and never fire inside fields.
  - Search is case-insensitive on both sides.

**Evaluations**
- Blind A/B on a "make this page polished" prompt: 13/14 with the skill against 12/14 without. The page made with the skill was clean in the audit; the other had 4–7 low findings.
- Three craft-related trigger prompts were added (two should trigger the skill, one should not). The trigger evaluation was not rerun.

## 2.2.0 (2026-12-05)

The craft bar: every page the skill builds, reviews or ships meets a finished standard.

**New capabilities**
- `references/craft.md` covers:
  - layout and alignment: one grid, one control height, edges that line up exactly or clearly not at all
  - control standards
  - feedback at the action, never at the bottom of the page
  - inline validation instead of browser bubbles
  - tooltips (WCAG 1.4.13) and help, with shortcuts that can be turned off (WCAG 2.1.4)
  - choosing between paging, load more, search and filters
  - visual tokens
  - a pre-delivery checklist
- `scripts/craft-audit.js` is an injected, read-only audit. It flags:
  - controls in a row that differ in height
  - fields that differ in height
  - near-miss edges (1–12 px)
  - browser validation
  - icon buttons without a name or tooltip, or with a title-only tooltip
  - small or oversized targets
  - placeholder-only labels
  - feedback far from any control
  - long lists without paging
  - cut-off text
- The examples were rebuilt to the bar:
  - **stable-list:** a joined composer with inline validation and a counter, an All/Open/Done segmented filter with counts, search with highlighted matches, fixed-height pages, undo in place with a countdown, done tasks that linger before leaving the Open view, delayed sync status, tooltips with shortcuts, a help popover with a shortcuts switch, arrow and Delete keys, light and dark modes, and skeleton, empty, no-match, caught-up and failed states.
  - **save-contact:** labelled fields with hints and inline errors, a fixed-width Save button with a spinner, the form locking while it saves, and a crossfade to the contact list with the new row focused and tagged.
- Recorder and diff:
  - Clicks are attributed to the control rather than an inner span.
  - Field messages are recorded through `aria-describedby` and `aria-errormessage`.
  - Scripts can use `message "…"`.
  - Names match by id when a label changes.
  - Commas inside quotes and parentheses no longer split a line.
  - Shortened text matches on its prefix.
- Stability:
  - A page or filter swap is no longer reported as a rebuilt container.
  - One announcement per action no longer counts as a burst.
- `transitions.md`: focusing into a fading view needs visibility switched on immediately when the view enters.
- `page-review.md` lists unfinished craft as a friction signal, and `verification.md` adds a finish check.

**Changes**
- SKILL.md: step 4 is now Always (meet the craft bar), with a craft row in routing, the audit in Tools, and an Always craft check in Review.
- Release runs `dev/tests/craft.mjs` with `--with-browser`.

## 2.1.0 (2026-12-05)

Calm transitions and empty states.

**New capabilities**
- `flow-script.mjs stability <trace.json>`: finds rebuilt containers, flicker and remounts, flashes and blinks, text flicker, false empty states (including one in the first HTML), unexpected jumps with the elements that moved, lost focus and announcement bursts. Changes the person caused are treated as intended. Exits 2 on a high-severity issue.
- `references/transitions.md`: rules for changes without jumps or flicker, a defect-to-fix table, motion tokens, CSS and script recipes (collapse exit, `@starting-style` entry, reserved regions, FLIP, View Transitions), framework notes and how to prove it.
- `references/empty-states.md`: the kinds of empty (not loaded, first use, cleared, no results, no permission, failed, offline, not applicable), rules, accessibility and a review checklist.
- `assets/examples/stable-list/`: a script and page that load, add, delete, refresh, filter and empty without jumps, flicker or remounts.
- Example scripts: first item into an empty list, last item removed, filter to zero results.
- Evaluations: trigger 30/30 with six new prompts; a blind A/B on a flickering React list (12 vs 9), with its learnings applied.
- Recorder: layout-shift sources (which element moved and by how much), shifts after input, field edits (never values), hashed redaction.

**Changes**
- SKILL.md: states named in step 3, an Always stability check in review, new routing rows and example commands; description covers empty states and jumpy or flickering UI.

## 2.0.0 (2026-12-05)

Renamed from `scene-design` to `flow` for a short `/flow` command. Scope is web interfaces, Claude Code only.

**New capabilities**
- Interaction scripts: notation for narrated flows (Unicode or ASCII `->`, `~>`, `@`), consuming and producing them, Given/When/Then and analytics-event outputs.
- `scripts/flow-script.mjs`: `lint`, `checklist`, `skeleton`, `events` and `diff` (script against a recorded trace, with candidate verdicts and order checking).
- `scripts/flow-trace.js`: read-only recorder injected from outside the product. Captures inputs, focus (including open shadow roots), state and `data-state` attributes, control label text, rows, announcements, motion, requests, slow interactions and layout shifts. Redaction option; URL query values hidden by default.
- `scripts/tune-panel.js`: injected sliders for `--tune-` feel constants in prototypes.
- `assets/examples/save-contact/`: a worked script and the page that implements it.
- Page review mode, example scripts for twelve dynamic UI flows, principles and pitfalls (heuristics as checks, thresholds, WCAG 2.2 interaction criteria, Flash-era and phone lessons, dead-end audit), game vocabulary, resources (lookup rules, MCP tools, modern platform features), integration with no-footprint rules.

**Changes**
- Diagnostics merged into `references/verification.md`; SKILL.md routing grouped into Flows, Decide, Build and Prove; answers kept short by default.
- Authoring-only tests, release tooling, evaluations and 1.0 history moved to `dev/`; Codex metadata removed.
- `dev/release.mjs` replaces the Python packaging script.

## 1.0 (scene-design)

Original skill: workbench with four scenes, six references.
