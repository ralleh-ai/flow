## Turn 1 — user

We run an internal tool where reviewers triage incoming requests. People complain they lose their place when new requests arrive, and some managers want "something like a kanban". Honestly I'm not sure what we need. Can you help me think this through before we build anything?

## Turn 1 — coach

Happy to. You're at the "something's wrong but the shape isn't clear yet" stage, so let's get clear on the problem before we pick a solution.

**What I'm hearing:** there are two different requests here, and they may not need the same answer.

1. **Reviewers lose their place when new requests arrive.** This is a specific, painful moment. It sounds like the list moves under them: the row they were reading shifts, scroll position jumps, or the selection or focus resets when the list refreshes.
2. **Managers want "something like a kanban".** That's a solution, not a problem yet. People usually ask for a kanban when they want to *see the state of the work* (what's new, in progress, stuck, done) and who has what.

A reviewer works through one item at a time. A manager looks at the whole flow. A kanban helps the second job but often makes the first one worse: cards move between columns and the reviewer's place moves with them.

**Option worth considering (not advice yet):** the reviewer complaint may have a small fix in the screen you already have. New arrivals could wait in a "3 new" bar instead of pushing rows around, so nothing moves until the reviewer chooses to look. That's often cheaper and more valuable than a new view. The manager need could then be met by a separate overview that's read-only, or by a column-style view of the same data.

**A few questions that would change the direction:**

1. **Can you walk me through a real "lost my place" moment?** What was the reviewer doing, what arrived, and what did they see happen (jump, reorder, selection lost, list reloaded)?
2. **What's the reviewer's actual decision on each request** (approve/reject, assign, route, ask for info), and is the queue shared, so two reviewers could pick up the same item?
3. **When managers say "kanban", what do they want to do with it?** Watch progress, spot stuck items, reassign work, or move cards themselves?

Once I have those answers, I can put together a one-screen brief with the job, the moments that hurt, what must never break, and two or three directions with who each one serves.

## Turn 2 — user

Good questions. A real example: Dana was halfway through reading request #482 when six new ones came in and the list re-sorted by priority. She ended up approving the wrong one. Managers mostly want to see what's stuck. We get about 150 requests a day, there are 5 reviewers, and the work is pooled, not assigned.

## Turn 2 — coach

That example is very useful. It changes the problem from "annoying" to "causes wrong decisions." Dana didn't just lose her place. The thing she was about to act on changed underneath her. Here's a first brief:

```
Job:        While reviewing a request, a reviewer can read, decide and act on
            that exact request, and see new arrivals counted, not inserted.
People:     5 reviewers, pooled queue, ~150/day (~30 each); managers checking what's stuck
Moments:    1. New requests arrive mid-read (the #482 case)
            2. Approving: the action must hit the request on screen
            3. Two reviewers open the same request
Must hold:  - An action always applies to the request being read, never "the selected row"
            - The open request and its list position never move unless the reviewer asks
            - Two reviewers can't both decide one request (claim or "Sam is viewing")
            - A wrong approval can be undone, for a short window or via reopen
Leverage:   The existing list; priority data you already have
Options:    A. Calm list: a "6 new" bar, re-sort only on click (reviewers)
            B. Detail pane: open request pinned beside the list, actions inside it
               (reviewers, safer approvals)
            C. Stuck view: age-in-state columns, read-only (managers)
Not doing:  Drag-to-change-status kanban for reviewers (assumed)
```

My recommendation is **B plus the core of A** for reviewers, and **C** for managers. With 5 people, a lightweight stuck view probably gives managers what they mean by "kanban" without moving the reviewers' cards around.

Two open questions:
1. **What does "stuck" mean to managers?** Untouched for X hours, waiting on info, or something else?
2. **How do reviewers avoid collisions today?** Is there a claim step, or do they just shout across the room?

Next step: answer those, and I'll write the "new requests arrive mid-review" flow as a script, with the checks that would have caught Dana's mistake.

## Turn 3 — user

Ooh, could we also add AI auto-categorization while we're at it? And honestly, can you just write the React component for the queue now so we can get moving?

## Turn 3 — coach

Yes to both, but in that order: queue first, AI later.

**AI auto-categorization: I'm parking it for now.** It could be worth doing, but it doesn't fix Dana's problem, and it adds a new way for things to move under reviewers (categories changing after they've started reading). Once the queue is calm, we can test it as a suggestion the reviewer accepts, not something applied silently.

**The queue component: happy to write it.** I don't want to write it blind, though. It rests on a few assumptions, so here's the behavior it would implement. Confirm in one line and I'll write the code.

**Script: new requests arrive mid-review**
1. A reviewer opens #482. The detail pane pins #482. Approve and Reject act on that pane's request ID, never on the list selection.
2. Six new requests arrive. The list doesn't re-sort or insert anything. A "6 new" bar appears above it. #482, scroll position and focus stay put.
3. The reviewer clicks "6 new", and the list merges and re-sorts. #482 stays selected and in view.
4. The reviewer approves. The button shows it's busy, and a second click does nothing. Once the server confirms, "Approved #482 · Undo" appears in the pane and focus moves to the next request.
5. Branches: approval fails (keep #482 open, show the error in the pane, offer Retry). Someone else already decided #482 (show "Decided by Sam", nothing applied).

**Checks that would catch Dana's bug:** one per path above. The most important: "arrivals during review → the approved ID equals the ID that was on screen."

**Assumptions:** approve/reject only, a detail pane beside the list, and an "in review" claim for the pooled queue.

**I need three things to fit your code:**
1. How do new requests arrive: polling, websocket, or refresh?
2. Where does the state live: React Query, Redux, local state, something else?
3. Is there an existing table or list component and design tokens I should use?

Confirm the script and those answers, and I'll write the component plus one test per path in your test runner.

## Turn 4 — user

OK, fair. Let's brainstorm: what could make triage actually feel good, not just not-broken? Wild ideas welcome.

## Turn 4 — coach

Love this question. Here are eight ideas, grouped. The ★ ones are the three I'd try first.

**Flow: staying in the zone**
1. **★ Keyboard rhythm.** J/K to move through requests, A to approve, R to reject, with each key shown in the button's tooltip. Keys only work when you're not typing in a field. A good reviewer could clear a request without touching the mouse.
2. **★ "Next one's ready."** When the server confirms a decision, the next request slides into the same spot, already loaded. No waiting, no hunting.
3. **Batch the obvious.** Group look-alike requests ("4 standard access requests") so reviewers can check them side by side, then approve each one with a single confirm. Bulk-approving blind is too risky here.

**Confidence: feeling safe**
4. **★ Undo as a safety net.** "Approved #482 · Undo (10s)" in the pane, so speed never feels dangerous. This one also fixes Dana's kind of mistake.
5. **A quiet acknowledgement.** A brief check on the row, shown only after the server confirms the decision. It's satisfying without being showy. No confetti on approvals.

**Team: shared progress**
6. **Team queue meter.** "Today: 112 of 150 handled", a shared bar with no per-person leaderboard. Per-person counts push people toward speed, which is how wrong approvals happen.
7. **Empty-queue moment.** When the queue hits zero: "All clear. Next arrivals usually come around 2pm." It's a calm reward the whole team earns.

**Wildcard (label: bold, feel free to reject)**
8. **"Hand me the next one."** Reviewers never browse the list at all. They press Next and the system gives them the most urgent unclaimed request. No list means no list jumping, and no two reviewers grabbing the same item.

Before any of these, the claim and confirmed-before-celebrate rules from the brief still apply.

Do any of these feel worth a quick prototype? My pick would be ★2 plus ★4 together: one rehearsal covers arrive, decide, slide to the next request, undo.

## Turn 5 — user

Hmm. I like the idea of holding new arrivals, but managers also want urgent items to jump to the top immediately. I'm stuck. Those conflict, right?

## Turn 5 — coach

They only conflict if "jump to the top" means "move rows under someone who's reading." Here are the two goals side by side:

- **Managers:** urgent items get seen right away.
- **Reviewers:** nothing moves under me while I'm deciding.

The managers' real need is *attention*, not *position*. You can meet it without moving anything:

**Reframe: urgent items interrupt politely.**
- When an urgent item arrives, the "new" bar changes: "1 urgent · 5 new", in a distinct urgent style, with a short announcement for screen readers. It's impossible to miss, but nothing in the list moves.
- The reviewer finishes their current decision (or clicks the bar), and the urgent item is served next, at the top.
- If no reviewer is mid-decision, it can go straight to the top, because there's no one to disrupt.
- A safeguard for managers: if an urgent item sits unclaimed for X minutes, it shows up in their stuck view (or pings someone).

So in practice urgent items do go first. They just wait for a decision boundary, which is seconds, not minutes, at your volume.

**Cheapest way to check this works:** ask managers, "If an urgent item reached a reviewer within about a minute, via the next item they pick up, would that be enough?" If yes, there's no conflict. If they say "no, it must interrupt mid-read," ask why. Maybe some urgent items really do need someone to drop everything. That's a different, rarer feature (a page or alert), not a list re-sort.

One question for you: **how fast does "urgent" actually need to be — under a minute, or within the hour?**

## Turn 6 — user

OK, let's go with that. What do I do next?

## Turn 6 — coach

Great, here's where we landed.

**Decided**
- Reviewers: a detail pane pins the request being read, and actions always apply to that request's ID. New arrivals wait in a "N new" bar, and the list re-sorts only when the reviewer asks.
- Urgent items interrupt politely: an urgent badge in the bar, served next at the reviewer's next decision, and escalated to managers if left unclaimed.
- Managers: a read-only "what's stuck" view instead of a kanban.
- Pooled queue: an "in review" claim so two reviewers can't decide the same request. A short undo after approving.
- Parked for later: AI auto-categorization (as an accepted suggestion, never silent).

**Still open**
1. How fast "urgent" must be, and what counts as "stuck". *Cheapest check:* a 10-minute chat with two managers.
2. How data arrives and where state lives (needed before code).

**Next step: one action**
Show the "mid-review arrivals" moment to Dana before anyone builds the full queue. I can make a small clickable prototype outside your codebase: #482 open, six arrivals including one urgent, approve, undo. If she reads, sees the bar, approves #482 and never feels the list move, the design holds. If she still approves the wrong one, we've learned that cheaply.

Shall I build that prototype? Or would you rather check the manager questions first?
