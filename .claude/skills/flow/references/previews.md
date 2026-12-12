# Image previews

A picture of the result often answers a design question faster than a page to open and refresh. `scripts/preview.mjs` renders one PNG of a page: a single state, a what-if, or several states in one labeled strip. Read this before showing someone how something looks.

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

### Choose a renderer for a chat preview

- **SVG chat card.** Draw the named state directly as a self-contained SVG in scratch. Use it for placement, layout, or a quick what-if. Label it as a proposal. If chat accepts PNG only, rasterize the SVG with an available converter.
- **Headless capture.** Open the working page at the named state, rehearse the actions that matter, then use `--engine playwright` to capture it. This preserves the page's actual layout and styles.

If the person names a renderer, use it for that turn. If they ask to save a project preference, record it in the project's existing shared agent instructions. A useful preference for conversational voice prototyping is “Use one compact SVG card per requested moment while exploring. When I say lock, lint the settled spec, rehearse the implementation, and render the approved moment headless.” Treat lock as explicit approval from the person. Leave the choice open until then.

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

Steps inside `--state "Label | step | step"`: `query ?a=b`, `click <selector>`, `hover <selector>`, `fill <selector> = <text>`, `press <key>`, `wait <ms>`, `css <rules>`, `eval <javascript>`. Each state starts from a fresh page. Other options: `--width`, `--height`, `--scale 2` for detail, `--live` to keep animations running (they are frozen by default for a stable picture).

**Write a what-if against the page's real containers.** Read the markup first: `.page` and `.top` above are one page's names, not a recipe. Change only what the question asks, and mention what the quick version leaves rough (a label that wraps, a control that would need a narrower form) in the caption. **What-ifs that CSS can't express** (new markup, new content): copy the page to the scratchpad, edit the copy, and preview the copy. Running dev servers work too: pass the URL.

## Show it well

1. **Look at it yourself first.** Open the PNG and check that it shows what you are about to claim: the right state, nothing clipped, no error overlay, text readable. If not, fix and render again before showing anything.
2. **Hand it over.** Attach it with the client's file-sharing tool when there is one. Otherwise give the full path.
3. **One line of caption:** what it shows and what to look at ("Top bar moved to the side; the search keeps its width, the table gains 180 px").
4. **Say what is simulated.** A failure forced with `?fail` is a staged state, not an observed one.

A still image is evidence of appearance only. It never proves timing, focus, announcements or what happens on interruption.

## Engines

The script borrows a browser and installs nothing:
- **Playwright** (every feature): from `FLOW_PLAYWRIGHT` (a package path), or the current project's own `playwright`, `playwright-core` or `@playwright/test`.
- **Chrome or Edge, headless** (fallback): `query` and `css` states only, no `--crop`. Found automatically, or set `FLOW_BROWSER`.

If neither is available, say so. If the client has its own browser tool that can take screenshots, use that instead.
