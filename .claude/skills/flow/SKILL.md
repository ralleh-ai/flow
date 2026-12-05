---
name: flow
description: 'Design, describe, prototype and verify stateful interactive web UI where async work, interruptions or direct manipulation can lose the user''s place: submit-and-wait forms, multi-step wizards, uploads, live queues, inline editing, drag-and-drop, media players, chat, racing search results, rule editors. Use when a user narrates a flow ("click, spinner, form locks, list"), asks how a component should behave, wants a page reviewed for interaction ideas, wants loading, empty, error, undo or focus states designed or tested, reports UI that jumps, flickers or rebuilds, wants a polished finish, wants a component skinned with swappable images ("chrome steel, rusted buttons"), wants a screen''s parent and child parts organized, asks to see a layout or a what-if as a quick image preview, shares a UI screenshot to borrow from or critique, or uses game-feel terms. Also coaches: drawing out needs, brainstorming, choosing a direction. Web interfaces only, any stack (React, Vue, Svelte, plain HTML). Not for static decoration.'
argument-hint: "[coach|describe|review-page|explore|structure|prototype|preview|skin|refine|audit|integrate] <brief, flow or page>"
---

# flow: interaction design for web UI

Design a place to do the work, then prove that it behaves as described. Start by finishing this sentence: "While working on ___, the person can ___ and see ___ change. If interrupted, they resume at ___."

**Terms.** A *stage* is the bounded area where the work happens, such as a panel, card or page region. A *scene* is the arrangement of that stage for one activity. A *session* is ongoing work that can outlive a scene, such as playback or an upload. A *moment* is a named, reproducible starting state with fixture data. An *interaction script* is the structured form of a flow; see [interaction scripts](references/interaction-narratives.md). A *rehearsal* is a scripted run through a sequence, including an interruption. With users, prefer plain terms (component, state, flow, test) and use these words only when they add precision.

## Leave the project clean

The skill must never disturb the host. Add no dependencies, configuration, launch files, ignore entries or folders. Do not copy the bundled workbench into the project; its four scenes are worked examples to learn from, not a component library. Put prototypes, exports and evidence in the session scratchpad or the system temporary directory. Edit product files only when the user asks for product work, and then follow [integration](references/integration.md).

## Select the deliverable

Read the words after `/flow`, or the request that loaded this skill.

| Intent | Deliver |
| --- | --- |
| Coach, think it through, "not sure what I need", brainstorm with me | Follow [coaching](references/coaching.md). Answer at the stage they are in; offer a brief, not specs or code. |
| Describe a flow, "what should happen when…", or a narrated sequence | An interaction script with added branches marked, and a verification checklist on request. |
| Review an existing page, section or feature for interaction ideas | Follow [page review](references/page-review.md): what was observed and how, a ranked list of three to seven ideas with value, effort and risk, what to leave alone, a script for the top idea and its cheapest test. |
| Explore, brainstorm, rethink a layout | Follow [composition](references/composition.md): one signature sequence, two materially different compositions when the choice is open, a recommendation and the fastest observation that could disprove it. Stay in conversation when asked. |
| Structure a screen, "where should this go", parts that collide or clip | Follow [structure](references/structure.md): a structure map from scene to micro, with each element's owner, size and layers, and the relation that fails. |
| Show me how it looks, "what if the top bar was on the side" | One image from `scripts/preview.mjs` ([previews](references/previews.md)): the state or what-if asked about, checked by you, with a one-line caption. One image, not a gallery. |
| Skin it, theme it with images, "make it look like…" | Follow [skinning](references/skinning.md): materials per part, the slots and how each image is cut, the images, the default look kept as the fallback, a guide to every image, and one preview of default and skinned. |
| A screenshot or mockup: "make it like this", "what's wrong here?" | Follow [screenshots](references/screenshots.md): reference, own work, bug or flow; facts, then structure, then craft; what was seen kept apart from what was inferred; what a still image can't show. |
| Prototype, let me try it | An isolated working interaction outside the project, direct entry into its awkward moment, a reset, a URL or exact command, and the checks actually performed. |
| Refine a particular moment | Reproduce the named state first. Make the smallest edit that changes the experience. Replay that state and one neighboring transition. |
| Audit, review, verify, debug a flow | The intended script (from the user, or derived), the observed trace ([verification](references/verification.md)), then findings in impact order, each with beat, trigger, visible consequence, correction and evidence. Honor review-only scope. |
| Integrate an accepted design | Code in the host's own conventions, one test per script path in its existing runner, and a list of differences between the mock and the real contract. |

**Keep answers short.** Lead with the script, the ranked list or the finding. Aim for under about 400 words unless the user asks for depth, and under about 250 for a coaching turn. Ask at most three open questions in any deliverable. Offer the full checklist, test outline or rationale in one line instead of including it, but always list the checks that would catch the defect: one line per path through the script. Cite at most two principles per decision.

Work at the requested scale. A compact control may need three sentences and one rehearsal. For an ordinary independent field, use the host's native form pattern. If a user asks to build, proceed on reversible assumptions marked `(assumed)`; ask first only before writing inside the host repository or adding a dependency. Respect requests for ideation without edits.

## Design before choosing a component

Steps marked **Always** apply to every deliverable. The others apply when the scale calls for them.

0. **Always: read the stage.** Are they discovering, framing, exploring, choosing, prototyping or building? Answer at that stage ([coaching](references/coaching.md)). Draw out what they know before proposing. Prefer improving what exists over inventing. Use a capability only when it answers their question, and say so when none is needed.
1. **Always: discover the activity.** Name the user's verb, object, frequency, available space and the decision they need to make. Inspect only the relevant host constraints: rendering stack, tokens, state ownership, existing interactions and preview commands. Treat the existing layout as one candidate. Ask only about uncertainties that change the experience.
2. **When the layout is open: compose the stage.** Choose the primary object and action, a stable visual anchor and where new information waits. Offer two materially different working surfaces and say who benefits from each; "blue cards or white cards" is the same composition. Decide what should stay still. For more than a few parts, map the scene, modules, submodules and micro elements, and check what each owes the elements above, below, alongside, between and on top of it ([structure](references/structure.md)).
3. **Always: script the handoffs.** Name every state the view can be in, including not loaded, empty and no results, and say how each change looks: what updates in place, what leaves and what enters. Write the signature flow as an interaction script: trigger, guard, observable changes, side effects, focus and the resting state. Add failure, a repeated trigger while busy, and leaving mid-wait. Add an unknown outcome for side effects. For once-only side effects and for what starts, survives and is cleaned up when a scene leaves, follow [interaction contracts](references/interaction-contracts.md).
4. **Always, for anything visible: meet the craft bar.** The easy version (browser defaults, mismatched control sizes, validation bubbles, results at the bottom of the page, no help) is not acceptable in a prototype, an example or product work. Follow [the craft bar](references/craft.md): one control height, aligned edges, inline validation, tooltips with shortcuts, feedback at the action, help, and collections that keep their size. Then art-direct and adapt. Set the hierarchy, spacing, type, layers, scroll owner and one clear action per decision. Size to the container and keep selected objects recognizable across layouts. Specify an image only when it carries identity, evidence or meaning, with its crop, alt treatment and a fallback without it. Name each movement's purpose and its reduced-motion equivalent.
5. **Always: pick a proof.** State the starting moment, the action, the expected visible outcome and one failure that would falsify the design. Choose the cheapest surface that answers the question: a script readback, a state test, an isolated prototype or the host renderer.

## Use the references

Read only what the request needs.

| Group | Need | Read |
| --- | --- | --- |
| Flows | Turn prose into a flow, explain behavior, derive tests, notation and tooling | [interaction scripts](references/interaction-narratives.md) |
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
| | Changes without jumps, flicker or remounts: keyed updates, exits, reserved space, motion tokens, framework recipes | [transitions](references/transitions.md) |
| | Loading, first-use, cleared, no-results, permission, failed and offline views | [empty states](references/empty-states.md) |
| | Async work, inputs, layout, ownership and lifetimes | [interaction contracts](references/interaction-contracts.md) |
| | Choosing a prototype surface; the workbench and helpers | [prototype discovery](references/prototyping.md) |
| | Putting an accepted design into the host without disturbing it | [integration](references/integration.md) |
| Prove | One image of a state, a what-if or a flow's phases; when to make one and when not | [previews](references/previews.md) |
| | Evidence, tracing, holding time and network, automation, production tracking | [verification](references/verification.md) |
| | Browser support, standards, library APIs; MCP tools and sources | [resources](references/resources.md) |

## Tools

All run from this skill (`${CLAUDE_SKILL_DIR}`) and leave the user's project untouched.

| Tool | Use |
| --- | --- |
| `scripts/flow-script.mjs` | `lint`, `checklist`, `skeleton`, `events` and `diff` for a `.flow` interaction script; `stability` for a recorded trace: rebuilt lists, flicker, flashes, false empty states, jumps, lost focus (Node 20+) |
| `scripts/craft-audit.js` | Injected geometry and markup audit: `flowCraft.table()` lists mismatched heights, near-miss edges, browser validation, icon buttons without tooltips, small or oversized targets, distant feedback and unpaged lists |
| `scripts/flow-trace.js` | Read-only recorder injected into a page; `flowTrace.summary()` prints what happened |
| `scripts/preview.mjs` | One PNG of a page: a state, a what-if (`--css`) or several states in one labeled strip (`--state`), optionally cropped to one element |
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
node "${CLAUDE_SKILL_DIR}/scripts/workbench.mjs" create "<scratch>/flow-sketch"
node "${CLAUDE_SKILL_DIR}/scripts/workbench.mjs" serve "<scratch>/flow-sketch"
```

`serve` keeps running until stopped. Start it as a background process, or through the client's preview tool, then share the printed loopback URL. Edit the copied files; the page reloads on save.  [Prototype discovery](references/prototyping.md) describes the scenes, moment URLs and export.

## Review before delivery

- **Always:** complete the signature flow and one recovery path. Return to the initiating object, focus, scroll position, selection and draft as applicable.
- **Always:** run the dead-end audit on each state: a way forward, back and out, visible status, and recovery that keeps input.
- **Always:** meet the craft bar. When a page can be rendered, inject `scripts/craft-audit.js` and fix every high and medium finding at 360 and 1280 px, then look at an image of each state (`scripts/preview.mjs` puts them in one strip). Ask whether it looks intentional and finished. If not, it is not done.
- **Always:** keep it calm. Nothing is removed and re-added to update it, no container is emptied and refilled, no empty or "no results" message appears before the answer, no indicator flashes, and nothing jumps that the person did not move. When a page can be run, record a trace and run `stability` ([transitions](references/transitions.md)).
- **Always:** check every line of the script against what was observed, and report what was observed, what was simulated, the environment and any untested path. A proposal, a passing state test and a rendered interaction are different evidence.
- Then walk the [verification](references/verification.md) delivery checklist: point of return, stage sizes, source of truth, cited facts and the closing experiment.

Example commands: `/flow coach we want reviewers to stop losing their place, but not sure what to build` · `/flow describe the user clicks Save, the button shows a spinner, the form locks, the response returns and the list appears` · `/flow review-page https://localhost:3000/orders` · `/flow audit the checkout button against this flow: …` · `/flow explore triaging arrivals without moving the item being read` · `/flow prototype an upload control at 300 px and hold it after transfer` · `/flow audit why the orders list jumps and flickers when it refreshes` · `/flow describe the empty and no-results states for the projects page` · `/flow skin the player to look like shiny chrome steel with rusted buttons` · `/flow preview what if the top bar was on the side` · `/flow structure the review screen: queue, inspector, toasts`
