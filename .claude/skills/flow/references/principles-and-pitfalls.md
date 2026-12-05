# Principles, thresholds and dead ends

Use this reference to justify a design decision with an established principle, to set a measurable threshold, or to audit a flow for dead ends. Each principle is written as a check that can be run. Numbers and standards change: look up the current version before quoting one in a deliverable, using [resources](resources.md).

## Foundational principles as checks

| Principle (source) | Check it by |
| --- | --- |
| Visibility of system status (Nielsen, 10 usability heuristics, 1994) | Every beat of the script has a visible change within 0.1 s of its trigger, and no wait goes unexplained |
| User control and freedom (Nielsen) | Every state in the script has an exit: cancel, undo, back or close. See the dead-end audit below |
| Error prevention, then recovery (Nielsen) | Invalid actions are prevented or explained before they are committed; after a failure the input is kept and the fix is one step away |
| Recognition over recall (Nielsen) | Returning to a scene shows the selection, draft and filters as they were left; nothing must be remembered |
| Signifiers, feedback, mapping and constraints (Norman, *The Design of Everyday Things*, 2013) | A new user can say what each control will do before using it. Hold a cheap prediction test |
| Gulfs of execution and evaluation (Norman) | Time how long it takes to find the action (execution) and to know that it worked (evaluation). Both should be short |
| Direct manipulation (Shneiderman, 1983) | The object is visible, actions are physical or labeled, effects are immediate and reversible |
| Fitts's law (Fitts, 1954) | Frequent and urgent targets are large and close to where the pointer or thumb already is. Destructive targets are not next to frequent ones |
| Hick–Hyman law (Hick, 1952; Hyman, 1953) | Decision time grows with the number of choices: group, order by frequency and disclose progressively |
| Doherty threshold (Doherty and Thadani, IBM, 1982) | Responses under about 400 ms keep people in flow. Above that, show progress or make the wait productive |
| Statecharts (Harel, 1987) | Mutually exclusive states are modeled as one value; parallel regions such as playback and editing are modeled separately |
| Progressive disclosure (Nielsen and others) | Advanced controls are available but not presented first; the path to them is visible |
| Conservation of complexity (Tesler) | Complexity removed from the interface is handled by the system, not pushed back onto the user as an error later |
| Jakob's law (Nielsen) | Standard controls behave as they do elsewhere: links navigate, buttons act, Escape closes, Back goes back |

## Timing thresholds

| Threshold | Source | Use |
| --- | --- | --- |
| 0.1 s | Miller, 1968; Card, Moran and Newell, 1983; Nielsen, 1993 | Feels instantaneous. Acknowledge every input within this time, even when the result takes longer |
| 1 s | Same | Flow of thought is kept. Beyond this, show that work is happening |
| 10 s | Same | Attention limit. Beyond this, show measured progress, allow cancel, and let the person do something else |
| 200 ms / 500 ms | Interaction to Next Paint (INP), web.dev Core Web Vitals | At the 75th percentile of real visits, ≤ 200 ms is good and > 500 ms is poor |
| 16.7 ms / 8.3 ms | 60 Hz and 120 Hz displays | The frame budget for continuous motion such as dragging, scrubbing or scrolling effects |
| 100–500 ms | Material Design and Apple HIG motion guidance | Typical UI transition durations: smaller and more frequent changes are faster; avoid motion longer than about 500 ms for routine actions |
| 300 ms delay | Common practice | Delay a loading indicator so fast responses do not flash; once shown, keep it visible for about 500 ms to avoid flicker |
| 5 s and up | WCAG 2.2.1 Timing Adjustable; 2.2.2 Pause, Stop, Hide | Any time limit must be adjustable or extendable; moving or auto-updating content lasting over 5 s needs pause, stop or hide |

## Motion principles

Use the principles of traditional animation (Thomas and Johnston, *The Illusion of Life*, 1981) with restraint. Each motion must locate an origin, explain a change or confirm a decision.

- **Easing (slow in, slow out):** decelerate elements that enter, accelerate those that leave, and never use a linear ease on spatial movement.
- **Anticipation:** hint before a consequence, such as a hover preview of where a drop will land.
- **Follow-through and overlapping action:** stagger related items slightly; never delay the item the person is acting on.
- **Staging:** move one thing at a time when meaning depends on noticing it.
- **Arcs and continuity:** an element moves from where it was to where it lands, so the eye can follow it (shared-element transitions).
- **Interruptibility:** a transition reversed halfway starts from its current position, not from its end. Input aims at the destination state immediately.
- **Reduced motion:** honor `prefers-reduced-motion` by replacing movement with a fade or an instant change, without losing meaning (WCAG 2.3.3 Animation from Interactions).

## Accessibility criteria that govern interaction

WCAG 2.2 success criteria most often involved in dynamic UI. Read the "Understanding" document of each before claiming conformance.

| Criterion | Level | What it requires of an interaction |
| --- | --- | --- |
| 2.1.1 Keyboard; 2.1.2 No Keyboard Trap | A | Every action works by keyboard, and focus can always leave a component |
| 2.2.1 Timing Adjustable | A | Time limits can be turned off, adjusted or extended |
| 2.2.2 Pause, Stop, Hide | A | Moving, blinking, scrolling or auto-updating content can be paused |
| 2.3.3 Animation from Interactions | AAA | Motion triggered by interaction can be disabled |
| 2.4.3 Focus Order; 2.4.7 Focus Visible | A, AA | Focus follows meaning and is always visible |
| 2.4.11 Focus Not Obscured (Minimum) | AA | Sticky headers, toasts and drawers do not completely hide the focused element |
| 2.5.1 Pointer Gestures | A | Multipoint or path gestures have a single-pointer alternative |
| 2.5.2 Pointer Cancellation | A | Actions run on the up-event and can be aborted by moving away |
| 2.5.7 Dragging Movements | AA | Anything done by dragging can be done without dragging |
| 2.5.8 Target Size (Minimum) | AA | Targets are at least 24 × 24 CSS px, or have equivalent spacing |
| 3.2.1 On Focus; 3.2.2 On Input | A | Focusing or changing a value does not unexpectedly change context |
| 3.3.1 Error Identification; 3.3.3 Error Suggestion | A, AA | Errors are described in text, with a way to correct them |
| 3.3.7 Redundant Entry | A | Information already entered in the process is not requested again |
| 4.1.2 Name, Role, Value | A | Custom controls expose their state, such as expanded, pressed or busy |
| 4.1.3 Status Messages | AA | Results such as "Saved" or "3 results" are announced without moving focus |

Platform guidance sets larger targets than WCAG's minimum: 44 × 44 pt in Apple's Human Interface Guidelines and 48 × 48 dp in Material Design.

## Lessons from the Flash era

Rich Flash sites of 1998–2010 made the web interactive and also catalogued its dead ends; Nielsen's "Flash: 99% Bad" (2000) named many of them, and Macromedia later published usability guidance in response. Single-page apps, canvas-rendered UIs, scroll-driven storytelling and heavily animated product pages repeat the same failures. Check for each:

| Flash-era failure | Modern form | Check |
| --- | --- | --- |
| Splash intro before content | Entrance animations, loading theatre, forced onboarding | Content and the primary action are usable before or during any intro; skip is immediate and remembered |
| Back button left the whole site | SPA views without history entries; modals that eat Back | Every meaningful view has a URL; Back undoes navigation, not data |
| No deep links or bookmarks | State held only in memory | Reload and a shared link reproduce the meaningful view: selection, filters, tab |
| Custom scrollbars and controls | Scroll-jacking, custom selects, canvas buttons | Native scroll, find-in-page, zoom, text selection and right-click still work |
| "Mystery meat" navigation (Vincent Flanders) | Icon-only toolbars revealed on hover | Every control has a visible label or a tooltip reachable by keyboard and touch |
| Text as images; nothing indexable | Text drawn on canvas | Text is real text: searchable, selectable, translatable, readable by assistive technology |
| Preloader without progress | Spinner with no estimate | Long loads show measured progress or the steps remaining, and can be cancelled |
| Sound that started on its own | Autoplaying video or audio | Media starts only on a user gesture, or starts muted with visible controls |
| Everything animated | Decorative motion everywhere | Turn motion off: is the interface still understandable? |

## Phone and touch principles

- **Reach:** most phone use is one-handed or cradled (Hoober, 2013). Put frequent actions in the bottom half; put destructive actions out of easy accidental reach.
- **Targets:** follow platform sizes, keep 8 px or more between targets, and extend the hit area beyond small visuals.
- **Gestures are accelerators, not the only path.** Every swipe, long press or pinch has a visible button alternative. Avoid edge swipes that collide with the operating system's back or home gestures.
- **The soft keyboard covers half the screen.** Keep the focused field and its submit action visible; do not place sticky footers over inputs. Use the `dvh` and `svh` viewport units and the visual viewport.
- **Safe areas:** respect notches and home indicators with `env(safe-area-inset-*)`.
- **Interruption is normal:** calls, app switches, lock screens and backgrounding pause timers and media. On return, restore the exact place and re-check any pending request.
- **Network is unreliable:** design for offline, slow and flapping connections. Queue writes or say clearly that they were not sent.
- **Hover does not exist.** Anything revealed on hover needs a tap or focus equivalent. Test with `(hover: none)` and `(pointer: coarse)`.
- **Orientation and split screen:** the stage can change size mid-task. Keep the object and draft.
- **Haptics and sound** confirm; they never carry information alone.

## Dead-end audit

A dead end is any state the person cannot leave, understand or recover from. Walk every state in the interaction script and answer five questions. A "no" is a finding.

| Question | Typical failure |
| --- | --- |
| **Forward:** is the next action visible and enabled, or is it clear why not? | Disabled Submit with no explanation |
| **Back:** can they return to the previous state without losing work? | Back clears a form; closing a dialog discards edits silently |
| **Out:** can they abandon the task from here? Escape, close, cancel, navigate away | Modal with no close; wizard with no exit; trapped focus |
| **Status:** can they tell what is happening and what happened? | Endless spinner; silent failure; success shown before confirmation |
| **Recovery:** after an error, timeout or interruption, is there a next step that keeps their input? | Session expired and the draft was lost; "Something went wrong" with no action |

Also check the empty state (zero items, zero results, no permission), the end state (last item, final step, list exhausted) and the first-run state. Each needs a way forward.
