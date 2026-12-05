# Verify, trace and diagnose

Use this reference to gather evidence that an interface behaves as its interaction script says: to review it, find out what it actually does, reproduce a timing defect, automate the checks, or follow a flow in production. Prefer observing from outside the product: browser tools, test harnesses and this skill's scripts need no project changes. Add instrumentation to product code only when the user asks, and then through the host's existing logging or analytics.

## Evidence levels

Label the artifact and its limitations. A storyboard can establish intent. A deterministic state test observes the owner. Browser automation can establish DOM behavior, focus, geometry and certain inputs. Human review can judge legibility, composition, perceived continuity and comprehension. Physical hardware and assistive-technology checks cover behaviors that emulation cannot establish. A synthetic run cannot confirm a provider, real latency or a release.

## The loop

1. **Script** the intended flow ([interaction scripts](interaction-narratives.md)) and run `node scripts/flow-script.mjs lint <file>`.
2. **Hold** the moment that matters: delay, fail or reorder the response; freeze the clock; pause the animation.
3. **Record** what happened with a trace.
4. **Compare** the trace with the script, beat by beat: `node scripts/flow-script.mjs diff <file.flow> <trace.json> --path 1,2a`. Order matters as much as presence: "then" lines must appear after their predecessors. The diff gives candidate verdicts; confirm each Not found and every "Check by hand" line yourself.
5. **Check stability** of the same trace: `node scripts/flow-script.mjs stability <trace.json>` reports rebuilt containers, flicker and remounts, flashes and blinks, text flicker, false empty states, jumps (with the elements that moved), lost focus and announcement bursts. It ignores changes the person caused, such as typing a filter, and exits 2 on any high-severity issue. Record under 4× CPU throttling and a slow response, because fast machines hide flashes. Fixes are in [transitions](transitions.md).
6. **Check the finish** where it bears on the question. Inspect the affected state at the host failure width. Use the [craft bar](craft.md) for a broad pass. Verify findings before assigning severity.
7. **Fix** the first difference a user would notice, then replay the same moment.

## Compare two revisions

1. Identify the baseline and candidate. Use the same script path, fixture, viewport, input and mocked response sequence. Start each run clean at the same named moment.
2. Record both runs. Use the existing diff against the same script and check stability for each trace. Confirm candidate mismatches with a targeted assertion or direct inspection. Treat timing as meaningful when it changes the experience or breaches an agreed budget.
3. Report the first meaningful divergence, its visible consequence and the evidence on both sides. Compare recovery before judging equivalent outcomes. Both builds can end with the same confirmation even when the candidate erased the draft after the first failed attempt.
4. Verify each claim at its boundary. A click, request and confirmation establish a browser sequence. Exactly one persisted record after retry requires evidence from the write boundary, such as a fixture store, server audit or integration assertion. Name the missing observation whenever it affects the conclusion.

## Two passes

**Before building:** restate the job, named object, interruption and return. Choose a cheap disproving test. Identify official/project constraints and existing capability owners. When alternatives are open, compare how each changes the user's work. Resolve only ambiguity that affects the experiment.

**After building:** walk the interaction script beat by beat and mark each line Observed, Differs, Not observable or Untested, as described in [interaction scripts](interaction-narratives.md), using the trace and diff below. Run the exact interaction and its failure path. Gather observed values, compare with the predictions and fix the first meaningful deviation. Repeat the relevant test after the correction. Record skipped paths explicitly. Use the host's full integration/release gates when delivering product changes.

| Dimension | What the reviewer actually does | Failure evidence |
| --- | --- | --- |
| Work and continuity | Start on a named object; edit; inspect unrelated arriving work; return | Wrong object, lost draft/caret, focus at document start, duplicate sessions, scroll reset |
| Truth and recovery | Delay A; act again; resolve B then A; disconnect/reconnect where relevant | Old state replaces new, premature success, double submit, hidden retry, unsupported claim |
| Composition and appearance | Inspect narrow/mid/wide stage sizes in the real shell (start at 360, 768 and 1280 px, as in [the craft bar](craft.md)), supported themes, long values, sparse and dense data | Clipped controls, misleading proximity, flicker, overlapping layers, content moving under the pointer |
| Input and access | Complete main path by keyboard; test single-tap alternative to drag, pointer cancellation, focus return, reduced motion and visible focus | Trap, hover-only affordance, gesture-only decision, switched context without focus or announcement |
| Resources and time | Inspect hot path, initial/lazy bytes, event/action latency, cleanup after repeated enter/exit | Additional listeners, duplicate playback, orphan stream, unbounded history, extra work per return |
| Host integration | Verify route/back, real adapter error cases, state ownership and project policies at the boundary to deployment | Prototype shortcut or fake transport enters production; fixture result presented as live |

For browser tests use role/name and the real user event where feasible. Notes from screenshots should name an observed property. Inspect frames during theme and scene changes as well as their endpoints; mismatched foreground and background timing can briefly make labels unreadable. Test keyboard and tap alternatives separately. Inspect 200% zoom, high text size, reduced motion, coarse pointer and hidden states when relevant. Record actual dimensions, browser family and OS. Prefer a small reproducible defect to a long generic checklist.

## Record a trace without touching the project

`scripts/flow-trace.js` in this skill is a read-only recorder. It notes inputs (never typed characters), focus moves and focus lost to `<body>`, state attributes (`disabled`, `aria-*` states, `hidden`, `inert`, `readonly`, `open`), dialogs and rows added or removed, live-region announcements, CSS transitions and animations, fetch and XHR requests with status, slow interactions (≥ 100 ms to next paint), unexpected layout shifts, and `performance.mark` calls.

| Where | How |
| --- | --- |
| Playwright test or script | `await page.addInitScript({ path: '<skill>/scripts/flow-trace.js' })` before `goto`; afterwards `await page.evaluate(() => flowTrace.summary())` |
| Browser MCP or the client's browser tool | Evaluate the file's contents in the page, act, then evaluate `flowTrace.summary()` |
| DevTools by hand | Paste into the console or save as a Snippet; act; run `flowTrace.summary()` |

It also records label text changes on controls, `data-state` attributes and focus inside open shadow roots. Set `window.flowTraceOptions = { redact: true }` before injection to replace row and announcement text with its length when a trace will be shared; URL query values are hidden by default. It cannot see closed shadow roots, iframes (inject into each frame), canvas drawing or request methods.

`flowTrace.summary(['state', 'focus'])` filters by kind. `flowTrace.mark('beat 2')` adds a note. `flowTrace.clear()` starts over; `flowTrace.stop()` detaches. A trace of a Save flow reads:

```text
   109 ms  input    button "Save"  click (mouse)
   109 ms  state    button "Save"  aria-disabled=true
   109 ms  state    form "New contact"  aria-busy=true
   109 ms  network  /contacts  fetch 201 done +18 ms
   348 ms  motion   span#spin  transitionend opacity 150 ms
   373 ms  focus    li "Ada"  focus
   373 ms  tree     li "Ada"  + in ul "Contacts"
   373 ms  announce status#status  "Contact saved"
```

Save `flowTrace.entries` as JSON for `flow-script.mjs diff`. Each line maps onto a script line. A script line with no matching trace line is either a defect or **Not observable**: the interface gives no evidence that it happened, which is a finding in itself.

## Hold time, network and motion

| Need | Technique |
| --- | --- |
| Hold a response until the test decides | Playwright `page.route(url, async route => { await released; await route.fulfill(...) })`; MSW handlers with an awaited promise, or `delay('infinite')` |
| Deliver responses out of order | Hold two routes, release the newer first |
| Fail or time out | `route.fulfill({ status: 422 })`, `route.abort('timedout')`, `route.abort('internetdisconnected')`; DevTools Network request blocking |
| Control timers and dates | Playwright `page.clock.install()` then `runFor` or `fastForward`; fake timers in Vitest or Jest for unit tests |
| Slow the device | DevTools CPU throttling (4× or 6×) and network presets; Playwright with CDP `Emulation.setCPUThrottlingRate` |
| Inspect mid-transition | DevTools Animations panel at 10 % or 25 % speed; or in a test `document.getAnimations().forEach(a => { a.pause(); a.currentTime = 75 })`, then screenshot or sample contrast |
| Emulate preferences | `page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark', forcedColors: 'active' })`; DevTools Rendering panel |
| Touch and mobile | Playwright `hasTouch` and `isMobile` contexts; device emulation; test `pointercancel` by starting a drag and scrolling |

## Find who changed something

- **DOM change breakpoints:** in DevTools Elements, right-click a node → Break on → attribute modifications or subtree modifications. The debugger stops in the code that disabled the button or removed the row.
- **Event listener breakpoints:** Sources → Event Listener Breakpoints → for example `click` or `focus`.
- **Console utilities (Chrome):** `getEventListeners($0)` lists listeners on the selected element; `monitorEvents($0, ['focus', 'blur'])` logs events; `$0` is the selected element.
- **Live expression:** add `document.activeElement` to watch focus move.
- **Tab order:** Firefox Accessibility panel → Show Tabbing Order; Chrome's full accessibility tree view.
- **Layout shifts and repaints:** Rendering → Layout Shift Regions and Paint flashing.
- **Slow interactions:** Performance panel recording, its Interactions track, and long animation frame entries, which name the script that blocked the frame.
- **State libraries:** use the devtools the host already has, such as Redux DevTools, Vue Devtools or an XState inspector, to step through transitions.

## Automate checks from the script

- **One test per path** through the script (1→2, 1→2a, each `*`), named by beat, in the host's runner ([integration](integration.md)). `node scripts/flow-script.mjs skeleton <file>` writes a Playwright outline to adapt; `checklist` writes the manual review table.
- **Assert order**, not only presence: compare indexes in the trace, or `expect.poll` for each step in sequence.
- **Accessibility snapshots:** Playwright `toMatchAriaSnapshot` captures roles, names and states for a moment; a diff shows what changed in the accessible tree.
- **Visual snapshots per moment and width:** `toHaveScreenshot` at 360, 768 and 1280 px, light and dark, motion reduced; mask volatile content.
- **Automated accessibility scans:** axe-core through the host's existing integration, or an axe MCP server if connected. Scans find missing names and contrast; they cannot judge flows.
- **Transition coverage:** list every state and event pair from the script; each must be exercised by at least one test. Every state must have an exit (the dead-end audit in [principles and pitfalls](principles-and-pitfalls.md)).
- **Monkey and race testing:** repeat triggers rapidly, interleave two flows, deliver responses in every order for the two slowest requests. Property-based testing fits when the host already has a library for it.
- **Repeated enter and exit:** open and close the scene 20 times and check that listeners, timers and requests do not accumulate (Memory panel, `getEventListeners`, request count).

## Track flows in production

Only through what the host already has: its analytics, error tracking, real-user monitoring or session replay. Never add a vendor for this skill.

- **Name events after beats**: `save_contact.submit`, `save_contact.confirmed`, `save_contact.failed{status}`; `node scripts/flow-script.mjs events <file>` proposes names. The funnel between them shows where people drop out.
- **Breadcrumbs:** add the same names to error-tracking breadcrumbs so a crash report shows the flow up to the failure.
- **Interaction latency:** report INP with attribution if the host measures Core Web Vitals; it names the slow interaction's target.
- **Dead and rage clicks**, if session replay exists, point at controls that look actionable but are not, or at waits with no feedback.
- **Unknown outcomes:** count `Outcome unknown` and reconciliation results; duplicates indicate a missing idempotency key.
- **Privacy:** record event names, durations and statuses, never typed content or personal data. Follow the host's consent rules.

## Report: the evidence receipt

For the bundled examples, the Node checks named in the skill entry point cover the example state owners and the workbench server. Browser and loader probes used to author the skill live with its source repository, not in the installed skill. Write evidence files to the scratchpad or a temporary directory, never to the user's repository.

- **Surface and question** — name the user, activity, fixture and assumption.
- **Script** — the intended interaction script, or a reference to it, with assumed and added lines marked.
- **Trace** — the recorded `flowTrace.summary()` excerpt or test output that supports each verdict.
- **Observed** — per beat: action, expected outcome, actual outcome, verdict and how it was checked.
- **Correction** — failure, source of error, fix and rerun when applicable.
- **Cost** — measured numbers, method, sample size and units when performance is at issue.
- **Open** — proof that needs another environment or an actual user.
- **Handoff** — one command/address to revisit the exact state and one direct next action.

Attach the trace excerpt for each finding, the command or test that reproduces it, and the environment: browser and version, operating system, viewport, throttling and preferences. Say which observations came from automation and which from a person.

## Holdout prompts for future versions

Pick a fresh brief before teaching the expected answer. Give a new session only the skill and the raw task. Keep the evaluator's scoring notes private until the response is frozen. Score from observable output on six criteria (0 absent, 1 generic, 2 concrete): activity/fit, flow precision (observable lines, branches added and marked), continuity, truth/recovery, inclusive responsive composition, and reproducible proof. Also check that nothing was written to the host project unless product work was requested. A solution that invents a successful outcome, loses the user's work, or omits an explicit user constraint requires revision regardless of total. A fresh reviewer is helpful when available; identify who performed the review.

- A translator compares two readings of a line while new submissions arrive. The same passage must be easy to find again.
- A curator scans rare-book labels and sometimes gets two conflicting identifications. Design the smallest useful review surface.
- A team uses a plain settings page for one independent preference. The owner requests an audit only.
- A product owner writes: "User drags a card to Done, it snaps in, the count updates, a toast offers Undo for five seconds." Produce the script and the checks a reviewer would run.

These are prompts, not regression assertions. Select the criteria relevant to the scope. A brief requesting only discussion should produce only discussion.

## Delivery checklist

Select the checks that apply to the requested deliverable:

- Test the exact point of return: edit in the middle of a word, interrupt, resume and type. For derived views, edit the source after a run and check that the old trace stays tied to its revision.
- Inspect the narrow, middle and wide stage, including clipping, overlays, wrapping, target sizes and focus order. Exercise reduced motion, keyboard and touch where relevant. Open the real renderer when one is available.
- Check each visible success against its source of truth. Reconcile ambiguous mutations before repeating them. Keep input after failure. Give people a way out of every wait.
- Before stating browser support, a standard's requirement or a library API as fact, look it up and cite the source and date ([resources](resources.md)).
- Close with the single experiment that would most reduce the remaining uncertainty.
