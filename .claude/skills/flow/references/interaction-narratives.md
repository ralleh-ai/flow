# Interaction scripts: express, consume and verify flows

People describe behavior as a run-on sentence: "The user clicks the button, the button becomes inactive and displays a spinner, the form locks, the response returns, the spinner stops and fades, the inputs clear, and the view transitions to the list." Turn that sentence into an **interaction script**: a short structured flow that a person can read back, a developer can build from and a reviewer can check line by line. Use the same notation in both directions. When you explain how a feature behaves, or describe what existing code actually does, write a script too.

## Notation

```text
FLOW   <name: verb + object>
START  <named starting state: what is visible, enabled, focused, loaded>
1  <actor> <event> <target>                 trigger: user, system, timer or remote
   ? <guard>                                 only when the trigger is acted on
   → <target>: <observable change>          changes on one beat happen together
   → then <target>: <change> (<timing>)     "then" means after the previous line
   ⇢ <side effect>                          request, write, timer or subscription started
   ◎ focus → <target> · announce "<text>"   focus move and assistive announcement
2  ...
2a <alternative trigger at beat 2>           failure, timeout or cancel branch
*  <event that can arrive at any beat>       double click, navigation, remote change
END    <resting state, where focus is, what persists>
```

ASCII forms are equivalent and easier to type: `->` for →, `~>` for ⇢ and `@` for ◎. Lines starting with `#` are comments. Save a script as a `.flow` file when it will be linted, diffed or kept beside tests; keep it outside the user's repository unless they ask for it there.

Write each change as something an observer can check: visible text, enabled or disabled state, an attribute, focus location, a URL, a network call or a timing. Use the label people see in `[brackets]` and the region by its visible name. Use one verb per change. Keep the beat numbers stable so a review can cite them ("beat 2a differs").

## Consume a narrative

1. **Split it into beats.** Each new trigger starts a beat. Phrases such as "and", "becomes" or "displays" add changes to the current beat. "Then", "after", "once" and "when it fades" make the change sequential.
2. **Name the trigger's actor.** "Response returns" is a system trigger, not a user action. Timers and remote events are separate actors.
3. **Turn vague verbs into observable states.** Use the table below. Ask only about choices that change behavior. Otherwise apply a reversible default and mark it `(assumed)`.
4. **Add the missing branches.** A narrative usually describes the success path only. Add at least failure, a repeated trigger while busy, and leaving during the wait. Add unknown outcome when the action has side effects. Mark each added branch `(added)` so the author can accept or strike it.
5. **Read it back.** Show the script with an "Open questions" list of at most three items. For a plain request, show it and proceed. For a build request, proceed on the marked assumptions.

| Narrative word | Choices that differ in behavior | Default when unstated |
| --- | --- | --- |
| button "inactive", "greyed out" | `disabled` (removed from tab order, focus is lost) or `aria-disabled="true"` (keeps focus, ignores activation) | `aria-disabled` while busy so focus stays on the button; the native `disabled` attribute for unavailable actions |
| "spinner", "loading" | Shown at once, or after a delay to avoid a flash; does the label change; does the width stay the same | Swap the icon inside the button, keep the button's width, label "Saving…", show after about 300 ms when the host has no standard |
| form "locks" | `readonly` (values stay selectable and submitted), `disabled` (values not submitted, focus is lost), `inert` or an overlay | `readonly` inputs plus `aria-busy="true"` on the form; the submit trigger guarded |
| "clears" | Every field, only the entered fields, or a reset to the defaults; before or after the success is shown | Reset to the defaults after confirmation, never on failure |
| "fades", "slides", "transitions" | Duration, easing, whether input works during it, the reduced-motion equivalent | The `--d-base` token from [transitions](transitions.md) (about 180 ms), input works on the destination, an instant change with reduced motion |
| "goes to", "shows the list" | Route change (Back works, URL changes) or a view swap within the same route | Follow the host. Name the focus target and the new item's highlight |
| "response returns" | Success, validation failure, server failure, timeout, offline, unknown | Spell out success and failure. Add timeout or unknown when a side effect could have committed |
| "shows an error" | Inline at the field, a summary, a toast; whether input is kept | Inline at the owning field plus a summary for several errors; input kept; focus on the first invalid field |

## Worked example

Narrative: *"The user clicks the button, the button becomes inactive and displays a spinner icon, the form locks, the response returns, the spinner stops and fades, the input elements clear, and the view transitions to the list display."*

```text
FLOW   Save a new contact
START  "New contact" form, fields valid, [Save] enabled, list not shown
1  user clicks [Save]
   → [Save]: aria-disabled, spinner replaces icon, label "Saving…", width unchanged
   → form: inputs readonly, aria-busy="true"
   ⇢ POST /contacts with the entered values (one request)
2  system: response 201 with the new contact id
   → [Save]: spinner stops, then fades out (150 ms)
   → then form: inputs reset to defaults, readonly removed
   → then view: list display, new contact row highlighted
   ◎ focus → new contact row · announce "Contact saved"
2a system: response 422 (added)
   → [Save]: enabled, spinner removed
   → form: unlocked, values kept, error shown at each invalid field
   ◎ focus → first invalid field
2b system: no response after 15 s or network lost (added)
   → status: "Couldn't confirm the save", [Check again] offered; values kept
   ⇢ the retry looks up the operation id before sending again
*  user clicks [Save] again during beat 1 → ignored, no second request (added)
*  user leaves the form during beat 1 → the request continues; the list shows the result on arrival (assumed)
END    list display, form reset, one new record
```

Open questions: Is the save a route change, so that Back returns to an empty form? Should a failed save keep the spinner position or show the error near [Save]?

## Tooling

`scripts/flow-script.mjs` (Node 20+, no dependencies, reads files only) turns a `.flow` file into the artifacts below:

| Command | Output |
| --- | --- |
| `node scripts/flow-script.mjs lint <file>` | Structure errors, vague words such as "inactive" or "locks", missing failure branch, missing any-time event, missing focus line |
| `. lint <file> --settled` | Also fails on unresolved `(added)` or `(assumed)` markers, a filled `OPEN` comment, or a `RENDER` reference outside `START`, `END` and the file's beats |
| `. readback <file>` | Plain words for each beat and any-time event, including which main beat a branch replaces |
| `. revdiff <old.flow> <new.flow>` | Added, removed and changed beats, keyed by beat ID. Reordering simultaneous lines does not count as a change |
| `. mermaid <file...>` | One `stateDiagram-v2` with distinct state IDs for each flow. Any-time events appear as notes because the script may not name their source state |
| `… checklist <file>` | The reviewer table: one row per observable line, with how to observe it |
| `… skeleton <file>` | A Playwright test outline, one test per path, with TODOs to adapt to the host's runner |
| `… events <file>` | Proposed analytics event names per beat |
| `… diff <file> <trace.json> [--path 1,2a]` | Candidate verdicts for one path, matched against a recorded `flowTrace` ([verification](verification.md)) |

A complete worked example lives in `assets/examples/save-contact/`: `save-contact.flow` and `page.html`, which implements it. Open the page through any local server or a test route, record it with `scripts/flow-trace.js`, and diff the trace against the script.

## Produce artifacts from one script

| Artifact | How to derive it | Use when |
| --- | --- | --- |
| Plain readback | One sentence per beat in the user's words | Confirming intent with a non-technical author |
| State model | The START, each beat's resting state and END become states; triggers become events; `?` guards stay guards | Building the owner; checking for impossible combinations such as "readonly and idle" |
| Mermaid `stateDiagram-v2` or `sequenceDiagram` | States and events; or actors (user, UI, server) and messages | Documentation or several actors. Optional, not a substitute for the script |
| Verification checklist | One row per `→`, `⇢` and `◎` line: expected, how to observe, observed, verdict | Reviewing an implementation or a pull request |
| Tests | One test per beat path (1→2, 1→2a, 1→2b, each `*`), written in the host's existing test runner | The host already has component or browser tests |
| Given/When/Then | START → Given; each trigger → When; each change → Then or And | The team writes acceptance criteria or Gherkin features |
| Analytics event names | One event per beat: `<flow>.<trigger>`, `<flow>.confirmed`, `<flow>.failed` | The host already tracks product analytics |

Check timing claims with tolerance ("fades within 300 ms"), not frame-exact values. A "then" line is verified by order: the inputs must not clear before the confirmation.

Test sketch, only when the host already uses Playwright (translate the same steps for Testing Library, Cypress or the native framework):

```js
await page.getByRole('button', { name: 'Save' }).click()
await expect(page.getByRole('button', { name: 'Saving…' })).toHaveAttribute('aria-disabled', 'true')
await expect(page.getByRole('form', { name: 'New contact' })).toHaveAttribute('aria-busy', 'true')
await expect(page.getByLabel('Name')).not.toBeEditable()
await respond(201)                                    // fixture controls the response
await expect(page.getByRole('row', { name: /Ada Lovelace/ })).toBeFocused()
expect(requests.filter(r => r.method() === 'POST')).toHaveLength(1)
```

## Verify an implementation against a script

1. Hold the trigger that matters, such as a delayed or failed response, with the host's existing mock layer or a fixture.
2. Record what happens with the read-only recorder `scripts/flow-trace.js` ([verification](verification.md)), or by observation. Walk each beat. Mark each line **Observed**, **Differs** (with what actually happened), **Not observable** (no visible evidence exists, which is itself a finding) or **Untested** (with the reason).
3. To explain existing code, derive its script from the code first, then compare it with the intended script line by line. Lead with the first difference that a user would notice.

```text
Beat  Line                               Verdict     Evidence
1     [Save] aria-disabled while busy    Differs     native disabled; focus moved to <body>
1     one POST                           Observed    1 request in the network log
2     inputs reset after confirmation    Differs     reset before the response; lost on 422
2a    values kept on 422                 Untested    no 422 fixture in the host mocks
```

Report the differences in impact order, using the beat numbers so the author can locate each one in the script.
