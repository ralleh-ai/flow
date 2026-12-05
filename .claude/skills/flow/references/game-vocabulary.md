# Game engine vocabulary for interface work

Game developers have names and tested techniques for problems that interfaces share: responsive input, interruptible animation, state that outlives a screen, and never leaving a player stuck. Use this reference to translate a request that uses game language ("make it feel juicy", "add coyote time", "it needs a pause menu"), or to borrow a proven technique. Translate it into the skill's terms and plain web primitives. Never import a game engine, physics library or animation runtime for interface work unless the host already uses one.

## Structure: scenes, states and loops

| Game term | Meaning in a game | Interface equivalent | Web primitive or practice |
| --- | --- | --- | --- |
| Scene / level | A self-contained arrangement of objects with its own setup and teardown | A *scene* in this skill: one activity's arrangement of the stage | A route, view or panel component with explicit mount and cleanup |
| Scene manager / scene stack (pushdown automaton) | Pushes a pause menu over gameplay, pops back to exactly where play was | Dialog, drawer and drill-down stack; Back pops one level | History entries for meaningful levels; `<dialog>`, `inert` on the background; restore focus on pop |
| Finite state machine | An entity is in exactly one state: idle, running, jumping | One phase value per owner: idle, submitting, succeeded, failed | A discriminated union or status enum; guards on transitions |
| Hierarchical state machine / statechart | States nest and run in parallel regions | Playback continues while the editor changes view | Separate owners for regions with different lifetimes |
| Game loop / tick / update | A fixed rhythm of input → update → render | Event → state transition → render | The framework's render cycle; `requestAnimationFrame` only for continuous visuals |
| Fixed timestep, delta time | Simulation advances by elapsed time, not by frames | Animation and timers use elapsed time; nothing depends on frame rate | CSS transitions, the Web Animations API, `performance.now()` |
| Frame budget | 16.7 ms at 60 Hz, 8.3 ms at 120 Hz | Continuous interactions must not drop frames | Measure with the Performance panel and long animation frames |
| Update vs render separation | Logic never draws; drawing never changes state | State transitions are pure; the DOM reflects state | Pure reducers or stores; no state changes inside render |
| Entity–component system | Data in components, behavior in systems | Domain records separate from presentation state | Keep geometry, selection and zoom out of domain records |
| Spawn / despawn, lifecycle hooks | Objects created and destroyed with cleanup | Mount and unmount; release listeners, timers, streams, media | `AbortController` for listeners and fetches; effect cleanup |
| Object pooling | Reuse objects instead of allocating | Virtualized lists, reused nodes | The host's virtualization library, only after measuring |
| Dirty flag | Recompute only what changed | Memoization; batched layout reads and writes | Avoid layout thrashing: read, then write |
| Event bus / message queue | Systems communicate through events | Arrivals held in a queue until the person opts in | The host's store or custom events; a visible "3 new" control |
| Command pattern | Every action is an object that can be replayed or undone | Undo and redo; the same command from drag, keyboard and menu | One command handler per intent, called from every input path |
| Save point / checkpoint / autosave | Progress survives failure and quitting | Drafts, autosave, resumable uploads | Persist drafts locally or on the server; restore on return |
| Replay / determinism | Record inputs and a seed to reproduce a run exactly | Reproduce a bug from an event log | Named moments with seeded fixtures; recorded traces ([verification](verification.md)) |

## Input: making controls feel responsive

| Game term | Meaning | Interface equivalent | Caution |
| --- | --- | --- | --- |
| Input buffering | A press shortly before an action becomes possible is remembered and executed when it is | Keystrokes typed during a short transition land in the destination field | Buffer only harmless input; never buffer a destructive action |
| Coyote time / grace window | A jump still works a few frames after leaving the ledge | Hover intent: a submenu stays open while the pointer travels diagonally toward it (the "safe triangle"); a toast stays while the pointer is over it | Keep windows short (100–300 ms) and invisible |
| Invulnerability frames (i-frames) | A brief window after being hit where further hits are ignored | Ignore a repeated trigger while a submission is pending | Guard in the state owner, not only by disabling the button |
| Cooldown | An ability cannot be reused until a timer elapses | Rate-limited actions such as resending a code | Show the remaining time; announce when it becomes available |
| Dead zone | Small stick movements are ignored | A drag starts only after a movement threshold, which separates tap from drag | About 4–8 px for pointer, more for touch |
| Hitbox larger than sprite | Collision area differs from the drawing | The touch target is larger than the visible icon | Extend with padding or a pseudo-element; meet target-size minimums |
| Aim assist / snapping | Targeting gently corrects toward valid targets | Magnetic snapping to grid lines, slots or valid drop zones | Show the snap target before release; allow precise placement with a modifier or keyboard |
| Telegraphing | An enemy signals an attack before it lands | Preview the consequence before commit: hover shows where an item will drop or what will be deleted | The preview must match the result exactly |
| Rebindable controls | Players can change their key assignments | Keyboard shortcuts that can be remapped or turned off (WCAG 2.1.4 Character Key Shortcuts) | Follow the shortcut rule in [the craft bar](craft.md#tooltips-and-help) |

## Feel: feedback and juice

"Juice" (Jonasson and Purho, "Juice it or lose it", 2012) and game feel (Swink, *Game Feel*, 2008) describe the extra feedback that makes an action feel physical. In interfaces it must stay proportional to the importance of the event.

| Game technique | Interface use | Proportion |
| --- | --- | --- |
| Instant acknowledgement (sound, flash, recoil) | Pressed state within 0.1 s; the button changes in place | Always |
| Easing curves, springs | Natural entry and exit; drag release settles with a short spring | Routine; CSS `linear()` can approximate a spring without a library |
| Hit-stop (a brief freeze on impact) | A short pause on a confirmed result before the view moves on, so the change is noticed | Rare; under 150 ms |
| Screen shake | Shake a field on a rejected password | Sparingly; replace with a color and text change under reduced motion |
| Particles, celebration | A completed milestone, not every save | Rare and skippable |
| Squash and stretch | Drag handles or pull-to-refresh that respond to force | Subtle; never distort text |
| Number tick-up | A count animates from old to new value | Only when the change itself matters; announce the final value once |

To tune feel constants such as a grace window, drag threshold, settle duration or shake distance, declare them as `--tune-` custom properties in a prototype and inject `scripts/tune-panel.js`: it adds live sliders so people judge the values by feel, and copies the chosen CSS. Use it in prototypes outside the user's project.

## Information display

| Game term | Interface equivalent |
| --- | --- |
| HUD (heads-up display) | Persistent status: a toolbar, save indicator or connection state that never covers the object |
| Diegetic UI (status on the object itself) | The spinner inside the button that was pressed; the progress bar on the uploading item |
| Minimap | An overview beside the detail: a document outline, scroll markers, a timeline overview |
| Fog of war | Progressive disclosure: reveal options as they become relevant |
| Level of detail (LOD) | Semantic zoom: month → day → event; dense and comfortable layouts |
| Camera follow with dead zone | Auto-scroll that follows new content only while the person is at the end; it stops when they scroll up and offers "Jump to latest" |
| Quest log / objectives | A task list or notification tray with a way to jump to each item |
| Inventory slots | Drop targets with visible valid and invalid states, and a non-drag "Move to…" alternative |

## Never stuck: lessons from game design

- **Pause is always available.** Escape or an equivalent always reaches a safe place where nothing is lost.
- **Fail forward.** After a failure the player retries from a checkpoint, not from the start: keep input and position after any error.
- **Teach by doing (first-time user experience).** Introduce one mechanic at a time in a safe context; empty states can teach the first action.
- **Assist modes.** Difficulty and accessibility options (see the Game Accessibility Guidelines and the Xbox Accessibility Guidelines) map to reduced motion, extended timeouts, larger targets and alternative inputs.
- **Soft locks are bugs.** A state with no valid move is the game term for a dead end. Use the dead-end audit in [principles and pitfalls](principles-and-pitfalls.md).

Further reading: [Game Programming Patterns](https://gameprogrammingpatterns.com/) (state, command, observer, event queue, game loop, object pool, dirty flag), [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/), [Xbox Accessibility Guidelines](https://learn.microsoft.com/en-us/gaming/accessibility/guidelines), [Game UI Database](https://www.gameuidatabase.com/).
