# Discover the quickest valid prototype

Read this when choosing where to try an interaction, or when running the bundled workbench.

## Render from a settled spec

Wait until the person asks to render and each spec file involved passes [`lint --settled`](previews.md#render-from-a-settled-spec). Use the `.flow` as the source of truth. Edit behavior changes there first, then redo the visual. Use one scene or one labeled `preview.mjs --state` strip limited to the `RENDER` moments. Add other states on request. In the caption, identify the beats and states shown and those left out. A still image proves appearance only.

## Spend the first minute choosing what to learn

Write one falsifiable question. Example: “Can I notice an incoming item, finish the sentence I'm editing, inspect the arrival, and return to the same caret?” Ask whether the uncertainty is about comprehension, input, geometry, state, external integration or timing. Timebox alternatives by learning value. Stop exploring once the interaction resolves the question. Keep a rejected alternative and the observable reason for rejecting it when the choice matters.

| Question | Cheapest credible surface | Proof and promotion boundary |
| --- | --- | --- |
| Do people understand the action or a new spatial metaphor? | Storyboard or a tiny DOM scene with clickable regions | Ask someone to act without narration. Record where they pause. A screenshot alone cannot prove continuity. |
| Can an async interaction survive interruption? | Local fixture with controllable time and event order | Delay A, start B, deliver A last. Verify object, draft and focus. Integration later proves transport behavior. |
| Does the module fit the actual shell or design kit? | Existing isolated component preview on the host renderer | Mount actual kit, tokens, long labels, enclosing sidebar and target slot. Check at intermediate widths as well as endpoints. |
| Will a library earn its weight? | One representative route built with the candidate and a bounded alternative | Compare the same task, initial load, lazy chunk, interaction responsiveness, licensing, theming and maintenance. |
| Will a real provider honor a call? | Use its contract fake in the design loop | Record the integration proof owed. A successful local rehearsal is evidence about the UI. |

## Find a host before adding tooling

Inspect the manifest, scripts and nearby stories/dev routes. Prefer the first option that answers the question. Every option leaves the project as it was: add no dependencies or configuration, and keep temporary entries out of the repository or remove them when the question is answered (see [integration](integration.md)).

1. Reuse the existing isolation surface (Storybook story with args/play, a Vue story, a preview route under a dev-only entry). Inject fixture adapters at the component boundary. Follow the host's CSS and accessibility constraints.
2. If the dev server can serve a file from outside the repository (an alias, a second root or a proxy), mount a small dedicated entry from the scratchpad with only the dependencies that the scene needs. For Vue/Nuxt render the real component with props, emits and injected composables. For React use props, callbacks and an injected service/session owner. For server-rendered HTML use a fixture document with progressive JS.
3. If the host is undecided or a build would dominate the experiment, use the bundled vanilla workbench in the scratchpad or temporary directory. No package installation, accounts, API keys or services are needed. Its four scenes are worked examples of the contracts in this skill; study them, but give a new concept its own composition and never copy them into the host.
4. Use a graph, drag or edit library the host already has when its capabilities earn the measured cost. Ask before adding one. Prefer native controls and a few local functions for bounded behavior. Avoid a sitewide runtime until separate implementations demonstrate a shared need.

## Workbench operations

To see the example state contracts and tools as tests, run `node --test "${CLAUDE_SKILL_DIR}/tests/state.test.mjs" "${CLAUDE_SKILL_DIR}/tests/workbench.test.mjs" "${CLAUDE_SKILL_DIR}/tests/flow-script.test.mjs"`.

Paths are relative to this skill (`${CLAUDE_SKILL_DIR}` in Claude Code). `<scratch>` is the session scratchpad or the system temporary directory, never the user's repository. `serve` is long-running: start it in the background or through the client's preview tool.

| Operation | Result |
| --- | --- |
| `node scripts/workbench.mjs serve` | Serve the bundled examples on a free loopback port. Stop with Ctrl+C or by ending the background process. |
| `node scripts/workbench.mjs create <scratch>/sketch` | Copy editable workbench sources into a fresh directory. An existing destination is preserved. |
| `node scripts/workbench.mjs serve <scratch>/sketch --port 4180` | Serve that copy on a predictable port. Reload on a saved HTML, CSS or module change. |
| `node scripts/workbench.mjs export <scratch>/sketch <scratch>/preview.html` | Export the provided file arrangement to one offline HTML file. Choose a new filename. Re-export after changes. |
| `?scene=stack&moment=arrivals` | Reopen with the same selected record and two held arrivals. |
| `?scene=upload&moment=processing` | Hold processing after a completed byte transfer. |
| `?scene=flow&moment=pending` | Inspect a held mock lookup. Start another case before delivering the old result. |
| `?scene=audio&moment=notes` | Open the notes view with the same compact transport as the catalog. |

Using the preview: select a scene and a starting moment; the URL changes so the moment can be reopened with fresh data. The fixture controls hold, release, interrupt and reset. A source edit reloads the page and restores the working draft, focus and selection within the same tab. Live audio in the listening room resumes only through a user gesture.

The starter's state model lives in `state.mjs`, bindings in `app.mjs`, semantic structure in `index.html`, and visual decisions in `workbench.css`. New standalone concepts can replace the scene markup and extend the model with named transitions. Keep fixtures synthetic and ephemeral. The tiny server serves only the listed source files. If your experiment needs a larger dependency graph, use the host dev server. The offline export targets the starter's module structure.

Two injectable helpers work on any prototype page without editing it: `scripts/flow-trace.js` records what happens ([verification](verification.md)), and `scripts/tune-panel.js` adds sliders for `--tune-` custom properties so timing and distance constants can be judged by feel ([game vocabulary](game-vocabulary.md)). `assets/examples/save-contact/` is a small worked example of a page built from an interaction script. To show a prototype's states without asking anyone to open and refresh it, render one image with `scripts/preview.mjs` ([previews](previews.md)).

## Fixtures and iteration

For each interesting state, give it a stable scene/moment name and a deterministic seed. Include an edge that a default dataset would conceal: two identical labels with different IDs, long localized content, no matches, permission loss, or an item removed during inspection. Publish a reproduction address or steps. Keep test controls outside the product scene and label them as fixture controls. Use in-memory adapters for clocks, requests, event streams, media and providers as needed. Start with an upper/lower bound on elapsed time only when the data source supplies it.

Save-edit-replay should keep the subject, pending condition, narrow width and selected tool when practical. A deliberate reset should restore the same initial fixture. Only synthetic drafts may enter local preview restoration. Access the page directly without sign-in by mounting the isolated scene with a fake session. Keep the production authentication entry and permission checks intact.

## Measure the loop

Record the toolchain, environment and sample count. Measure time from command start to ready URL separately from first usable paint. Measure edit-to-visible once the server is warm and one representative interactive action. Measure response to user input separately from simulated provider latency. Use compressed route bytes and transferred external requests when comparing options. Report observations with units, not a universal speed promise. Integrate only after the prototype's question has an answer and the user requests product work.

Further reading: [Storybook stories and args](https://storybook.js.org/docs/writing-stories), [Claude Code skills](https://code.claude.com/docs/en/skills).
