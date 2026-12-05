# Stable transitions: no jumps, no flicker

A calm interface changes in place. Each element that stays keeps its identity and position until it has somewhere to go. Each element that leaves makes room before it disappears. Each element that arrives takes its space without pushing others suddenly. Use this reference when designing, building or reviewing any change to a list, panel, form result or loading state.

## The rules

1. **Update, don't replace.** Patch the existing element by a stable key. Never clear a container and rebuild it, never remount on refresh, and never remove a row and add it again to change its text. Focus, scroll, selection, text selection and animations all survive an update; none survive a replace.
2. **Keep the old content until the new content is ready.** During a refresh, show the current data with a quiet indicator. Do not blank the view, swap in a spinner or show "No results" while waiting.
3. **Reserve space before content arrives.** Skeletons match the real row height, image boxes set `aspect-ratio` or `width`/`height`, regions that swap states have a `min-height`, status lines reserve one line, and numbers use `font-variant-numeric: tabular-nums`. Use `scrollbar-gutter: stable` so a scrollbar appearing does not shift the page.
4. **Leave in two steps.** Fade the leaving element (about 120 ms, accelerating), then collapse its space (about 220 ms), then remove it from the DOM. Neighbors glide into place; nothing snaps.
5. **Enter in two steps.** Open the space (collapse in), then fade the content in. Insert at the position the item will keep; do not insert at the end and then sort.
6. **Move focus before removing.** If the focused element is leaving, focus its successor, its predecessor or the opener first. Focus must never fall to `<body>`.
7. **Delay and hold indicators.** Show a spinner or "Refreshing…" only if the work takes longer than about 300 ms, and once shown keep it for about 500 ms. A fast answer shows no indicator at all.
8. **One motion language.** Use the same durations and easing tokens everywhere. Small, frequent changes are fast; larger spatial changes are slightly slower; nothing routine exceeds about 500 ms.
9. **Interruptible.** A transition reversed halfway starts from its current value. The DOM and the accessibility tree reflect the destination state immediately; only the visual catches up.
10. **Reduced motion keeps meaning.** Under `prefers-reduced-motion: reduce`, replace movement with an instant change or a short fade. Order, focus and announcements are unchanged.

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

Define these once, as CSS custom properties, and use them everywhere.

```css
:root {
  --d-quick: 120ms;   /* opacity, color, small feedback */
  --d-move: 220ms;    /* size and position of one element */
  --d-large: 320ms;   /* panels, sheets, page-level changes */
  --ease-out: cubic-bezier(.2, 0, 0, 1);   /* entering, settling (Material 3 "standard") */
  --ease-in: cubic-bezier(.3, 0, 1, 1);    /* leaving */
}
@media (prefers-reduced-motion: reduce) { :root { --d-quick: 0ms; --d-move: 0ms; --d-large: 0ms } }
```

Animate `opacity` and `transform` where you can; they skip layout. Animating size (`grid-template-rows`, `height`) costs layout, so keep it to the one element that is entering or leaving, never a whole list.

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

**Act when the animation ends, never on a timer of the same length.** A 90 ms fade and a 90 ms `setTimeout` race: on a busy frame the timer wins and the content changes while it is still visible. Wait for the animation itself, with a timer only as a longer fallback:

```js
el.classList.add('swapping')                                  // opacity: 0 over 90 ms
await Promise.all(el.getAnimations().map(a => a.finished)).catch(() => {})
change(); el.classList.remove('swapping')
```

**Swap states without moving what follows:** stack the states (skeleton, list, empty, error) in one region with a reserved `min-height`. Absolutely position the overlays. Fade the `[hidden]` ones:

```css
.region { position: relative; min-height: calc(var(--row) * 3.5) }
.state { position: absolute; inset: 0; transition: opacity var(--d-quick) var(--ease-out) }
.state[hidden] { display: grid; opacity: 0; visibility: hidden; pointer-events: none }
```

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
- run with reduced motion
- run with a response that is empty and with one that fails

`assets/examples/stable-list/` is a worked example: a page and its script that pass these checks.
