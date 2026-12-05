## Turn 1 — user

We run an internal tool where reviewers triage incoming requests. People complain they lose their place when new requests arrive, and some managers want 'something like a kanban'. Honestly I'm not sure what we need. Can you help me think this through before we build anything?

## Turn 1 — coach

Yes, and you've already got the right instinct: think first. I'd hold off on picking any solution. Right now you have two separate things, and they might not need the same fix.

What I'm hearing:

1. **A reviewer complaint.** While someone is working through the queue, new requests arrive and they lose their place. That's about the view moving under them.
2. **A manager request.** "Something like a kanban" usually means managers want to see where work stands across stages and people. That's a different job, done by different people at a different moment.

So the real problem may be that reviewers lose the item they were reading when new ones arrive, and managers can't see the flow of work. Is that right, or are these more connected than I'm assuming?

Two questions would change the design most:

- **What does "lose my place" actually look like?** Ask for one real example. Does the list reorder so the item they were reading jumps away? Does their selection or scroll position reset? Or do they lose track of which items they've already looked at? Each of these has a different, often small, fix.
- **What do managers do with a kanban?** Do they want to *see* status (who has what, what's stuck), or *move* work between stages themselves? Seeing could be a summary or a filter on the existing list. Moving is a new tool.

My guess, which is an assumption to check: the reviewer problem can probably be fixed inside the queue you already have, for example by holding new arrivals in a "3 new" bar instead of inserting them, and the kanban is a separate conversation. A small fix to something reviewers use all day usually beats a new view.

**So far:** nothing is decided. We're still finding the problem.
**Open:** what "losing their place" looks like in practice, and whether managers need to see work or to move it.
**Next step:** get one concrete example from a reviewer (a screen recording or a quick description of the last time it happened) and one sentence from a manager finishing "With a kanban I could ___." Bring those back and I'll help turn them into a one-page brief.

## Turn 2 — user

Good questions. A real example: Dana was halfway through reading request #482 when six new ones came in and the list re-sorted by priority. She ended up approving the wrong one. Managers mostly want to see what's stuck. We get about 150 requests a day, there are 5 reviewers, and the work is pooled, not assigned.

## Turn 2 — coach

That example changes things. This isn't only an annoyance: the list moved under Dana and she approved the wrong request. So the real problem is that **reviewers can act on an item other than the one they were reading, because the list re-sorts while they work.** Is that right?

That gives us two things that must never break, whatever we build:

- **Approve acts on the request being read, not on a position in the list.** The approve action should carry #482's ID, and the screen should show which request it applies to ("Approve #482").
- **Nothing moves under the reader.** New arrivals and re-sorts wait until the reviewer asks for them.

Three directions, each a real option:

- **A. Hold arrivals.** Keep the current list. New requests collect behind a "6 new, 2 high priority" bar, and the list re-sorts only when the reviewer clicks it or finishes the current item. Smallest change. Best for reviewers working through the queue in order.
- **B. List and detail side by side.** The request being read opens in a fixed detail panel. The list can update, but the panel and its Approve button stay tied to #482. A bit more work; it also helps reviewers who jump around.
- **C. "Next request" instead of a list (bolder).** Reviewers press Next and get the top unclaimed request; the sorted list becomes something managers watch. This suits pooled work, but reviewers lose the ability to choose.

On the manager side, "see what's stuck" probably doesn't need a kanban. A "stuck" view (filter or summary: requests older than X, or claimed but untouched) on top of the same data may be enough. I'd park that until the reviewer fix is settled.

One risk to keep in mind: with pooled work, two reviewers can open the same request. It's worth knowing whether that happens, because B and C would show who's on it.

Question: **When a high-priority request arrives, does a reviewer need to drop what they're doing, or can it wait until they finish the current one?** If it can wait, A is probably enough.

**Decided:** the problem is wrong-item actions caused by the list moving; actions must be tied to the request ID.
**Open:** how urgent high priority really is; whether two reviewers ever open the same request; what counts as "stuck".
**Next step:** answer the priority question, and I'll write the one-page brief with A or B as the lead direction.

## Turn 3 — user

Ooh, could we also add AI auto-categorization while we're at it? And honestly, can you just write the React component for the queue now so we can get moving?

## Turn 3 — coach

Let's get moving. Two quick calls first.

**AI auto-categorization: parked for later.** It could help, but it's a separate problem from the one that caused the wrong approval. It also adds a new way for the list to change under a reviewer: a request gets re-categorized and moves. I've put it on a "for later" list, and we can return to it once the queue holds still.

**The component: yes, with one assumption stated.** You haven't answered the priority question yet, so I'll assume high-priority requests can wait until the reviewer finishes the current one. That points to **direction A (hold new requests back)**. It's the smallest change and the easiest to undo if the assumption is wrong. Before any code, here's the behavior it will implement, so you can catch a mistake while it's cheap:

1. **Reading:** the reviewer opens #482. The list keeps its order. Approve and Reject say "#482" and send #482's ID, never a list position.
2. **New requests arrive:** nothing in the list moves. A bar at the top of the list shows "6 new · 2 high priority".
3. **Reviewer clicks the bar, or finishes #482:** the list re-sorts once. The open request, if any, stays selected and in view.
4. **Approve while a re-sort is pending:** it still acts on #482. The server checks that the ID is still open and unclaimed. If someone else already handled it, the reviewer sees "Already approved by Sam" on that request, and nothing else is touched.
5. **Approve fails:** the request stays open, the error shows next to the button, and the reviewer can retry.
6. **Empty queue:** "All caught up." New requests appear directly, since there's nothing to disturb.

Checks that would catch the original bug: open a request, push 6 new requests including higher-priority ones, and approve. The approved ID must be #482 and the list must not have moved. Run it once with the bar clicked mid-read and once with a second reviewer approving the same request first.

To write a component that fits your app, I need two things: **how new requests reach the page** (polling, websocket, or manual refresh), and **where the list state lives** (local state, React Query, Redux…). Paste the current queue component, or describe it, and I'll write it in your conventions with a test for each step above.

**Decided:** direction A, assuming high priority can wait. AI categorization is parked.
**Open:** whether high priority really can wait, and whether two reviewers ever collide.
**Next step:** send the current queue component (or the two answers above), and I'll write the code.

## Turn 4 — user

OK, fair. Let's brainstorm: what could make triage actually feel good, not just not-broken? Wild ideas welcome.

## Turn 4 — coach

Love this question. Some ideas, from safe to wild, building on what you've told me (150 a day, 5 reviewers, pooled):

**Feels good in the hand**
- **A satisfying "done" moment.** After Approve, the request settles into a small "Done · #482 · Undo" line where it was, and the next one slides into the reading spot. Reviewers feel the progress and can undo for a few seconds. That undo also catches a Dana-style mistake.
- **Keyboard flow.** J/K to move, A to approve, R to reject, with the key shown in each button's tooltip. A fast reviewer never touches the mouse and builds a rhythm.
- **"Approve #482" that you can't misread.** The button repeats the request's title on hover, so the reviewer confirms what they're acting on without an extra step.

**Feels good as a team**
- **Today's progress.** A quiet "112 of 150 · team" bar instead of an endless list. A queue with a finish line feels very different from a treadmill.
- **See who's on what.** Small avatars on requests other reviewers have open. That prevents collisions in pooled work, and the team can feel each other working.

**Wildcards (reject freely)**
- **Hit-stop on approve.** Borrowed from games: a 100 ms pause and a subtle press on the button before the request leaves, so a heavy decision feels deliberate. It needs testing; on a high-stakes action, flourish can feel flippant.
- **Batch mode.** "These 8 look alike: approve them together?" with each one listed and one undo. That's where AI categorization might earn its place later.
- **End-of-day recap.** "You cleared 31 today; 4 waited over 2 hours." The same data answers the managers' "what's stuck" question.

One guardrail that applies to all of these: nothing celebratory should happen until the server confirms the approval. Otherwise the good feeling can lie.

Which two pull at you? I'd pick at most two to prototype next to direction A. My guess is that **undo-in-place** and **keyboard flow** give the most feel for the least risk, and undo also catches the bug that started all this.

**Decided:** we're exploring the feel; direction A is still the base.
**Open:** which ideas to keep, and whether celebration suits approval decisions in your team's culture.
**Next step:** pick two, and I'll sketch how each one behaves so we can try them in a quick prototype.

## Turn 5 — user

Hmm. I like the idea of holding new arrivals, but managers also want urgent items to jump to the top immediately. I'm stuck. Those conflict, right?

## Turn 5 — coach

They look like they conflict, but I don't think they do. Here are the two goals side by side:

- **Reviewers:** nothing moves under the request I'm reading.
- **Managers:** urgent requests get handled first, right away.

The conflict comes from one assumption: that "jump to the top" means the list moves on screen. What managers probably care about is that **the next person free picks the urgent one**, not that pixels move. You can get that without disturbing anyone:

- **Urgent goes first in line, not into the reader's view.** The held bar turns urgent: "1 urgent · 5 new." When the reviewer finishes #482, the urgent one is next, before anything else. Nobody's view moves.
- **With 5 reviewers, someone is almost always between requests.** An urgent request can show right away to anyone who isn't mid-read, and stay held for those who are. The first free reviewer takes it.
- **If it truly can't wait:** a clear, separate interruption. A banner that says "Urgent: #497 needs someone now", with a button to open it, and #482 kept exactly as it was to come back to. The reviewer chooses to switch; the list never decides for them.

So the real question is not "hold or jump" but **how long can "urgent" wait?** If the answer is "a few minutes," the first two options cover it, and no one is ever interrupted. If it's "seconds," you need the third.

That's checkable cheaply: ask a manager for the last few urgent requests and how quickly someone actually needed to start on them. Or look at your data: how many urgent requests per day, and how long a typical review takes. If reviews take 3 minutes and you get 4 urgent a day, waiting for the next free reviewer costs very little.

**Decided:** both goals can hold; held new requests stay, and urgent requests go first in line.
**Open:** how long an urgent request can wait, which decides whether we need the interrupt banner.
**Next step:** ask one manager "When something urgent comes in, how many minutes is too long?" and bring the answer back.

## Turn 6 — user

OK, let's go with that. What do I do next?

## Turn 6 — coach

Great. Here's everything we've agreed, on one screen, so you can share it with the team:

```
Job:        While working on a request, a reviewer can read and decide on it
            and see new arrivals counted, not inserted. If interrupted, they
            resume at the same request, scroll position and draft note.
People:     5 reviewers, pooled queue, ~150 requests/day. Managers watch.
Moments:    1. New requests arrive mid-read (Dana approved the wrong one).
            2. An urgent request arrives while everyone is busy.
            3. Two reviewers open the same request.
Must hold:  Approve/Reject send the ID of the request on screen, never a
            list position. Nothing moves under the reader. The server
            rejects a second decision on the same request.
Direction:  Hold new requests in a "1 urgent · 5 new" bar. Urgent goes first
            in line; free reviewers see it at once. An interrupt banner only
            if urgent can't wait (pending manager answer).
Not doing:  Kanban, AI categorization, celebration effects (for now).
Later:      Undo-in-place, keyboard flow, team progress bar, "stuck" view
            for managers.
Open:       How long urgent can wait (ask a manager).
            Do reviewers ever collide (check logs for double decisions).
```

**Your next step:** ask one manager how many minutes is too long for an urgent request. It takes five minutes and decides whether the banner is in scope.

Then, in this order:

1. **Try it before building it.** I can put together a quick clickable prototype, outside your codebase, with fake requests. Open #482, trigger 6 arrivals and an urgent one, and approve. Put it in front of Dana: if she can't approve the wrong request, the design works.
2. **Build it.** Send me the current queue component and how new requests reach the page, and I'll write it in your conventions, with one test per moment above, including the exact Dana scenario.
3. **Check it in real use.** After a week, look for decisions on the wrong request or double decisions. The goal is zero.

**Decided:** direction A with urgent-first; the brief above.
**Open:** how long urgent can wait; whether reviewers collide.
**Next step:** ask the manager, then tell me whether you want the prototype first or to go straight to code.
