# Stable transitions: no jumps, no flicker

A calm interface changes in place. Each element that stays keeps its identity and position until it has somewhere to go. Each element that leaves makes room before it disappears. Each element that arrives takes its space without pushing others suddenly. Use this reference when designing, building or reviewing any change to a list, panel, form result or loading state.

## The rules

1. **Update, don't replace.** Patch the existing element by a stable key. Never clear a container and rebuild it, never remount on refresh, and never remove a row and add it again to change its text. Focus, scroll, selection, text selection and animations all survive an update; none survive a replace.
2. **Keep the old content until the new content is ready.** During a refresh, show the current data with a quiet indicator. Do not blank the view, swap in a spinner or show "No results" while waiting.
3. **Reserve space before content arrives.** Skeletons match the real row height, image boxes set `aspect-ratio` or `width`/`height`, regions that swap states have a `min-height`, status lines reserve one line, and numbers use `font-variant-numeric: tabular-nums`. Use `scrollbar-gutter: stable` so a scrollbar appearing does not shift the page.
4. **Give departures an exit.** Keep the outgoing visual until its exit completes. For a row deletion, fade and reclaim its space while guiding the neighboring rows into place. Keep the shared frame in place for a replacement in the same slot.
5. **Give arrivals an entry.** Reveal new content at its resting position or animate into that position. For a true insertion, open the space around the new item and coordinate its reveal with the movement of its neighbors.
6. **Move focus before removing.** If the focused element is leaving, focus its successor, its predecessor or the opener first. Focus must never fall to `<body>`.
7. **Delay and hold indicators.** Show a spinner or "Refreshing…" only if the work takes longer than about 300 ms, and once shown keep it for about 500 ms. A fast answer shows no indicator at all.
8. **One motion language.** Reuse role-based timing tokens. Choose a curve and duration for the action, distance and frequency. Treat example values as comparison points. Give immediate input feedback and keep routine changes short.
9. **Interruptible.** A transition reversed halfway starts from its current value. The DOM and the accessibility tree reflect the destination state immediately; only the visual catches up.
10. **Reduced motion keeps meaning.** Under `prefers-reduced-motion: reduce`, replace movement with an instant change or a short fade. Order, focus and announcements are unchanged.

## Choose the easing

Easing maps elapsed time to progress. At elapsed time `t` in a segment of duration `T`, use `u = t / T` on `[0, 1]`. For one property, `value(t) = from + (to - from) × ease(u)`. Its instantaneous speed is `(to - from) × ease′(u) / T`. Compare curves at the same distance and duration first. CSS `cubic-bezier()` uses the curve's x coordinate for time and y coordinate for progress. [W3C CSS Easing Functions](https://www.w3.org/TR/css-easing-1/)

| Job | Quadratic option | At 25%, 50%, 75% of time |
| --- | --- | --- |
| Accelerate a departure that is leaving view | Ease-in, `u²` | 6.25%, 25%, 56.25% |
| Bring an arrival to rest | Ease-out, `1 - (1 - u)²` | 43.75%, 75%, 93.75% |
| Move an existing object between visible resting positions | Ease-in-out, `2u²` up to `u = 0.5`, then `1 - 2(1 - u)²` | 12.5%, 50%, 87.5% |

Exact Bézier control points for quadratic in are `(1/3, 0, 2/3, 1/3)`. Quadratic out uses `(1/3, 2/3, 2/3, 1)`. Use decimal approximations in CSS. For quadratic in-out, use two equal-time keyframe segments with an actual halfway value and quadratic in and out on their respective segments. A single ease-in-out Bézier can be a candidate with a similar role. Prefer a tested host token when it fits. Choose an in-out curve for a panel that slides aside and comes to rest nearby. Match continuous direct manipulation to the input and choose the easing when the user releases it. [Carbon motion guidance](https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview)

**Join at the same value.** If one property on the same object must continue through a handoff at speed, match its slope too. For example, quadratic in over 24 px in 80 ms ends at 600 px/s, and quadratic out over the next 36 px in 120 ms starts at 600 px/s. The two segments meet at 24 px without a speed jump. Two distinct elements in a content swap need coordinated timing and an unambiguous focal point. Their speeds can differ.

## Choreograph the handoff

1. **Name what stays.** Keep the container, scroll anchor, focus target and unchanged items stable. Identify the part that exits and the part that enters by key. Keep the old content readable until the accepted replacement is ready. Show useful pending feedback independently of the visual swap.
2. **Pick the handoff by what the person needs to read.** For two paragraphs in the same slot, finish the outgoing fade before revealing the new text to avoid overlapping glyphs. For compatible visuals, overlap a short exit and entry in the same reserved region so there is no empty flash. For removal, coordinate the exit with space reclamation. Begin independent properties in parallel whenever their overlap preserves clarity.
3. **Choose a curve per phase.** Start with the host's intentional exit and entry tokens. Compare one plausible curve or duration against them using the actual content. Record which property moves, its range, duration, easing, what triggers the next phase and what happens on interruption. A component library's demo transition is a fixture for comparison. Ship the timing the surface earns.
4. **Separate presence from interaction.** Carry the outgoing visual until its animation finishes. At the semantic handoff, move focus to a stable target or the incoming control, then make the outgoing layer inert. Keep a single operable copy and announce the committed change once. Use the completion of the owned animation or group to clean up. CSS transition listeners must filter the event target and property. Handle zero duration and cancellation explicitly.
5. **On reversal or a newer result, continue from the current visual values.** Associate completion with the active transition. A superseded completion must never remove the newest node, unlock the wrong view or announce stale content. Commit the latest state directly when reduced motion applies and retain the same focus and announcement contract.

For a same-slot result panel, compare a short accelerating exit followed immediately by a decelerating entry against a short overlapped fade. Keep the accepted result usable as soon as it owns the slot. Choose the earliest frame that reads cleanly, and tune on the actual panel rather than adopting an example duration.

## Defects and their fixes

| What the person sees | Usual cause | Fix |
| --- | --- | --- |
| The list goes blank, then refills | `innerHTML = ''` or `setItems([])` before the fetch; a `v-if="loading"` or `{loading ? <Spinner/> : <List/>}` around the list | Keep the list rendered; show a quiet busy indicator; reconcile the response by key |
| The view falls back to a spinner on a filter change or refresh | A Suspense boundary re-suspends (`useSuspenseQuery` with a new key) | Start the change in `startTransition`, or keep previous data |
| A row disappears, the rows below jump up, then the row reappears with new text | Delete-then-insert to update; the key includes a version or timestamp; index keys | Key by stable id only; update the text in place |
| "No results" flashes before results | Empty state shown when `items.length === 0`, including before the first response; `data ?? []`; a placeholder such as `initialData: []` that the data library treats as a real answer | Distinguish *not loaded* from *loaded and empty*; show the skeleton until the first answer |
| Spinner blinks for a frame | Indicator shown on every request | Delay 300 ms, hold 500 ms |
| Content below an image or banner jumps down | Unsized media; a late banner inserted above content | Reserve the box; insert late notices in a reserved slot or as an overlay |
| The removed row vanishes and everything snaps up | `element.remove()` with no exit | Fade, collapse, then remove |
| Text input loses its value or focus on live update | Parent re-render remounts the field (key change, conditional wrapper) | Keep the field's key stable; keep drafts outside server data |
| The page jumps when a scrollbar appears | Content grows past the viewport | `scrollbar-gutter: stable` |
| A counter's width wobbles | Proportional digits | `tabular-nums`, or a fixed `min-width` in `ch` |
| Toast pushes the page | Toast inserted in the flow | Position it in a fixed layer or reserved region |

## Motion tokens

Define role-based CSS custom properties once. The values below are a fixture for measuring a candidate when the host has no motion tokens.

```css
:root {
  --d-quick: 120ms;   /* opacity, color, small feedback */
  --d-move: 220ms;    /* size and position of one element */
  --d-large: 320ms;   /* panels, sheets, page-level changes */
  --ease-out: cubic-bezier(.2, 0, 0, 1);   /* entering, settling */
  --ease-in: cubic-bezier(.3, 0, 1, 1);    /* leaving */
}
@media (prefers-reduced-motion: reduce) { :root { --d-quick: 0ms; --d-move: 0ms; --d-large: 0ms } }
```

Prefer `opacity` and `transform`, which can usually animate without layout. If the transition must animate layout, scope that work to the changing region and verify the cost in a performance trace. [web.dev animation performance guide](https://web.dev/articles/animations-guide)

## Recipes

**Collapse a row out, then remove it** (works in all current engines; `grid-template-rows` interpolates between `fr` values):

```css
.row { display: grid; grid-template-rows: 1fr; transition: grid-template-rows var(--d-move) var(--ease-out), opacity var(--d-quick) var(--ease-out) }
.row > div { overflow: hidden; min-height: 0 }
.row.leaving { grid-template-rows: 0fr; opacity: 0;
  transition: opacity var(--d-quick) var(--ease-in), grid-template-rows var(--d-move) var(--ease-in) var(--d-quick) }
@starting-style { .row { grid-template-rows: 0fr; opacity: 0 } }   /* entry from nothing */
```

```js
function leave(li) {
  return new Promise(done => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { li.remove(); return done() }
    li.classList.add('leaving')
    const finish = () => { li.remove(); done() }
    li.addEventListener('transitionend', e => e.propertyName === 'grid-template-rows' && finish())
    setTimeout(() => li.isConnected && finish(), 600)   // fallback when no transition runs
  })
}
```

**Act when the owned exit animation ends.** A fade and a timer of the same length can finish in the opposite order on a busy frame. Use the transition completion event for the owned element and property, or the `finished` promise for an animation created by the swap. Treat cancellation separately. Validate that the swap still owns the slot before committing content or removing a layer. Handle an instant change directly when there is no running animation. [MDN animation completion](https://developer.mozilla.org/en-US/docs/Web/API/Animation/finished)

**Swap states without moving what follows.** Reserve space for the states of the region. Layer only the outgoing and incoming surfaces during the handoff. Use an explicit leaving class and keep the outgoing surface visible until its exit completes. Make the outgoing surface inert when it loses ownership, and remove or hide it after its visual exit. Let the active surface size the region when content can grow beyond the reservation.

**Focus into a fading view:** if a view fades in by transitioning `visibility`, it is still `hidden` on the first frame, so `focus()` into it fails silently and focus falls to `<body>`. Switch visibility on at once when the view enters, and off only after the fade when it leaves:

```css
.view { opacity: 1; visibility: visible; transition: opacity var(--d-move), visibility 0s }
.view[hidden] { display: block; opacity: 0; visibility: hidden; transition: opacity var(--d-move), visibility 0s var(--d-move) }
```

**Reorder or move (FLIP):** record each element's box (First), apply the change (Last), set `transform` to the difference (Invert), then transition the transform to none (Play). Use the Web Animations API, and cancel a running animation before measuring again.

**View Transitions:** `document.startViewTransition(update)` cross-fades and morphs elements that share a `view-transition-name`. Give each moving element a unique name, such as one per row key. Keep the callback quick, because the page doesn't respond to input until the update has been applied. Skip it under reduced motion. Same-document view transitions are Baseline. Check the current status before using cross-document ones.

**Table rows:** a `<tr>` will not collapse below its content height. Wrap each cell's content in a `div`, collapse those, then remove the row, or animate a transform on the row and its successors (FLIP).

**Height to `auto`:** `interpolate-size: allow-keywords` and `calc-size()` are not supported everywhere. Prefer the grid-rows technique, or feature-detect and fall back to an instant change.

**Show from `display: none`:** `@starting-style` plus `transition-behavior: allow-discrete` on `display` and `overlay` animates dialogs and popovers in and out. Both are Baseline since 2024.

## Frameworks

| Stack | Keep identity | Exit animations |
| --- | --- | --- |
| React | `key={item.id}`, never the index or a version; don't put a list behind `loading ?` | Keep leaving items in state with a `leaving` flag until `transitionend`; or Motion's `AnimatePresence`; or the View Transitions API |
| Vue | `:key="item.id"` in `v-for`; `v-show` rather than `v-if` for toggled states | `<TransitionGroup>` with `-leave-active { position: absolute }` and `-move` for neighbors |
| Svelte | `{#each items as item (item.id)}` | `transition:slide`, `animate:flip` |
| Angular | `@for (item of items; track item.id)` | `@angular/animations` `:leave`, or CSS on a leaving class |
| Server-rendered and htmx | Morph swaps (`idiomorph`) rather than `innerHTML`; stable `id`s | `htmx-swapping` class plus `swap:` delay |

Data libraries: keep the previous data while refetching (TanStack Query `placeholderData: keepPreviousData`, SWR `keepPreviousData: true`). Show the skeleton only while there is no data at all (TanStack Query v5 `isPending`), and use `isFetching` for a quiet indicator. Don't seed lists with `initialData: []`, because that counts as a successful empty answer. Structural sharing keeps unchanged items identical between refetches, so memoized rows such as `React.memo` re-render only when they changed. When an optimistic delete is in flight, cancel running refetches (`cancelQueries` in `onMutate`). Cancelling stops only the request already running, so also keep the ids of pending deletes and filter them out of any answer that arrives before the DELETE settles. Otherwise the next interval refetch brings the row back.

## Prove it

Record a trace with `scripts/flow-trace.js` while you run the flow. Then run:

```bash
node "${CLAUDE_SKILL_DIR}/scripts/flow-script.mjs" stability trace.json
```

It reports:

- containers that were rebuilt
- flicker and remounts
- flashes and blinks
- text flicker
- false empty states
- unexpected jumps and jumps after input, with the elements that moved
- lost focus
- bursts of announcements

It exits with code 2 on any high-severity issue. Changes the person caused, such as typing a filter or clicking Clear, count as intended.

Also check:

- record at 4× CPU throttling and with slow responses (`?delay=`, `route`), because fast machines hide flashes
- Compare the actual host timing with one alternative on the same fixture and at actual size. Review at normal speed for feel and frame by frame for the handoff. Watch for a blank frame, doubled text, a position snap or an abrupt change in speed.
- Record input to first visible feedback and input to a readable, usable destination separately from animation completion. Include content-heavy and narrow layouts. Look for missed frames and repeated layout or paint before claiming smoothness.
- Replay interruption during exit and during entry. Test a rapid A → B → A reversal and a late response. Verify the final view, active focus, preserved scroll and a single announcement for the committed state.
- Run with reduced motion. Verify that actions and focus work with a zero-duration transition. A still image establishes appearance only.
- run with a response that is empty and with one that fails

`assets/examples/stable-list/` is a worked example: a page and its script that pass these checks.
