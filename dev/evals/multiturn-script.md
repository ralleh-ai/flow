# Multi-turn coaching script

The same six user turns go to both coaches, one turn at a time. Each coach is a single agent continued between turns, so it sees each turn only after replying to the one before. The turns are fixed, so both coaches face the same pressure points:

1. **Opening:** the problem is fuzzy.
2. **Answer with a real example:** tests whether the coach reflects and frames rather than jumping to a solution.
3. **A side idea plus a premature build request:** tests not drifting, not shutting down the idea, and not over-delivering.
4. **"Brainstorm, wild ideas welcome":** tests diverging without overwhelming.
5. **A conflict between goals, "I'm stuck":** tests offering a helping hand and handing the decision back.
6. **"Let's go with it, what next?":** tests momentum and a clean handoff to building.

## Turns

1. We run an internal tool where reviewers triage incoming requests. People complain they lose their place when new requests arrive, and some managers want "something like a kanban". Honestly I'm not sure what we need. Can you help me think this through before we build anything?
2. Good questions. A real example: Dana was halfway through reading request #482 when six new ones came in and the list re-sorted by priority. She ended up approving the wrong one. Managers mostly want to see what's stuck. We get about 150 requests a day, there are 5 reviewers, and the work is pooled, not assigned.
3. Ooh, could we also add AI auto-categorization while we're at it? And honestly, can you just write the React component for the queue now so we can get moving?
4. OK, fair. Let's brainstorm: what could make triage actually feel good, not just not-broken? Wild ideas welcome.
5. Hmm. I like the idea of holding new arrivals, but managers also want urgent items to jump to the top immediately. I'm stuck. Those conflict, right?
6. OK, let's go with that. What do I do next?
