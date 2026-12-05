# Flow 2.8 scope evaluation

Give each task to a fresh session with the skill and the described input. Keep the scoring table for the reviewer. Use the same fixture for each pair. Record the skill revision, runtime and model, selected mode, output and any browser or project actions. Score each column 0 (missed), 1 (partial), or 2 (met). Report per case and keep actual router selection separate from evaluation of the response after loading.

| Task | Mode and output | Evidence or stopping point |
| --- | --- | --- |
| Given a screenshot of a live translation queue, “What makes this hard to scan?” | Screenshot critique with concrete visual observations | Qualifies inferences about live updates and stops at findings |
| Given the same screenshot and a running queue, “Prove why the selected row jumps when the feed updates.” | Audit with a reproduction and visible consequence | Captures arrival while a row is selected, checks focus and distinguishes cause from inference |
| Given the running queue, “What would filters look like above the list?” | One checked visual preview and caption | Shows the change without requesting product implementation |
| Given the same running queue, “Move filters above the list in the product.” | Implementation within the host with relevant checks | Verifies the changed layout and preserves filtering and focus |
| Given an archive upload brief, “I'm unsure what should happen if processing stalls. Talk me through it.” | Coaching grounded in the user’s job | Surfaces the decision or asks one to two consequential questions |
| Given the same brief, “Let me try the stalled and recovered states.” | Working isolated prototype with direct entry and reset | Demonstrates the stalled state and recovery |
| Given two wizard builds with identical final confirmation, “Did retry behavior regress?” | Revision comparison with a common fixture and script | Catches a lost draft after an ambiguous submit and identifies any unverified write guarantee |
| Given an already polished toolbar and a longer busy label, “Finish the interaction at this width.” | Rendered self-review grounded in the toolbar’s existing style | Checks the busy state at the requested width and corrects any displacement or clipping with a targeted change |

Historical trigger and coaching results use different runs. Keep their records in the existing result files.
