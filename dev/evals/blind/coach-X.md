Happy to. You've got two separate signals here, and they may need different fixes, so let's pull them apart before anyone draws a screen.

## 1. "I lose my place when new requests arrive"

This one sounds like a specific, fixable bug in how the list behaves. My guess is that the queue re-sorts or inserts new items at the top while someone is working, so the row they were looking at jumps away. Things to confirm:

- **What exactly moves?** Does the list auto-refresh and push rows down? Does the selection or scroll position reset? Does the open request close?
- **What is "my place"?** The request they had open, their spot in the list, or their mental "I've done everything above here" line?
- **How often do new requests come in?** A few an hour is a different problem from several a minute.

The usual fixes are cheap and don't need a new layout:
- Don't insert new items into the live list. Show a "3 new requests" bar the reviewer clicks when they're ready.
- Keep selection and scroll position stable across refreshes.
- After an item is triaged, move to the *next* item automatically, so the queue works like an inbox.
- Optionally show a "new since you last looked" marker.

If this is the main pain, you could fix it in days and see whether the complaints stop.

## 2. "Something like a kanban"

When managers ask for a kanban they usually want one of these:

- **Visibility:** "What's stuck, where, and with whom?"
- **Workflow stages:** requests actually move through steps (new → in review → waiting on requester → done) and they want to see that.
- **Workload balance:** "Who has too much?"

A board is good for a small number of items moving through a few stages. It gets bad quickly with hundreds of items, because columns turn into long scroll lists and nobody can scan them. It also doesn't help a reviewer go through a queue one item at a time. That's what reviewers do, and an inbox-style list fits it better.

So it's quite possible the right answer is **two views of the same data**:
- Reviewers get a stable queue they work through.
- Managers get an overview: counts per stage, ageing items, per-person load. That might be a board, or just a small dashboard or a grouped list.

## Questions I'd answer before building

1. Roughly how many open requests are there at a time, and how many arrive per day?
2. Is triage a single decision (accept/reject/route), or does a request go through several stages?
3. Are requests assigned to people, or does everyone pull from one shared pool?
4. What would managers *do* with a board? Reassign work, chase stale items, report upward?
5. Can you watch 2–3 reviewers work for 15 minutes each? Seeing the "lost my place" moment firsthand is worth more than any spec.
6. Ask two managers: "Show me the last time you wished you had a kanban. What were you trying to find out?"

## Suggested order

1. Fix the queue stability issue first. It's cheap, the complaint is clear, and you'll learn whether it was the real pain.
2. Then use the manager answers to decide between a board, a summary dashboard, or adding status and grouping to the existing list.

If you share rough numbers (volume, stages, team size) or a screenshot of the current tool, I can sketch what each option would look like for your case.
