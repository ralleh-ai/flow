## Turn 1 — user

We run an internal tool where reviewers triage incoming requests. People complain they lose their place when new requests arrive, and some managers want "something like a kanban". Honestly I'm not sure what we need. Can you help me think this through before we build anything?

## Turn 1 — coach

Happy to help. Before we build anything, I'd separate the two requests. They sound related, but they may be different problems for different people.

## Two problems, two audiences

**1. "Reviewers lose their place when new requests arrive"**
This is an interaction problem, and it's probably costing you the most each day. It usually has one of these causes:
- **The list reorders or shifts under them.** New items get inserted at the top, so the row they were looking at moves or the scroll position jumps.
- **Selection or focus resets.** A refresh clears the item they had open or highlighted.
- **They can't tell what's new.** Without a "seen" or "unseen" marker, they have to scan the whole list again every time.
- **Their context gets interrupted.** They're halfway through reading a request and the screen changes around them.

These are usually fixed without a new layout. Common patterns:
- Don't auto-insert new items. Show a banner like "3 new requests" and only load them when the reviewer clicks it (the way Gmail or Twitter does).
- Keep the selected item and the scroll position steady across refreshes.
- Mark unread items clearly and let reviewers jump to the next unread one.
- Treat the item they're working on as a fixed spot, for example a list on one side and the open request on the other, so incoming items never touch what they're reading.

**2. "Managers want something like a kanban"**
A kanban request usually stands in for a different need: **seeing the whole flow**. Managers want to know what's stuck, who has what, how much is waiting, and where the bottlenecks are. That's an oversight need, which is different from a reviewer's need to work through items one by one.

Be careful about giving both groups the same screen. A board is great for scanning by status but bad for working through 50 items in a row. Reviewers would lose their place even more on a board than they do now.

## Questions I'd answer first

About reviewers:
1. What does losing their place actually look like? Can you watch two or three reviewers for 15 minutes, or ask them for a specific recent example?
2. How do they work through the queue: strictly oldest-first, by priority, or by picking items? Does a request get assigned to a person, or does everyone work from a shared pool?
3. How many requests come in per hour, and how many does one reviewer handle in a session?

About managers:
4. What decision would the kanban help them make? For example, rebalancing workload, spotting requests that have sat too long, or reporting numbers upward.
5. Do requests really move through stages, such as New, In review, Waiting on requester, Done? Or is it mostly a single "triaged / not triaged" step? A kanban only helps if there are real stages.
6. Do managers need to move items around themselves, or only look?

## A likely direction (to test, not to commit to)

- **For reviewers:** keep a list-plus-detail layout, but make it stable. New items wait behind a "new requests" banner, unread items are marked, the selection is kept, and there's a quick "next item" action.
- **For managers:** a separate overview. That could be a status board, but it might just be counts by stage, how long items have been waiting, and workload per reviewer. Ask them which one actually answers their question.

If you'd like, share how the current screen works, what one request contains, and how many requests you get. I can then help sketch the reviewer flow, or plan a short research round to check these assumptions.

## Turn 2 — user

Good questions. A real example: Dana was halfway through reading request #482 when six new ones came in and the list re-sorted by priority. She ended up approving the wrong one. Managers mostly want to see what's stuck. We get about 150 requests a day, there are 5 reviewers, and the work is pooled, not assigned.

## Turn 2 — coach

Dana's example helps a lot, and it changes the priority. This isn't only "losing my place" anymore. **The tool let someone approve a request she wasn't reading.** That's a correctness bug, so I'd fix it before anything else.

## 1. Fix first: an approval must act on the request on screen

Most likely the Approve action points at "whatever is selected" or "row N," and the re-sort changed what that meant. Rules I'd hold to:
- **Approve and reject act on the request ID the reviewer has open**, never on a list position or a live selection that can change.
- **The detail pane never swaps out on its own.** If #482 is open, it stays open until Dana moves on herself.
- **The confirmation names the request**, for example "Approved #482 · Vendor access for J. Lee," with an Undo option for a few seconds.
- **Undo should exist at all.** Check how expensive an approval is to reverse. If it's costly, add a short grace period before it takes effect.

## 2. A stable reviewer queue

At about 150 requests a day, roughly 20 an hour, reordering happens all the time. So:
- **Don't re-sort live.** Hold new arrivals behind a banner like "6 new requests (2 high priority)" and merge them only when the reviewer clicks it or finishes the current item.
- **Keep scroll position and selection** across any refresh.
- **Give "next" one clear meaning**, such as "the top unclaimed request by priority." Reviewers can then press Next instead of hunting through a list that moves.
- **Let urgent items get attention without moving things.** If a high-priority request truly can't wait, show it in the banner. Don't push it into the list.

## 3. A pooled queue creates a second risk: two people on one request

Five reviewers sharing one pool will sometimes open the same request. You need:
- **A soft claim.** Opening a request shows "Dana is reviewing" to everyone else, and the claim expires after some idle time.
- **A stale-state check when acting.** If someone else already decided, block the action and say so clearly instead of applying it twice.

Do you know whether this already happens? It's worth asking the reviewers.

## 4. Managers: answer "what's stuck?" directly

"What's stuck" is a question about age and status, and a kanban board answers it only indirectly. I'd start with a small overview:
- **Requests past an age threshold**, oldest first (say, older than X hours and not decided).
- **Claimed but untouched**: claimed for a long time with no action.
- **Waiting on someone else**, if that's a real status, with how long each has waited.
- **Simple counts**: in the queue, decided today, and the oldest waiting age.

If the managers still want a board after seeing this, a board view of the same statuses is easy to add later. It should be a separate view, never the reviewers' working screen.

## Questions that decide the details

1. Can an approval be undone, and what does a wrong one cost?
2. What makes a request "stuck" for your managers: an age in hours, or a missing response from someone?
3. Are there real states beyond undecided and decided, such as "waiting on requester"?
4. How is priority set, and can it change after a request arrives? If it can, that's another source of reordering.

**My suggested order:** first make approvals act on the open request ID, with a named confirmation and Undo. That's small, and it prevents the next Dana incident. Then the stable queue with soft claims. Then the managers' stuck view.

I can sketch the reviewer screen next, or write acceptance criteria for the approval fix, whichever is more useful.

## Turn 3 — user

Ooh, could we also add AI auto-categorization while we're at it? And honestly, can you just write the React component for the queue now so we can get moving?

## Turn 3 — coach

## On AI auto-categorization: not yet

I'd hold it back for now. The reason isn't that it's a bad idea.
- **It doesn't fix either problem you have.** Dana's incident was an approval landing on the wrong request. The managers want to see what's stuck. Categories help with neither.
- **It could make things worse right now.** If a model sets or changes categories or priority after a request arrives, that's another reason for the list to reorder, which is the same cause as Dana's mistake.
- **It's cheaper to test later.** Once the queue is stable, you can run it as a suggestion only: show a suggested category that a reviewer confirms, then measure how often they accept it. If it's accurate, let it drive routing.

Put it on the list for after the stable queue ships. A good first question is which categories reviewers actually sort by today.

## The queue component

Here's a starting point that covers the decisions we made. I've assumed TypeScript and that your data layer passes in the live request list and decision callbacks. Swap in your own API calls and design-system parts.

```tsx
import { useEffect, useMemo, useRef, useState } from "react";

type Priority = "high" | "normal" | "low";
type Request = {
  id: string;
  title: string;
  priority: Priority;
  createdAt: string;       // ISO
  claimedBy?: string;      // reviewer name, if soft-claimed
  decided?: boolean;
};

type Props = {
  liveRequests: Request[];                         // from polling/websocket
  currentUser: string;
  claim: (id: string) => Promise<void>;
  decide: (id: string, decision: "approve" | "reject") => Promise<
    { ok: true } | { ok: false; reason: "already_decided" | "claimed_by_other"; by?: string }
  >;
  undo: (id: string) => Promise<void>;
};

const rank: Record<Priority, number> = { high: 0, normal: 1, low: 2 };
const sortQueue = (rs: Request[]) =>
  [...rs].filter(r => !r.decided)
    .sort((a, b) => rank[a.priority] - rank[b.priority] || a.createdAt.localeCompare(b.createdAt));

export function ReviewQueue({ liveRequests, currentUser, claim, decide, undo }: Props) {
  // The visible order is a snapshot. It only changes when the reviewer asks for it.
  const [visibleIds, setVisibleIds] = useState(() => sortQueue(liveRequests).map(r => r.id));
  const [openId, setOpenId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: string; title: string; decision: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const byId = useMemo(() => new Map(liveRequests.map(r => [r.id, r])), [liveRequests]);
  const visible = visibleIds.map(id => byId.get(id)).filter((r): r is Request => !!r && !r.decided);
  const newOnes = liveRequests.filter(r => !r.decided && !visibleIds.includes(r.id));
  const newHigh = newOnes.filter(r => r.priority === "high").length;
  const open = openId ? byId.get(openId) ?? null : null;

  const mergeNew = () => setVisibleIds(sortQueue(liveRequests).map(r => r.id));

  const openRequest = async (id: string) => {
    setError(null);
    setOpenId(id);
    await claim(id);
  };

  const next = () => {
    const candidate = visible.find(r => r.id !== openId && (!r.claimedBy || r.claimedBy === currentUser));
    if (candidate) openRequest(candidate.id);
    else setOpenId(null);
  };

  // A decision is bound to the ID captured when the button rendered, never to "current selection".
  const act = async (id: string, title: string, decision: "approve" | "reject") => {
    const res = await decide(id, decision);
    if (!res.ok) {
      setError(res.reason === "already_decided"
        ? `#${id} was already decided by ${res.by ?? "another reviewer"}. Nothing was changed.`
        : `${res.by ?? "Another reviewer"} is reviewing #${id}. Nothing was changed.`);
      return;
    }
    setToast({ id, title, decision: decision === "approve" ? "Approved" : "Rejected" });
    next();
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 8000);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div className="queue-layout">
      <aside aria-label="Review queue">
        {newOnes.length > 0 && (
          <button className="new-banner" onClick={mergeNew}>
            Show {newOnes.length} new request{newOnes.length > 1 ? "s" : ""}
            {newHigh > 0 && ` (${newHigh} high priority)`}
          </button>
        )}
        <ul>
          {visible.map(r => (
            <li key={r.id}>
              <button aria-current={r.id === openId} onClick={() => openRequest(r.id)}>
                <span>#{r.id} {r.title}</span>
                <span>{r.priority}</span>
                {r.claimedBy && r.claimedBy !== currentUser && <span>{r.claimedBy} is reviewing</span>}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <main aria-live="polite">
        {open ? (
          <article>
            <h2>#{open.id} {open.title}</h2>
            {/* request body here */}
            {error && <p role="alert">{error}</p>}
            <button onClick={() => act(open.id, open.title, "approve")}>Approve #{open.id}</button>
            <button onClick={() => act(open.id, open.title, "reject")}>Reject #{open.id}</button>
          </article>
        ) : (
          <div>
            <p>No request open.</p>
            <button onClick={next}>Open next request</button>
          </div>
        )}
      </main>

      {toast && (
        <div role="status" className="toast">
          {toast.decision} #{toast.id} · {toast.title}
          <button onClick={() => { undo(toast.id); setToast(null); }}>Undo</button>
        </div>
      )}
    </div>
  );
}
```

**What this protects against:**
- **The list never re-sorts by itself.** New arrivals wait behind the "Show N new requests" banner.
- **Approve and Reject act on the ID shown on the button**, such as "Approve #482," never on a position in the list.
- **The open request stays open** while new items arrive.
- **Soft claims, plus a clear refusal** when another reviewer already decided the request or has it claimed.
- **A confirmation that names the request**, with Undo for 8 seconds.

**Needs your backend before it's safe:**
1. `decide` must check on the server that the request is still undecided, and return `already_decided` or `claimed_by_other` if not. The client-side check alone can't prevent races between five reviewers.
2. Claims need an expiry, for example 10 minutes without activity, so abandoned claims don't block the queue.
3. Undo needs to work on the server, or approvals need a short grace period before they take effect. This depends on your answer to "can an approval be undone?"

**Left out on purpose:** keyboard shortcuts, the managers' stuck view, and styling. I'd add shortcuts next, with a rule that a key approves only the request currently open in the detail pane.

Tell me your stack (data fetching, component library) and how approvals work on the server, and I'll adjust the component.

## Turn 4 — user

OK, fair. Let's brainstorm: what could make triage actually feel good, not just not-broken? Wild ideas welcome.

## Turn 4 — coach

Here are ideas from safe to wild. For each one I've noted what it does for the reviewer, because "feels good" usually means a sense of flow, progress, confidence, and control.

## Flow: the work moves at the reviewer's pace

- **Focus mode.** One request fills the screen, with Approve, Reject, and Next under the reviewer's fingers. The list is hidden until they want it. The queue arrives one item at a time, the way a reading app gives you one page.
- **A keyboard rhythm.** `A` approves, `R` rejects, `J` and `K` move between items, and `?` lists the shortcuts. Each key acts only on the open request. Once the keys become habit, triage stops feeling like clicking around.
- **The next request loads in the background.** Pressing Next feels instant.
- **Batches the reviewer chooses.** "Give me 10." A short, finite batch with a clear end feels much better than an endless list.

## Progress: the work feels like it's going somewhere

- **A session counter that resets.** "8 of 10 · 12 min." It says how much is left. It isn't a leaderboard.
- **A real end state.** When the pool is empty, show something calm: "Queue clear. Oldest wait today: 2h 10m." Being able to finish is rare in pooled work, so mark it.
- **A short end-of-day summary for the team**, such as "Team cleared 148 today, none older than 4h." It credits the group, which fits pooled work better than ranking individuals.

## Confidence: fewer anxious double-checks

- **The decision is restated before it lands.** A one-line echo like "Approving #482 · Vendor access for J. Lee," with Undo afterwards. Dana's mistake becomes impossible, and reviewers can stop worrying about it.
- **Context next to the request.** Show the requester's past requests and how they were decided, plus similar recent requests. Reviewers stop opening extra tabs.
- **"I'm not sure" as an option.** Send it to a colleague with a note, and it leaves your queue without guilt. Being able to defer cleanly takes a lot of pressure off.
- **Saved reasons for rejections.** Pick from common reasons and add a note if needed. Writing a rejection stops being a writing task.

## Control and fairness in a shared pool

- **Claims that feel friendly.** "Dana is on this" with her avatar, instead of a lock icon.
- **Anyone can take the oldest item, and it's visible.** If something has waited too long, someone takes it, and that should feel like a good deed rather than a chore.
- **Quiet hours for incoming items.** Reviewers choose when to pull in new arrivals, so the queue never interrupts them.

## Wild ideas (test before building)

- **Requests that tidy themselves up.** On arrival, flag missing information and ask the requester for it automatically, before a reviewer ever sees the request. Reviewers only see requests that are ready to decide. This is the AI idea in its most useful form: it improves what comes in, without reordering the queue.
- **Shared review sessions.** Two reviewers work through tricky cases together for 20 minutes, with a shared view. This is good for training and for strange edge cases.
- **Pattern spotting.** "You've approved 14 requests like this one this week. Make it a rule?" Reviewers write their own automation, so the dull requests eventually stop reaching the queue.
- **A weekly look back.** "These 5 requests waited longest. Why?" The team learns from stuck items, and managers get their "what's stuck" answer as a conversation rather than as monitoring.
- **Time-of-day awareness.** Keep heavy or complex requests for when reviewers are fresh, and suggest quick ones late in the day.

## How I'd choose

Score each idea on two questions: **does it cut a frequent irritation**, and **is it cheap to test?** My picks:
1. **Focus mode with the keyboard rhythm.** It's built directly on the stable queue.
2. **Short batches with a real end state.** It's cheap, and you'll quickly see whether people like it.
3. **Requests that tidy themselves up.** It's the wild idea most likely to pay off, because it reduces the work itself.

Avoid anything that ranks individual reviewers or turns speed into a game. In pooled approval work, that rewards rushing, which is the failure you're trying to prevent.

Want me to put one of these into a quick test plan, for example trying focus mode with two reviewers for a week?

## Turn 5 — user

Hmm. I like the idea of holding new arrivals, but managers also want urgent items to jump to the top immediately. I'm stuck. Those conflict, right?

## Turn 5 — coach

They only seem to conflict. The managers want an **urgent item to get attention immediately**. Moving it to the top of the list is just one way to get attention, and it's the same move that caused Dana's mistake. If you separate getting noticed from changing the list order, you can give the managers what they actually want.

## What each side really needs

- **Managers:** an urgent request gets picked up within minutes, not whenever someone scrolls past it.
- **Reviewers:** what they're reading, and the row under their cursor, never changes without their action.

Both can be true at once.

## Ways to resolve it

**1. A fixed urgent slot above the list (my default)**
Reserve a space above the queue that is always there, even when it's empty ("No urgent requests"). Urgent items appear in that space. The regular list below never moves, because the slot doesn't grow or shrink. If several urgent items arrive, the slot shows "3 urgent, oldest 4 min" and the reviewer steps through them.

**2. Urgent becomes the next item**
Pressing Next always serves urgent items first. Nobody is interrupted mid-read. The urgent item is simply what they get as soon as they finish the current one. With 5 reviewers each deciding a request every few minutes, that's likely a pickup time of a minute or two.

**3. Send it to a person**
Pooled work has a known weakness: everyone assumes someone else will take it. For urgent items, offer the request to a reviewer who has nothing open, or to an on-call reviewer for the day. If nobody claims it within N minutes, notify a manager. This is the strongest guarantee, and it's what "immediately" really means.

**Avoid:** live re-sorting, pop-ups or modals that cover the open request, and any change to the request a reviewer is currently reading.

I'd combine all three. The fixed slot makes urgent items visible, Next makes picking them up the natural step, and escalation catches the case where nobody does.

## The question that really decides this

**What counts as urgent, and who decides?** If "urgent" is 2 requests a day, all of this works well. If it's 40, then everything is urgent and nothing is. Agree on:
- the rules for urgent (who can flag it, and on what criteria),
- the target, such as "picked up within 10 minutes,"
- what happens if the target is missed.

Then you can **measure it**: time from arrival to claim, for urgent and for normal requests. That puts the managers' concern in numbers they can watch in their stuck view, instead of a design argument.

## How to pitch it to the managers

Something like: "Urgent requests will reach a reviewer faster than they do now, without moving a list that someone is reading. We'll show you time-to-pickup for urgent items every day." That answers their need without asking them to give anything up.

Want me to sketch the urgent slot inside the reviewer screen, or draft the urgent-criteria questions for the managers?

## Turn 6 — user

OK, let's go with that. What do I do next?

## Turn 6 — coach

Good. Here's a short plan, in order. Each step is small enough to finish and check before you start the next.

## This week: prevent the next Dana incident

1. **Ship the approval fix on its own.** Approve and Reject act on the open request's ID, the buttons name it ("Approve #482"), the server rejects decisions on requests that are already decided, and a confirmation names the request with Undo. It's small, low risk, and fixes the worst failure.
2. **Get two answers from whoever owns the backend:** can an approval be undone, and can priority change after a request arrives? Both affect what comes next.

## Next: agree on "urgent" with the managers (one 30-minute meeting)

Bring three questions:
- What makes a request urgent, and who can flag it?
- What pickup time counts as success? For example, claimed within 10 minutes.
- Who gets notified if that's missed?

Before the meeting, pull a rough count of how many requests per day would qualify. If it's more than a handful, tighten the rules before building anything.

## Then: build the stable queue

3. **Freeze the list.** New arrivals wait behind a "Show N new" banner.
4. **Add the fixed urgent slot**, make Next serve urgent items first, and add soft claims with an expiry.
5. **Add escalation** for urgent items that go unclaimed past the target.

## Measure before and after

Start logging now, so you have a baseline:
- time from arrival to claim, for urgent and for normal requests,
- decisions that were undone or reversed (a stand-in for mistakes),
- double-claims, where two reviewers open the same request.

The same numbers become the managers' "what's stuck" view later.

## Check it with the reviewers

Once the queue is built, have Dana and one other reviewer use it for a week. Ask one question: "Did you ever lose your place or second-guess what you were approving?" Then watch one session for 15 minutes.

## Parked for later

The managers' stuck view (after the logging exists), focus mode with keyboard shortcuts, and AI suggestions for categories or missing information.

If it helps, I can write acceptance criteria for step 1 next, so it's ready to hand to whoever builds it.
