---
name: flow
description: 'Design, describe, prototype and verify stateful interactive web UI for async work, interruptions and direct manipulation: forms, wizards, uploads, live queues, inline editing, drag-and-drop, media players, chat, racing search results, rule editors. Use for "spec a component", "text only", "before we render", or when a user narrates a flow ("click, spinner, form locks, list"), asks how a component should behave, wants a page reviewed for interaction ideas, wants loading, empty, error, undo or focus states designed or tested, reports UI that jumps, flickers or rebuilds, wants a polished finish, wants a component skinned with swappable images ("chrome steel, rusted buttons"), wants a screen''s parent and child parts organized, asks to see a layout or a what-if as a quick image preview, shares a UI screenshot to borrow from or critique, or uses game-feel terms. Also coaches: drawing out needs, brainstorming, choosing a direction. Web interfaces only, any stack. Not for static decoration.'
argument-hint: "[coach|describe|spec|review-page|explore|structure|prototype|preview|skin|refine|audit|integrate] <brief, flow or page>"
---

# flow: interaction design for web UI

Design a place to do the work, then prove that it behaves as described. Start by finishing this sentence: "While working on ___, the person can ___ and see ___ change. If interrupted, they resume at ___."

**Terms.** A *stage* is the bounded area where the work happens, such as a panel, card or page region. A *scene* is the arrangement of that stage for one activity. A *session* is ongoing work that can outlive a scene, such as playback or an upload. A *moment* is a named, reproducible starting state with fixture data. An *interaction script* is the structured form of a flow; see [interaction scripts](references/interaction-narratives.md). A *rehearsal* is a scripted run through a sequence, including an interruption. With users, prefer plain terms (component, state, flow, test) and use these words only when they add precision.

## Leave the project clean

The skill must never disturb the host. Add no dependencies, configuration, launch files, ignore entries or folders. Do not copy the bundled workbench into the project; its four scenes are worked examples to learn from, not a component library. Put prototypes, exports and evidence in the session scratchpad or the system temporary directory. Edit product files only when the user asks for product work, and then follow [integration](references/integration.md).

## Select the deliverable

Use the explicit mode when supplied. Otherwise choose the smallest deliverable that answers the current request. A screenshot supports visual observations. Reproducing behavior needs a running surface or recorded evidence. When scope shifts, carry forward the decisions and apply the new stopping point.

| Intent | Deliver and stop when |
| --- | --- |
| Coach or brainstorm | Follow [coaching](references/coaching.md). Reflect the job and surface the next design decision or one to two questions that would change it. |
| Describe what happens | Give an [interaction script](references/interaction-narratives.md). Mark assumptions and added branches and name a falsifying check for each important path. |
| Describe a component in text only (`spec`) | Deliver a [component spec](references/component-spec.md): the comment header and one or more `.flow` interaction scripts. Run `lint` separately on each file and report a lint line for each. Stop there. Render nothing, build nothing, start no server. |
| Review a page for ideas | Follow [page review](references/page-review.md). Give observations, three to seven ranked ideas, and the cheapest test for the leading idea. |
| Explore compositions | Follow [composition](references/composition.md). Give a signature sequence, two materially different options if the choice is open, and a recommendation with one cheap test. |
| Structure a screen | Follow [structure](references/structure.md). Map the relevant parts, owners, sizing and layers and name the relationship that needs attention. |
| Show a state or what-if | Deliver one checked image and a caption naming what changed. Follow [previews](references/previews.md) to capture the working moment or turn an SVG layout sketch into a PNG. Label sketches as proposals. |
| Skin a component | Follow [skinning](references/skinning.md). Deliver the slot map, assets, fallback and one comparison preview. |
| Critique a screenshot | Follow [screenshots](references/screenshots.md). Give visible findings and name any interaction that needs reproduction. |
| Prototype or refine | Give a working interaction that opens at the awkward moment, a reset, and a URL or command. Replay the main path and one relevant recovery, or the refined moment and a neighboring transition. |
| Audit, debug or compare revisions | Follow [verification](references/verification.md). Report intent, observed behavior, the first meaningful divergence, user impact and evidence gaps. Hold the starting state and actions constant when comparing revisions. |
| Integrate an accepted design | Follow [integration](references/integration.md). Implement in the host's conventions, check each agreed path in its runner and record differences from the prototype. |

Lead with the requested result. Aim for about 400 words by default and about 250 in coaching. Ask at most three open questions that could change the result. Mark reversible assumptions as (assumed). An explicit implementation request authorizes relevant product edits. Confirm scope when proposed edits or dependencies go beyond that request.

## Design and verify to the requested depth

1. Name the user's job, the object they must keep track of, and the decision in front of them. Inspect the relevant host patterns and constraints.
2. For behavior design, specify the trigger, guard, visible result, focus and resting state. Add the branches that matter, such as repeated inputs, interruption, recovery, stale results and unknown write outcomes. Follow [interaction contracts](references/interaction-contracts.md) for ownership and side effects.
3. For visible work, use [the craft bar](references/craft.md) and established host patterns. Preserve the user's anchor across updates and layouts. Choose and rehearse the exit, handoff and entry for content replacements. Use [motion timing](references/transitions.md#choose-the-easing) to justify each curve and give movement a reduced-motion equivalent. Confirm each audit flag in context before assigning priority.
4. For rendered work, review your first pass at actual size. Check the requested moment and one relevant stress state or recovery. Follow the [craft finish check](references/craft.md#before-calling-it-done). Record a trace when timing, focus or continuity is in question. A broad release check exercises relevant widths, states, themes and inputs. A targeted check uses the host's actual failure width or container.
5. State what the evidence establishes. A proposal supports discussion, a preview shows a state, and a trace shows recorded events. Confirm guarantees at their source of truth. For an audit, name the path, environment and material gaps.

## Use the references

Read only what the request needs.

| Group | Need | Read |
| --- | --- | --- |
| Flows | Turn prose into a flow, explain behavior, derive tests, notation and tooling | [interaction scripts](references/interaction-narratives.md) |
| | Settle a component's behavior in text before rendering | [component spec](references/component-spec.md) |
| | Starting scripts: toggle, typeahead, autosave, dialog, undo, wizard, inline edit, swipe, live feed, long job, first item, last item, zero results | [example scripts](references/example-scripts.md) |
| | Proven surfaces and the rehearsal that exposes each one's defects | [pattern index](references/patterns.md) |
| Decide | Coach early thinking, brainstorm, choose when (and when not) to use each capability | [coaching](references/coaching.md) |
| | Review an existing page for interaction opportunities | [page review](references/page-review.md) |
| | Read a shared screenshot: borrow from a reference, review work in progress, place a glitch | [screenshots](references/screenshots.md) |
| | Invent alternatives or storyboard a sequence | [composition](references/composition.md) |
| | Scene, modules, submodules, micro: ownership, sizing, gaps and layers | [structure](references/structure.md) |
| | Principles, thresholds, WCAG criteria, dead-end audit, Flash-era and phone pitfalls | [principles and pitfalls](references/principles-and-pitfalls.md) |
| | Game-engine and game-feel terms as interface techniques | [game vocabulary](references/game-vocabulary.md) |
| | Routing, approval or rule editors | [branching editors](references/branching-editors.md) |
| Build | Finish: alignment, control sizes, validation, tooltips, help, feedback placement, collections, visual tokens; the craft audit | [the craft bar](references/craft.md) |
| | Images as the look: materials, slots, 9-slice, sprites, swap kits | [skinning](references/skinning.md) |
| | Keyed updates, exit and entry, quadratic easing, handoff timing, reserved space and framework recipes | [transitions](references/transitions.md) |
| | Loading, first-use, cleared, no-results, permission, failed and offline views | [empty states](references/empty-states.md) |
| | Async work, inputs, layout, ownership and lifetimes | [interaction contracts](references/interaction-contracts.md) |
| | Choosing a prototype surface; the workbench and helpers | [prototype discovery](references/prototyping.md) |
| | Putting an accepted design into the host without disturbing it | [integration](references/integration.md) |
| Prove | One image of a state, a what-if or a flow's phases; when to make one and when not | [previews](references/previews.md) |
| | Evidence, tracing, holding time and network, automation, production tracking | [verification](references/verification.md) |
| | Browser support, standards, library APIs; MCP tools and sources | [resources](references/resources.md) |

## Tools

Resolve <skill> to the absolute directory containing the loaded SKILL.md. Resolve consumer inputs against the project before running tools. Put prototypes in scratch and update a user-owned spec at its existing location. Claude Code also supplies the installed directory as `${CLAUDE_SKILL_DIR}`.

| Tool | Use |
| --- | --- |
| `scripts/flow-script.mjs` | `lint`, `lint --settled`, `readback`, `revdiff`, `mermaid`, `checklist`, `skeleton`, `events` and `diff` for `.flow` scripts. `stability` checks recorded traces for rebuilt lists, flicker, false empty states, jumps and lost focus. Node 20+. |
| `scripts/craft-audit.js` | Injected geometry and markup audit: `flowCraft.table()` lists mismatched heights, near-miss edges, browser validation, icon buttons without tooltips, small or oversized targets, distant feedback and unpaged lists |
| `scripts/flow-trace.js` | Read-only recorder injected into a page; `flowTrace.summary()` prints what happened |
| `scripts/preview.mjs` | One PNG of a page state, a what-if or a strip. Wait for a visible moment with `ready <selector>`, or rasterize a local SVG sketch with `--engine sharp`. |
| `scripts/tune-panel.js` | Injected sliders for `--tune-` feel constants in a prototype |
| `scripts/workbench.mjs` | Create, serve and export the example workbench outside the project |
| `assets/workbench/` | Four worked scenes (shared player, review stack, upload control, branch editor), each with named moments at `?scene=…&moment=…`; see [prototype discovery](references/prototyping.md) |
| `assets/examples/save-contact/` | A worked script and page: a validated form that saves and crossfades to the list |
| `assets/examples/vendor-wizard/` | A worked script and page: a four-step wizard with inline validation, a URL and history entry per step, a saved draft, review with Edit, and a submit that is safe to retry |
| `assets/examples/skinned-console/` | A worked script and page: one component in its default CSS look and in a skin of swappable images (tiles, 9-slice frames, per-state buttons, a sprite animation, icons), with a guide to every image |
| `assets/examples/stable-list/` | A worked script and page: a task list with inline validation, undo in place, search, filters, paging, tooltips and help, calm in every state |

The examples show the expected finish.

## Prototype quickly, outside the project

First prefer the host's own isolation surface, such as an existing story, preview route or test shell. When there is none, or a build would dominate the experiment, use the bundled workbench (Node 20+, no packages, local fixtures only). Create the copy in the scratchpad or the temporary directory, never in the user's repository:

```sh
node "<skill>/scripts/workbench.mjs" create "<scratch>/flow-sketch"
node "<skill>/scripts/workbench.mjs" serve "<scratch>/flow-sketch"
```

`serve` keeps running until stopped. Start it as a background process, or through the client's preview tool, then share the printed loopback URL. Edit the copied files; the page reloads on save.  [Prototype discovery](references/prototyping.md) describes the scenes, moment URLs and export.

Example commands: `/flow coach we want reviewers to stop losing their place, but not sure what to build` · `/flow describe the user clicks Save, the button shows a spinner, the form locks, the response returns and the list appears` · `/flow review-page https://localhost:3000/orders` · `/flow audit the checkout button against this flow: …` · `/flow explore triaging arrivals without moving the item being read` · `/flow prototype an upload control at 300 px and hold it after transfer` · `/flow audit why the orders list jumps and flickers when it refreshes` · `/flow describe the empty and no-results states for the projects page` · `/flow skin the player to look like shiny chrome steel with rusted buttons` · `/flow preview what if the top bar was on the side` · `/flow structure the review screen: queue, inspector, toasts`
