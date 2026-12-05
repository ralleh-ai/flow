Happy to. Before we talk about kanban or anything else to build, I think you're bringing me two different problems, and they may need different answers.

**What I'm hearing**

1. **Reviewers lose their place when new requests arrive.** That sounds like a stability problem: the list probably re-sorts, shifts or refreshes under them while they're reading or about to act. It's concrete and it hurts every day.
2. **Managers want "something like a kanban."** That's usually a request for *visibility* (what's stuck, who has what, how much is waiting). It isn't necessarily a request to change how reviewers work.

Is that right? If so, the second one shouldn't drive the fix for the first. A board can actually make losing your place worse, because cards move between columns.

**Two questions that would change the design**

1. **What does "lose their place" look like in practice?** Can you describe one real time it happened? For example: "I was reading request #412, a new one arrived at the top, the list shifted down and I clicked the wrong row." Or is it that the open request gets replaced, or their scroll position or a half-written note disappears?
2. **What do managers want to *see* or *decide* with the kanban?** Bottlenecks, workload per reviewer, aging requests? Or do they want to move work around themselves?

**Possible directions (options, not recommendations yet)**

- **A. Calm the existing queue.** New arrivals wait behind a "3 new requests" bar and only come in when the reviewer chooses. The item being read never moves, and focus and drafts are kept. This is the smallest change and probably fixes most of complaint 1.
- **B. Split view.** The queue on the left and the open request on the right, so reading is anchored and the list can update beside it without stealing the reader's place.
- **C. A separate manager view.** A read-only board or status summary (counts by stage, oldest waiting, per-reviewer load) built from data you already have, so reviewers' workflow stays as it is.

These can be combined: A or B for reviewers, C for managers.

**Where we are**

- *Decided:* nothing yet, and that's fine.
- *Open:* the real "lost my place" moment, and what managers need to decide.
- *Next step:* ask two or three reviewers to show you (not tell you) the last time they lost their place. Five minutes of watching will tell us whether A is enough.

Once you have those answers, I can turn this into a one-screen brief, or script the "new request arrives while I'm reading" moment so we can prototype it.
