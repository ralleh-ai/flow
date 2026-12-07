# The craft bar

Every interface this skill designs, prototypes, reviews or ships as an example meets this bar. The easy version, with browser-default controls, a result line at the bottom of the page, validation bubbles, mismatched control sizes and no help, is not a draft of the good version. It is a different, worse product. If the result does not make someone want to use it, the work is not finished.

Use this reference when building anything visible, and when reviewing a page. Run the audit (below), then judge the rest by eye.

## Layout and alignment

- **One grid, one spacing scale.** Use multiples of 4 px, mostly 8, 12, 16 and 24. Related things sit closer together than unrelated ones.
- **One control height.** Fields, buttons, segmented controls and selects in a toolbar share one height token (for example 40 px). Compact contexts such as row actions and buttons inside fields use a second, smaller token (32 px). Native `type=search`, `type=text` and buttons render at different heights until you set them.
- **Edges line up exactly or not at all.** Stacked rows share their outer edges. Inner edges either align or are clearly offset. Edges 1–12 px apart look like a mistake. Join a field and its action into one control (the button inside the field's frame) rather than placing two loose boxes side by side.
- **Reserve space for what changes.** Hint and error lines, counters, status, list regions (a fixed page height), and the widths of labels that change, such as "Save" and "Saving…".
- **Responsive by intent.** At narrow widths, wrap toolbars on purpose: the segmented control takes a full line, and the search and its action share the next. Check 360, 768 and 1280 px.

## Controls

| Control | Standard |
| --- | --- |
| Primary action | One per region. A filled accent, a verb label ("Add", "Save contact"), and the same height as its field. Pressed, hover, focus-visible and busy states are all designed |
| Secondary action | An outline or tonal style; never a second filled accent next to the primary |
| Icon button | 32 px (compact) or 40 px (toolbar), a 16–18 px stroke icon, a muted color that strengthens on hover or focus, an `aria-label`, and a tooltip. Destructive icons turn the danger color on hover |
| Row actions | Quiet by default, always visible on touch (`@media (hover: none)`), revealed or strengthened on row hover or focus. Never larger than the row's text |
| Checkbox and radio | Styled consistently with the system, at least a 24 px target (the label counts), with a visible checked transition |
| Segmented filter | A `fieldset` of radios styled as segments, with a count in each segment. Arrow keys work natively |
| Focus | A visible ring (`:focus-visible`, 2 px, offset) on every control, and `:focus-within` on composite fields. Never `outline: none` without a replacement |
| Disabled | Prefer `aria-disabled` so the control stays focusable and can explain itself in a tooltip. Native `disabled` is reserved for controls that are truly unavailable |

## Feedback goes where the person is looking

| Event | Where the feedback appears |
| --- | --- |
| Field invalid | Directly under the field, in a reserved hint line, with `aria-invalid` and `aria-describedby`. Focus stays in the field |
| Item added | The new item itself: it enters in place and carries a brief tint that fades. The composer's hint line confirms it. Insert it where the person is already looking (the top, or the current page), never on a page they have to jump to |
| Item deleted | In the item's own slot: an undo row of the same height ("Deleted “X” · Undo") with a countdown. Then it collapses |
| Item changed elsewhere | The changed text updates in place; a background refresh shows a quiet sync status near the refresh control |
| Request failed | Next to what failed (the row, the field, the sync status), with the fix (Retry). Never only a banner far away |
| Long work | On the control that started it (button label, inline progress), held at least 500 ms if shown |

Screen readers get the same news through one visually hidden `role=status` region. A visible "result line" at the bottom of a page is almost always too far from the action.

## Validation

- Add `novalidate` and validate in script. Browser bubbles can't be styled, disappear on scroll and vary between browsers.
- Validate on submit first. Once a field is marked invalid, revalidate as the person types so the error clears the moment it is fixed.
- Say what to do, not what went wrong: "Type a task name, then press Enter." "“Plan launch” is already on your list."
- Show limits before they bite: a counter appears near the limit (for example from 60 of 80 characters). Never truncate pasted text silently with `maxlength`.
- Keep what was typed after any failure. Focus the first invalid field.

## Tooltips and help

- Every icon-only control has a tooltip with its name and shortcut. Show it after about 500 ms of hover, immediately on keyboard focus, and immediately when moving between neighboring tooltips. It hides on Esc, blur or pointer leave, and stays while the pointer is over it (WCAG 1.4.13 Content on Hover or Focus). The `title` attribute alone doesn't qualify: it never appears on focus or touch.
- Truncated text shows its full value on hover and focus.
- Help is part of the interface:
  - a one-line subtitle that says what the view is for
  - hint lines under fields
  - empty states that teach the first step
  - a help popover (`popover` attribute) listing what you can do and the keyboard shortcuts
- **Shortcut rule (the one source):** single-key shortcuts on consequential actions (approve, delete, send) need a modifier or an undo. Every single-key shortcut can be turned off, with a switch in the help popover (WCAG 2.1.4 Character Key Shortcuts). They never fire while focus is in a field, and search compares case-insensitively on both sides. Declare them with `aria-keyshortcuts`.

## Collections

| Need | Pattern |
| --- | --- |
| Scan or act on a bounded set; layout must stay still | Pages of a fixed size (6–25) in a region of fixed height (sized to the content while everything fits on one page, so a short list leaves no gap), a "1–6 of 14" range, previous and next buttons with tooltips and `[` `]` shortcuts, and a crossfade between pages |
| Browse an open-ended feed | Load more, keeping the return position, or virtualize; keep the scroll anchored |
| Find a known item | Search that highlights matches (`<mark>`), shows the match count, clears with Esc, and is focusable with `/` |
| Narrow by state | A segmented filter with counts (All 12 · Open 9 · Done 3). Items that stop matching because of the person's own action linger briefly, then collapse out |
| Many attributes | Facets with counts and removable chips; keep the query in the URL |

While an undo is pending, counts already exclude the item, and the undo row follows the current filter. Adding an item never clears a search silently: if the new item would be hidden, say so beside the composer ("Added. Hidden by your search · Show").

Filter and search combine: the state filter narrows, and the search finds within it. A no-results state names both, and offers the way out ("Show all tasks").

## Visual finish

- **Themed or material looks** (metal, wood, pixel art) are a skin of images over this finished default, never a replacement for it ([skinning](skinning.md)).
- **Tokens for everything:** color (surface, raised surface, border, text, muted, accent, danger, success, warning), radius, shadow, durations and easing. Support light and dark with `color-scheme` and `light-dark()`.
- **Type:** a clear hierarchy. A title around 20 px semibold, body 15–16 px, and meta 12–13 px muted. Use `tabular-nums` for counts and times.
- **Surfaces and controls.** Start with comparable elements in the host and carry their visual relationships through to the result. Group with spacing and alignment first. Add a border, corner treatment, fill or shadow when it clarifies a boundary, grouping, hierarchy or state. Check peer controls, nested corners and shared edges together. Let the role of each element guide its shape.
- **Icons:** one family, one stroke width, `currentColor`, inline SVG. Never emoji or text glyphs such as ✕ or ⟳ for controls.
- **Loading:** skeletons that match the real layout, a shimmer that stops under reduced motion, and delayed indicators.
- **Color carries meaning, never alone:** pair it with an icon or text. Text meets 4.5:1 contrast, and icons and borders meet 3:1.

## Audit

Inject `scripts/craft-audit.js` into the running page (Playwright `addScriptTag`, or paste it into DevTools), then read `flowCraft.table()`. It measures:

- controls in one row that differ in height
- fields across the page that differ in height
- near-miss edges between stacked rows
- browser validation bubbles
- icon buttons with no name, no tooltip or only a `title`
- targets under 24 px
- oversized row actions
- placeholder-only labels
- visible status text far from any control
- long lists without paging
- cut-off text with no way to read it

For a targeted review, reproduce the affected container size, theme and state. For a broad review, inspect narrow and wide layouts (start at 360 and 1280 px), supported themes and relevant states. Bundled release fixtures use 375 and 1280 px as their repeatable baseline.

Confirm each flag in context. Fix requirements violations, broken tasks and reproducible accessibility or interaction failures. Treat geometry, density and placement flags as design feedback. Give a short rationale when the host makes the flagged choice intentionally. A dense toolbar with usable targets is a design choice. A refresh that moves keyboard focus away from the row being edited is a defect.

## Before calling it done

For rendered work, run this finish check by default at the scale of the request. Look at your first pass at actual size in the host or preview. Identify the most consequential detail you accepted by habit. It could be a near-aligned edge, uneven spacing, redundant status copy, an extra surface or a clipped focus ring. Check its effect on the user, then fix and recheck it if warranted. When the choice is unclear, compare one change with the same content, viewport and state.

- [ ] Confirm relevant audit flags against the rendered result and host conventions.
- [ ] Inspect the requested moment and one state that could expose a weak assumption, such as a long label while busy, a focused control at a seam or an inline error at a narrow width.
- [ ] Every icon has a tooltip; every field has a hint or error line; the view has help.
- [ ] Feedback for each action appears at the action.
- [ ] Long collections keep the region's size stable.
- [ ] Keyboard: every action is reachable, shortcuts can be turned off, and focus is never lost.
- [ ] `stability` reports no high or medium issues ([transitions](transitions.md)).
- [ ] Rehearse changed content at normal speed and through one interrupted handoff. Check that the chosen easing, readable handoff and reduced-motion equivalent serve the task ([transitions](transitions.md#choreograph-the-handoff)).
- [ ] Reduced motion, dark mode and 200% zoom still look designed.
- [ ] Long strings (a 60-character name, a long email) and right-to-left text (`dir="rtl"`) still wrap, align and truncate with a way to read the full value.
