## Turn 1 — user

We run an internal tool where reviewers triage incoming requests. People complain they lose their place when new requests arrive, and some managers want 'something like a kanban'. Honestly I'm not sure what we need. Can you help me think this through before we build anything?

## Turn 1 — coach

Yes, and holding off on building is the right call. Those two asks sound related, but they're probably two different problems.

**1. "Losing my place" is a reviewer problem.** It usually means the list changes under the reviewer while they're working. New items push rows down, the scroll position or selection jumps, or the item they had open moves. The usual fix isn't a new layout. It's to stop changing the list on its own:
- Hold new arrivals behind a "3 new requests" bar and add them only when the reviewer clicks it, the way an email inbox does.
- Keep the selected item and the scroll position fixed when data refreshes.
- Show which items the reviewer has already looked at.
- Consider a split pane, with the list on the left and the open request on the right, so the reviewer never leaves the list.

**2. "Something like a kanban" is usually a manager problem.** Managers want to see the whole flow: what's waiting, what's stuck, who has what. A board answers that well. It's a poor tool for triaging one item at a time, though. Cards are hard to scan quickly, and dragging is slow next to "open, decide, next." Before you build a board, ask managers what question they're trying to answer. Often a status summary or a list grouped or filtered by status answers it better than a draggable board.

**What I'd want to know before we pick a direction:**
1. What does triage actually involve? Is it a quick accept, reject, or route, or a longer review? How many requests per reviewer per day?
2. Is "lose my place" about scroll position, selection, or knowing what's still left to do? Watching a reviewer for 10 minutes would settle this.
3. Are the stages real and fixed, like New, In review, Waiting, Done, or would the columns be made up for the board?
4. Do managers move items, or only watch them?
5. Do several reviewers work the same queue? If so, assignment and claiming may matter more than layout.

My guess, which your answers might change: give reviewers a steady inbox-style queue with held-back new arrivals and a detail pane. Give managers a separate read-only view by status, rather than one screen that tries to serve both. Which of those questions can you answer now?

## Turn 2 — user

Good questions. A real example: Dana was halfway through reading request #482 when six new ones came in and the list re-sorted by priority. She ended up approving the wrong one. Managers mostly want to see what's stuck. We get about 150 requests a day, there are 5 reviewers, and the work is pooled, not assigned.

## Turn 2 — coach

That example changes the priority. This isn't a comfort issue anymore. Approving the wrong request is a correctness bug, and it should be fixed before any layout work.

**1. Fix first: an action must apply to the item the reviewer is looking at.** Something in the tool ties "Approve" to a position in the list, or to whatever is selected after a re-sort, instead of to request #482 itself. Whatever the UI looks like later:
- Every approve or reject should carry the request ID the reviewer had open, and the server should act on that ID only.
- The confirmation or result should name the request ("Approved #482: Vendor access for Acme"), so a mix-up is visible right away.
- Add a short undo if approvals can't be reversed easily.
Can you find out exactly how Dana approved? A button in the row, a keyboard shortcut on the selected row, or a button in a detail view? That tells us where the mix-up happens.

**2. Stop the list from moving while someone works.** New arrivals and priority re-sorts should wait behind a "6 new, re-sort" bar that the reviewer applies when they're ready. The open request and the selected row never move on their own. With about 30 requests per reviewer per day, this costs almost nothing in speed.

**3. Pooled work with 5 reviewers needs claiming.** With a shared queue, two people can open the same request, and both may act on it. When someone opens a request, mark it "Dana is reviewing" for everyone else. Release the claim after a timeout or when she moves on. Then the default view can be "unclaimed, by priority," and that also makes it clear where each reviewer left off.

**4. "What's stuck" doesn't need a kanban.** Managers want to know which requests are aging and why. A simple view does that: requests sorted by time waiting, with their status (unclaimed, claimed but idle, waiting on requester) and a threshold highlight such as "over 24h." Counts per status across the top give the overview a board would. A draggable board would mostly add a way to move items by accident. You could offer a board later as a read-only layout if managers still ask for it.

**Suggested order:** (1) bind actions to the request ID and name the request in the confirmation, (2) freeze the list and hold new arrivals behind the bar, (3) claiming, (4) the "stuck" view for managers.

Two things I'd still like to know. What counts as "stuck" for you, in time and in which states? And do requests ever wait on someone outside the team?

## Turn 3 — user

Ooh, could we also add AI auto-categorization while we're at it? And honestly, can you just write the React component for the queue now so we can get moving?

## Turn 3 — coach

On both of these, I'd hold off for now. Here's why, and what I'd do instead.

**AI auto-categorization: maybe later, not "while we're at it."** It doesn't touch either problem you described: wrong approvals and stuck requests. Adding it now also makes the queue more unstable, because a category that appears or changes after a request arrives is one more thing that can move rows under Dana. Before you scope it, answer one question: what would a category be used for? Sorting the queue, sending requests to specialists, or reporting? If there's a real use, start with suggestions the reviewer confirms, applied only when the request arrives and never re-applied to items already in the list. Avoid categories that change sorting or routing on their own. Revisit it after the queue is stable.

**The React component: not quite yet, and not from me in this session.** I'm not writing code here. Starting with the component would also skip the part that caused Dana's mistake. The wrong approval almost certainly comes from how actions bind to requests, both in the API and in state, not from how the list looks. A new component built on the same action path could repeat the bug. What will help you move fast is a short spec your team can build from. I can draft it next. It would cover:
- **Action contract:** approve or reject sends the request ID and the version the reviewer saw. The server rejects stale or claimed-by-someone-else requests, and the confirmation names the request.
- **Queue state:** the visible order is frozen. Incoming items and re-sorts are buffered behind a "N new, re-sort" bar. Selection is tracked by ID, never by index.
- **Claiming:** claim when a reviewer opens a request, release after a timeout or when they move on, and show other reviewers who holds it.
- **States to design:** empty queue, a request claimed by someone else, a request that changed while open, a failed action, and undo.
- **Acceptance test:** "Six new high-priority requests arrive while #482 is open; approving acts on #482 and nothing else moves."

With that spec, the component takes a day or two, and you can test it against Dana's exact scenario.

Should I write the spec? And has anyone found out how Dana triggered the approval: a row button, a shortcut, or the detail view?

## Turn 4 — user

OK, fair. Let's brainstorm: what could make triage actually feel good, not just not-broken? Wild ideas welcome.

## Turn 4 — coach

Fun question. Here are ideas from safe to wild. I've marked the ones I'd actually test first.

**Flow and focus**
- **Focus mode (test first).** One request fills the screen, with approve, reject, and "next" on the keyboard. The queue becomes a counter, like "12 left in your pull," instead of a moving list. Nothing can shift under you because you only see one thing.
- **Pull a batch.** Click "Give me 5" to claim five requests, work through them, and get a short "done, 5 cleared" moment. That gives reviewers a finish line in a pooled queue.
- **Quick re-entry.** After an interruption, a "you were on #482, 3 new since" line takes you straight back.

**Confidence**
- **Say what's about to happen.** The approve button reads "Approve #482 (Acme vendor access)." It's slower to read, but it would have caught Dana's mistake.
- **Undo window instead of confirm dialogs.** Approvals stay pending for 10 seconds with an undo, so reviewers can move fast without fear.
- **Similar past decisions.** Show "3 similar requests were approved last month," with links. This also covers part of the AI idea, but as reference, not automation.

**Team feel in a pooled queue**
- **Light presence.** Small avatars show who is in which request, so it feels like working in a shared room and collisions are visible.
- **Hand-off notes.** "Looked at this, needs finance input." A stuck request then carries its reason, which is exactly what managers want.
- **End-of-day pulse.** "Team cleared 148 of 150, oldest waiting 6h." Celebrate the team, not individuals, so it doesn't turn into speed pressure.

**Wild ones**
- **Triage by swiping.** A card stack with a short decision summary for very simple requests. It might be great for the easy 60% and wrong for the rest.
- **Ambient queue health.** A small indicator in the header shifts from calm to busy as the backlog ages, so nobody has to check the list to know.
- **Pair triage hour.** Two reviewers work through the gnarly ones together, live, once a week. It's a process idea, not a feature, but it may beat any UI.
- **"Why is this stuck" auto-summary.** When a request passes 24h, the system writes a one-line reason from its history. That's a better use of AI than categorization, because it serves the manager question directly.

**Guardrails for all of these:** no item moves under the reviewer, every action names its target, and no individual leaderboards.

If I had to pick three to prototype, I'd choose focus mode with keyboard flow, the undo window, and hand-off notes. Together they cover speed, safety, and the "what's stuck" question. Want to dig into one of them, or should I check these against what reviewers actually say they want?

## Turn 5 — user

Hmm. I like the idea of holding new arrivals, but managers also want urgent items to jump to the top immediately. I'm stuck. Those conflict, right?

## Turn 5 — coach

They only conflict if "jump to the top" means "move the list under someone's cursor." Managers want urgent items to be seen and handled right away. Reviewers need the item they're working on to stay put. You can give both: urgent items get noticed immediately, but nothing gets inserted into the list someone is reading.

**How it works:**
- **A separate urgent lane.** Urgent requests appear in a pinned strip above the queue, or in a banner like "1 urgent: #497 Payroll access." The strip appears in a reserved slot, so it doesn't push rows down, and it's red only when it has something in it. The regular list never re-sorts on its own.
- **Interrupt at a safe point, not mid-action.** If a reviewer is in a request, the urgent notice waits until they finish or for a few seconds, never right as they press Approve. Optionally, add a sound or badge for reviewers who aren't looking.
- **Claiming handles the pool.** One urgent item doesn't need five people to drop what they're doing. The first person to claim it takes it, and the banner disappears for everyone else. If nobody claims it within, say, 5 minutes, escalate to a manager.
- **Managers see the timing.** In the "stuck" view, urgent items show "arrived 2m ago, claimed by Sam at 3m." That proves "immediately" is happening, which is what managers really care about.

**What I'd pin down with managers:**
1. What counts as urgent, and who decides? Is it a field the requester sets, a rule, or a manager flag? If 30% of requests are "urgent," the lane loses its meaning.
2. What does "immediately" mean in minutes? "Claimed within 5 minutes" is something you can design for and measure. "At the top" isn't.
3. Should urgent items ever interrupt someone mid-review, or is "next thing you see" enough?

A useful way to put it to managers: "Urgent items will never wait in the list. They get their own lane and an alert, and we'll show you how fast they get claimed." That usually lands better than arguing about sort order.

Want me to sketch the urgent lane's states (empty, one item, several, claimed, unclaimed past the time limit) as part of the spec?

## Turn 6 — user

OK, let's go with that. What do I do next?

## Turn 6 — coach

Here's a concrete sequence. Each step is small and unblocks the next.

**This week**
1. **Find out how Dana's wrong approval happened.** Spend 30 minutes with her and an engineer reproducing it: which button or shortcut she used, and what the client sent to the server. This is the only step that fixes a live risk, so it comes first.
2. **Ship the safety fix on its own.** Approve and reject send the request ID the reviewer had open. The server acts only on that ID, and the confirmation names the request. This is small, needs no redesign, and you can release it before anything else changes.
3. **Get two answers from managers.** What counts as urgent, and what "immediately" means in minutes, for example "claimed within 5 minutes." Also ask what "stuck" means: how long, and in which states. Write the answers down. They become your rules.

**Next 1–2 weeks**
4. **Write the one-page spec** (I can draft it with you). It should cover the frozen list with the "N new" bar, the urgent lane and its states, claiming and release, the confirmation and undo, and the acceptance test: "Six new requests, including one urgent, arrive while #482 is open. Approving acts on #482, nothing in the list moves, and the urgent item shows in the lane."
5. **Make a quick prototype and test it with 2–3 reviewers,** using a clickable mock or a feature-flagged build. Recreate Dana's scenario live and see whether anyone loses their place or hesitates.
6. **Build the queue changes** behind a flag and roll them out to one or two reviewers first.

**After that**
7. **Build the managers' "stuck" view.** Sort by time waiting, show status and the claim holder, and show urgent claim times. Show it to managers and check whether it answers their question before anyone mentions a kanban again.
8. **Look at the backlog of nice-to-haves** (focus mode, hand-off notes, AI summaries of stuck items) once you have a couple of weeks of data.

**How you'll know it worked:** no wrong-target approvals, urgent items claimed within your agreed time, and reviewers no longer mentioning losing their place. A two-question check-in with the team after two weeks is enough.

Want me to draft the spec from step 4 now, so it's ready when the manager answers come in?
