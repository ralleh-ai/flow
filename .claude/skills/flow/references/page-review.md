# Review a page for interaction opportunities

Use this reference when someone asks to look at an existing page, section or feature and suggest how to make it more interactive. The aim is fewer, better ideas grounded in what people do there, including the advice to leave a section alone.

## Observe before proposing

Use whatever is available, in this order of evidence:

1. **The running page**, through the client's browser or preview tool, Playwright MCP or Chrome DevTools MCP. Use it at narrow and wide widths, by keyboard, and record a flow with `scripts/flow-trace.js` when behavior matters.
2. **The source**: the route, its components, data loading, and the states the code handles (loading, empty, error).
3. **A screenshot or description** from the user. A still image shows layout, not behavior: say which conclusions it cannot support.

Do not sign in, submit forms with real data, or change anything while observing. Ask for a URL, a screenshot or the file when none is available.

## Inventory by activity

List the sections in reading order. For each, fill one row:

| Section | What people do here (verb + object) | How they do it now | Friction signals | Idea | Pattern |
| --- | --- | --- | --- | --- | --- |

Friction signals to look for:

- **Round trips:** leaving the page, or opening a modal, for a small action that could happen in place
- **Recall:** information needed for a decision sits elsewhere, so people flip between views
- **Long scanning:** many items with no filter, sort, grouping or comparison
- **Invisible status:** actions with no feedback, or results that arrive silently
- **Lost place:** Back, reload, sorting or saving resets scroll, selection or input
- **Confirm dialogs** where an undo would be faster and safer
- **Static data that answers a question poorly:** a table where a chart, a highlight or a drill-down would show the answer
- **Hidden capability:** features reachable only on hover, by gesture, or through a separate settings page
- **Dead ends:** empty states, errors or final steps with no next action ([principles and pitfalls](principles-and-pitfalls.md))
- **Unfinished craft:** browser-default controls, fields and buttons of different heights or widths in stacked rows, validation bubbles, icon buttons with no tooltip, oversized row actions, results printed at the bottom of the page, no help, or long lists that change the page height. Run `scripts/craft-audit.js` in the page and include its findings. Each one is a cheap, high-value idea ([the craft bar](craft.md))

Match each signal with a surface in the [pattern index](patterns.md) or the [example scripts](example-scripts.md): do it in place, preview before commit, filter live, compare side by side, progressive disclosure, direct manipulation, undo instead of confirm, live validation, show status where the action happened, or keep context across steps.

## Say when not to add interaction

Recommend leaving a section as it is when it is:

- content meant to be read, scanned or printed, where motion or controls would get in the way
- needed by search engines, link previews or people without script
- a one-time or rare task where a plain form is clearer
- legal, financial or safety text that must be presented in full
- on a performance-critical entry page where added script would cost more than it gives
- already served by a native control that works

## Rank and deliver

Rate each idea on **value** (frequency × friction removed), **effort** (new state, new endpoints, design-system gaps) and **risk** (accessibility, performance, SEO, learning cost), each high, medium or low.

```text
PAGE    <name or URL>, observed via <browser at widths | source | screenshot>
ACTIVITY  <the main job people come here to do>

#  Section        Idea                                   Value  Effort  Risk  Pattern
1  Order history  Filter by status in place; keep scroll   H      L      L    Search, filter, page
2  ...

LEAVE AS IS   <sections and why>
TOP IDEA      <interaction script for idea 1, with added and assumed lines marked>
CHEAPEST TEST <the observation or prototype that would confirm or kill idea 1>
```

Default depth: the ranked list (three to seven ideas), the "leave as is" list, a full interaction script for the top idea and its cheapest test. Then offer, in one line, to prototype the top idea outside the project or to script another. Do not edit the page unless asked.
