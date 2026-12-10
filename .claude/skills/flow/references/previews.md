# Image previews

A picture of the result often answers a design question faster than a page to open and refresh. Use `scripts/preview.mjs` to turn a working page or an SVG sketch into one PNG.

## Choose the quickest source

| Starting point | Render |
| --- | --- |
| A working page | Capture it with Playwright. Use an existing query or fixture to open at the named moment. Add a `ready` step if the visible state arrives asynchronously. |
| Several moments of one working page | Pass repeated `--state` flags in one command. Playwright reuses one Chromium process and opens a clean context for each state, then assembles one labeled strip. |
| A layout proposal with no working page | Draw the moment directly as an SVG in scratch. If Sharp is already available, use `--engine sharp` to turn the sketch into a PNG for chat. Caption it as a proposal. |

Start at 1× and crop when the decision concerns one control or panel. Use the actual viewport when spacing, overlap or responsiveness is the question. SVG can express the intended layout before implementation. Use a browser capture to check the actual page's fonts, assets and layout.

## When to make one

Make one image without being asked when:
- you built or changed something visible that the person has not seen yet
- the question is a "what if" about layout or look ("what if the top bar was on the side?")
- the phases of a flow are the point: idle, busy, done and failed in **one** strip
- a review finding is visual: show the defect, cropped to it

Don't make one for:
- discovery and coaching talk, or anything a sentence answers
- behavior that only shows in motion or over time (use a prototype or a trace, [verification](verification.md))
- a picture you already showed that has not changed

Always make one when asked ("show me", "what would it look like"), even for a rough sketch. For a component spec, follow the explicit render handoff below.

**One image per answer.** A strip of states counts as one. Add a second only when comparing is the question ("before and after", "A or B") or the person asks. Don't render variants nobody asked for.

## Render from a settled spec

Wait until the person asks to render, even when a component spec is ready. Run `node "<skill>/scripts/flow-script.mjs" lint <file.flow> --settled` on each spec file involved. If it fails, report the decisions or corrections needed and keep the review in text. Use the `.flow` as the source of truth. Edit behavior changes there first, then redo the visual. Use one scene or one labeled `preview.mjs --state` strip limited to the `RENDER` moments. Add other states on request. In the caption, identify the beats and states shown and those left out. A still image proves appearance only.

## Commands

Use the installed skill directory for <skill>. Write images to the scratchpad or the temporary folder, never into the project.

```sh
# One state, phone width, dark
node "<skill>/scripts/preview.mjs" page.html --width 375 --scheme dark --out "<scratch>/home.png"

# A what-if: "the top bar on the side". The parent becomes a grid, the bar takes column 1 across the rows, the rest column 2
node "<skill>/scripts/preview.mjs" page.html --out "<scratch>/side-bar.png" --css ".page { display: grid;
  grid-template-columns: 200px minmax(0, 1fr); column-gap: 32px; align-items: start } .page > :not(.top) { grid-column: 2 }
  .page > .top { grid-column: 1; grid-row: 1 / span 9; position: sticky; top: 24px; flex-direction: column; align-items: start }"

# The phases of a flow, cropped to the component, in one strip
node "<skill>/scripts/preview.mjs" page.html --crop "#checkout" --out "<scratch>/phases.png" \
  --state "Ready" --state "Busy | click #pay | wait 200" --state "Declined | query ?fail | click #pay | wait 800"
```

Steps inside `--state "Label | step | step"`: `query ?a=b`, `click <selector>`, `hover <selector>`, `fill <selector> = <text>`, `press <key>`, `ready <selector>`, `wait <ms>`, `css <rules>`, `eval <javascript>`. Other options include `--width`, `--height`, `--scale 2` for detail, and `--live` to keep animations running (they are frozen by default for a stable picture).

### Capture when the moment is ready

Playwright starts the steps after the DOM is loaded. Before capture, it waits for fonts and eager HTML images. For data-driven scenes, place `ready <selector>` after the step that triggers the change and use a selector specific to the expected state. The selector and asset waits each time out after 10 seconds. Use a timed `wait` when time itself is part of the moment, such as an upload held halfway through an animation.

```sh
node "<skill>/scripts/preview.mjs" page.html --out "<scratch>/shortcuts.png" \
  --state "Shortcuts open | click #shortcutToggle | ready #shortcuts"
```

For a page that relies on network quiet during initial navigation, add `--network-idle` to restore that wait before running the state steps. For assets loaded after an action, use a visible indicator for completion or an `eval` step that awaits the app's readiness signal.

### Rasterize an SVG sketch

Give the SVG explicit dimensions or a `viewBox` and keep the assets self-contained. The output uses the sketch's own dimensions. This path accepts a local SVG and `--out`. Sharp uses lossless PNG compression level 6, which reduced file size without changing pixels in the lab.

```sh
node "<skill>/scripts/preview.mjs" "<scratch>/shortcuts.svg" --engine sharp --out "<scratch>/shortcuts.png"
```

**Write a what-if against the page's real containers.** Read the markup first: `.page` and `.top` above are one page's names, not a recipe. Change only what the question asks, and mention what the quick version leaves rough (a label that wraps, a control that would need a narrower form) in the caption. **What-ifs that CSS can't express** (new markup, new content): copy the page to the scratchpad, edit the copy, and preview the copy. Running dev servers work too: pass the URL.

## Show it well

1. **Look at it yourself first.** Open the PNG and check that it shows what you are about to claim: the right state, nothing clipped, no error overlay, text readable. If not, fix and render again before showing anything.
2. **Hand it over.** Attach it with the client's file-sharing tool when there is one. Otherwise give the full path.
3. **One line of caption:** what it shows and what to look at ("Top bar moved to the side; the search keeps its width, the table gains 180 px").
4. **Say what is simulated.** A failure forced with `?fail` is a staged state, not an observed one.

A still image is evidence of appearance only. It never proves timing, focus, announcements or what happens on interruption.

## Engines

The script borrows tools already available in the environment:
- **Playwright** (every feature): from `FLOW_PLAYWRIGHT` (a package path), or the current project's own `playwright`, `playwright-core` or `@playwright/test`.
- **Chrome or Edge, headless** (fallback): `query` and `css` states only, no `--crop`. Found automatically, or set `FLOW_BROWSER`.
- **Sharp** (SVG sketch to PNG): select `--engine sharp` and use the current project's `sharp` or set `FLOW_SHARP` to the path of an existing Sharp package.

If a browser engine is unavailable, use the client's browser screenshot tool if it has one. If Sharp is unavailable, use an existing browser to capture the SVG or share the SVG when the client supports it.
