# Component specs

Use `/flow spec <component>` to settle behavior in text. Write the component's interactions in the existing [interaction script notation](interaction-narratives.md). Mark assumptions and record only questions whose answers would change behavior.

## Comment header

Place this header above `FLOW`. Keep the `#` on every header line so the existing lint command skips it.

```text
# COMPONENT  <name>
# PURPOSE    <one line describing the job the person does here>
# CONTEXT    <where it lives and what host-defined scope it reads or writes>
# STATES     <names used in START and END>
# RENDER     <moments to draw when asked>
# OPEN       <up to three questions that would change behavior>
```

- Keep one component per folder or name prefix. Use one `FLOW` per file. If a component has several flows, name them `<component>--<flow>.flow`, for example `chat-drawer--ask.flow` and `chat-drawer--switch-scope.flow`.
- List shared states once in the first file's `STATES`. In later headers, list any flow-specific states and refer to the first file for shared states.
- Identify `RENDER` moments by `START`, `END` or beat ID. Default to `START`, the busy beat, one failure and `END`, when those beats apply.
- Keep `OPEN` to three questions across the component. Leave its value blank when no decision is open.
- Separate `RENDER` moments with commas. An empty value uses the default moments.

## Deliver the spec

Save the `.flow` files in the session scratchpad or temporary directory, unless the person asks to keep them in the host project. Run the existing linter once per file:

```sh
node "${CLAUDE_SKILL_DIR}/scripts/flow-script.mjs" lint "<scratch>/chat-drawer--ask.flow"
```

Fix lint errors and report the file and its lint result. On another text pass, use `readback` to review the beats aloud or `revdiff` to compare versions when requested. Update the same `.flow` files as decisions are settled. Remove `(added)` and `(assumed)` only when the person accepts the behavior. Strike rejected branches or edit and review them again. Clear each resolved question from `OPEN`. Stop after the specs and lint results. The [render handoff](previews.md#render-from-a-settled-spec) begins when the person asks for a visual.
