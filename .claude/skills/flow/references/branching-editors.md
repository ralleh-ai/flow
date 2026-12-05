# Author and rehearse branching work

Use this family for routing, approvals, training paths, troubleshooting, creative pipelines or conversational logic. Learn the author's verbs before designing nodes.

## Choose a representation

- A read-only diagram explains relationships. Text-based diagramming such as Mermaid suits preview, documentation or export. An interactive authoring experience needs its own editing semantics.
- An ordered outline with insert-before/after, a decision block and named outcomes suits bounded sequences with limited nesting. It has a natural reading order and fits a small screen.
- Use a spatial graph when people actually draw connections, merge branches, navigate shared subflows or need to see several paths together. Provide an accessible outline or explicit select-source/select-destination controls. Reuse the same semantic model and command handlers across views.

## Keep meaning independent of geometry

Use stable IDs for steps, outcomes and connections. Keep step type, applicable input, predicates, precedence, response/action reference and successors in the definition. Store editor position, zoom, selection and inspector layout as presentation state. Treat each run as a separate trace tied to its input and definition revision. Select a node to see what evidence led there. Prefer named, validated actions to arbitrary code in authored instructions.

Make creation understandable. Show where a new step will land; expose available outcomes; label edges with real conditions. Define what deletion does to inbound and outbound connections. Make unreachable steps, unbound required outcomes, invalid destinations and unintentional cycles actionable at the owning step. Decide whether loops are allowed and how rehearsal terminates. Give ordered exceptions explicit precedence and show when a broad rule shadows a narrow one. Preserve selection and provide undo for reversible edits.

## Signature sequence

1. Pick a synthetic input, run and see the path taken. Show the evaluated condition and any mocked action parameters/result.
2. Select the step that produced the outcome. Keep the sample, previous result and visible path while editing.
3. Stage a change. Handle validation, cancel, save, and an accurate return to the selected step.
4. Replay the same input. After editing a rule, clear its old path highlight or render the original rule snapshot explicitly. Label the revision that produced the trace. Explain the first changed decision and its consequence on replay. If a mock is pending, let the author interrupt, cancel or deliver a stale reply.
5. Make the scene workable at a narrow width: an outline plus the current step, with a deliberate path back. A diagram's coordinates are insufficient to establish keyboard order.

The bundled **Print desk** example shows both ambiguity and an interrupted lookup. Start at `?scene=flow&moment=clarify` to see the missing ink question with zero lookups. Choose the process-ink cover and replay to start one held lookup. Replay the unspecified sample while it waits, then deliver the older result. The current clarification stays visible with its own run and rule revision. Choose the spot-ink jacket to see a fixed exception with zero lookups. For longer conversations, add context capture, interruption and fallback while keeping those extensions local to the domain.

## Build/adopt trial

Use narrow native controls for a small fixed grammar. For user-drawn graphs, shortlist Vue Flow for Vue, React Flow for React, and Rete when a processing engine is part of the problem. Check the actual version's license and feature terms, input methods, theming hooks, CSS policy, SSR/client mounting and performance before selecting it. Avoid importing a second frontend framework solely for an editor.

Trial the same operation in each viable candidate: create a decision, reconnect one branch, reject an invalid link, undo, rehearse on narrow touch and keyboard, and preserve semantics through export/reopen. Measure the production lazy chunk and input-to-feedback on the same sample graph. List which responsibilities remain application code. Choose the least costly option that passes the required behavior, including future maintenance.

Primary references: [Mermaid](https://mermaid.js.org/intro/), [Vue Flow](https://vueflow.dev/), [React Flow](https://reactflow.dev/), [Rete](https://retejs.org/).
