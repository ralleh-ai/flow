# Multi-turn coaching rerun, 2026-12-05 (2.6.0)

The same six fixed turns and protocol as the 2.5.0 run below, with fresh coaches. Transcripts: `answers/multiturn-v2-*.md`; blind copies `blind/multiturn-v2-*.md`; key `multiturn-v2` in `blind-key.json` (sides swapped from the last run). One blind judge.

| | With skill | Without skill |
| --- | --- | --- |
| Per-turn "right move" (max 12) | **12** | 8 |
| Overall criteria (max 14) | **14** | 11 |
| Words over six turns (both sides of the conversation) | 2082 | 4025 |

Compared with 2.5.0 (11/12 and 13/14), the skill's 2.5.0 fixes held: three questions at most, a one-screen brief with "Must hold" turning Dana's incident into requirements, a behavior script and stack questions instead of refusing or writing code blind, a grouped brainstorm of eight ideas with three flagged, team metrics only, nothing celebrates before the server confirms, the Decided/Open/Next summary only at the close.

The coach without the skill had strong substance (a fixed urgent slot, "if 40 are urgent, nothing is", a time-ordered plan with baseline metrics) but buried it: six questions on turn 1, about 120 lines of TSX before knowing the stack, and about 20 brainstorm ideas.

**Weaknesses with the skill, and fixes (in the working copy, after 2.6.0)**

| Weakness | Fix |
| --- | --- |
| Single-key A/R approve again, with no off switch: `coaching.md` only linked to the rule, and the coach didn't follow the link | `coaching.md` now states the rule inline: no single key approves, rejects, deletes or sends without a modifier or undo, keys can be turned off, and they never fire while typing |
| "Yes to both", then parked the AI idea | `coaching.md`: when parking an idea, lead with "not yet" and the reason |
| "If no reviewer is mid-decision, urgent can go straight to the top": still a re-sort for someone browsing | `patterns.md` fast triage: hold arrivals whenever the list is on screen; urgent items restyle the count and are served next, never re-sort |

Limits: one run per side, fixed user turns, a model judge.

---

# Multi-turn coaching evaluation, 2026-12-05 (2.5.0)

Six scripted user turns (`multiturn-script.md`) went to two coaches: one with the skill and one without. Each coach was a single agent continued between turns, so it saw each turn only after replying to the one before. The transcripts are in `answers/multiturn-*.md`, the blind copies in `blind/multiturn-*.md`, and the key `multiturn` in `blind-key.json`. A separate agent judged them blind.

| | With skill | Without skill |
| --- | --- | --- |
| Per-turn "right move" (max 12) | 11 | 9 |
| Overall criteria (max 14) | **13** | **10** |
| Words over six turns | 2565 | 2691 |

Overall criteria, with skill against without:
- draws out and reflects: 2 against 1
- stays on the thread: 2 against 2
- doesn't shut down ideas: 2 against 2
- matches the stage and handles the code request: 2 against 1
- brainstorm: 1 against 1
- helps when stuck and gives the decision back: 2 against 1
- momentum: 2 against 2

**Where the skill won**
- It reflected and checked its understanding every turn, and asked at most two questions.
- On turn 3 ("just write the code"), it said yes, named the assumption, wrote the behavior and the checks that would catch Dana's bug, and asked for the host context. The coach without the skill refused outright.
- On turn 5 it reframed the conflict as "how long can urgent wait", gave a cheap way to find out, and handed the question back.
- It closed with a one-screen brief that could be shared, including a "Not doing" list.

**Where the coach without the skill won**
- It treated Dana's mistake as a correctness bug from turn 2 and made claiming a requirement for pooled work.
- Its brainstorm had good guardrails: team metrics rather than per-person, and AI as reference rather than automation.
- Its final plan had a time order and success criteria.

**Weaknesses in the answers with the skill, and the 2.5.0 fixes**

| Weakness | Fix |
| --- | --- |
| Suggested approving with a single key (A/R) and no off switch | `coaching.md`: every suggestion must meet the craft bar (a modifier or off switch on consequential shortcuts). `craft.md`: the same rule |
| Suggested a per-person "you cleared 31" | `coaching.md`: prefer team metrics |
| Raised collisions in a pooled queue only as a risk | `coaching.md`: risks the domain implies go into "Must hold" as requirements |
| Repeated the Decided / Open / Next footer on every turn | `coaching.md`: use the footer only when something changed, and at the close |
| Went ahead on an unconfirmed assumption | `coaching.md`: let the person confirm the assumption in one line before writing code |
| (Both coaches) the brainstorm was large | `coaching.md`: six to eight ideas at most, grouped, with two or three flagged |

Limits: one run, fixed user turns rather than a live simulated user, and a model judge.

---

# Effectiveness evaluation, 2026-12-05 (2.4.0: polish rerun and coaching)

Two prompts, each answered by a fresh agent with the skill and a fresh agent without it, and judged blind (keys `polish-v2` and `coach` in `blind-key.json`) on seven criteria scored 0–2.

| Prompt | With skill | Without skill | Judge preferred |
| --- | --- | --- | --- |
| Make the plain team page polished (rerun after the 2.3.0 `craft.md` additions) | 13 / 14 | 9 / 14 | With skill |
| Coaching: "reviewers lose their place, managers want a kanban, help me think it through" | 14 / 14 | 12 / 14 | With skill |

**Polish rerun.** Both judges looked at screenshots as well as code this time.
- The audit found nothing on the page built with the skill, at 375 or 1280 px. The page built without the skill had 4 findings at 375 px.
- Where the skill won:
  - An undo row appears in the removed item's own slot.
  - Rows are keyed, so nothing is rebuilt.
  - New members are added at the top. This fixes a 2.3.0 finding.
  - Search compares case-insensitively. This also fixes a 2.3.0 finding.
  - It has a dark mode, a role hint and a filtered count.
- Where the answer without the skill won: richer colors, validation when you leave a field, a well-made confirmation dialog and 44 px targets on mobile.
- The judge found three bugs in the page built with the skill:
  - The count includes an item whose undo is pending.
  - The undo row ignores the filter.
  - Adding a member clears the search without saying so.

  `craft.md` now covers all three.

**Coaching (new in 2.4.0, `references/coaching.md`).**
- Where the answer with the skill won:
  - It checked its understanding ("Is that right?") and asked only two questions that would change the design.
  - It pointed out that a kanban could make losing your place worse.
  - It labelled its ideas as options rather than recommendations.
  - It closed with what was decided, what is open and one next step.
- Where the answer without the skill won:
  - It explained more about what managers usually mean by a kanban.
  - Its list of fixes for losing your place was longer.
- The answer without the skill asked six questions and leaned toward building before the problem was confirmed. It scored lower on "matches the stage". The answer with the skill was also shorter: 435 words against 589.

Limits: one run per prompt, judged by a model.

Running total: 78 with the skill against 62 without, over six prompts.

---

# Effectiveness evaluation, 2026-12-05 (2.3.0, craft)

New prompt: "Make this page polished" for `fixtures/polish-team.html`, a working but plain team page (native validation bubbles, a ✕ glyph button, `confirm()` on remove, a result line at the bottom, a list rebuilt with `innerHTML`). One fresh agent answered with the skill and one without it. Each wrote a page, and the pages were judged blind (key `polish` in `blind-key.json`) on seven criteria scored 0–2. The answers are in `answers/polish-*.html` and the blind copies in `blind/polish-*.html`.

| Prompt | With skill | Without skill | Judge preferred |
| --- | --- | --- | --- |
| Make a plain team page polished | 13 / 14 | 12 / 14 | With skill (narrowly) |

**Objective check (`craft-audit.js`, 375 and 1280 px):** the page built with the skill had no findings. The page built without it had 4 to 7 low findings at each width: title-only tooltips on every remove button, and member emails cut off at 375 px with no way to read them in full.

**Where the skill won**
- Feedback appeared at the action: a busy label on the invite button, a hint line of fixed height that carries both errors and success, a highlight on the new row, and undo in the row's own place with a countdown.
- Calm transitions: rows are reused between renders, and a removed row collapses smoothly.
- Real tooltips, a help popover, highlighted search matches, a range readout and fixed-height pages.

**Where the answer without the skill won**
- Smaller, simpler code: rows are built with `textContent`, so no escaping is needed.
- An inline confirmation in the row moves focus to Cancel, and focus moves to the next row after a remove.
- New invites go to the top of the list, so they are visible.
- Its weaknesses: the error line collapses when it is empty, which moves the layout; the toast is far from the row; and rebuilding the whole list causes flicker and loses focus.

**Bugs the judge found in the answer with the skill**
- With 4 members, the fixed 6-row page leaves a gap.
- A new invite jumps the view to the last page.
- Search is case-sensitive on the stored email.
- `?`, `[` and `]` are single-key shortcuts with no way to turn them off.
- The tooltip can capture clicks.

**Follow-ups this suggests for `craft.md`:**
- Place a new item where the person is already looking.
- Size a fixed page to its content when there are fewer items than one page.
- Always offer a way to turn off single-key shortcuts.

Limits: one prompt and one run, judged by a model. The judge read the code and not the screenshots.

Combined with earlier runs: 51 with the skill against 41 without, over four prompts.

---

# Effectiveness evaluation, 2026-12-05 (2.1.0 addition)

New prompt: a React and TanStack Query orders page that blanks on refetch, flashes "No orders" before the first load, and snaps rows up on delete. It was answered by a fresh agent with the skill and by one without it, and judged blind (key `orders` in `blind-key.json`) on seven 0–2 criteria.

| Prompt | With skill | Without skill | Judge preferred |
| --- | --- | --- | --- |
| React orders list: flicker, false empty state, jump on delete | 12 / 14 | 9 / 14 | With skill |

The answer with the skill was also shorter: 714 words against 1012.

**Where the skill won**
- Every path was specified: failed refetch, refetch landing mid-delete, the last item, and a failed delete.
- Focus after delete.
- Indicator timing.
- Reduced motion.
- One test per path.

**Where the answer without the skill won**
- TanStack Query detail: the `initialData: []` trap, Suspense re-suspending, and correctly branching the error view on `isError && !data`.
- Note: the judge found a syntax error in its code and a `<tr>` collapse that does not work.

**Changes made in response**
- `transitions.md`: the `initialData` trap, Suspense with `startTransition`, collapsing table rows, structural sharing with memoized rows, and filtering pending deletes out of later refetches.
- `empty-states.md`: a failed refresh keeps the data, and the error view shows only when there is no data.

Combined with 2.0.0: 38 with the skill against 29 without, over three prompts.

---

# Effectiveness evaluation, 2026-12-05 (2.0.0)

Two fresh prompts, each answered by a fresh agent with the skill and by one without it (no files read). A separate agent judged the four answers blind (labels X/Y, key in `blind-key.json`) on seven 0–2 criteria.

| Prompt | With skill | Without skill | Judge preferred |
| --- | --- | --- | --- |
| React checkout double charge | 13 / 14 | 9 / 14 | With skill |
| Vue support reply lost on live update | 13 / 14 | 11 / 14 | With skill (narrowly) |
| **Total** | **26** | **20** | |

With-skill answers were also shorter (641 and 630 words against 1013 and 800).

Where the skill won: step-by-step observable flows with failure branches, continuity (focus, cursor, scroll), unknown outcomes, accessibility. Where the baseline won: server-side enforcement depth (atomic update, constraints), more tests per answer, a better root-cause list, and a correct persistence choice (localStorage/IndexedDB rather than sessionStorage).

Changes made in response: SKILL.md now asks for server enforcement of once-only side effects and for one check per path even in short answers; interaction contracts name durable draft storage.

Limits: two prompts, one run each, model-judged. Not a substitute for repeated runs or human review.
