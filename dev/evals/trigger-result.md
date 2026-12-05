# Trigger evaluation, 2026-12-05 (2.4.0)

Simulated skill selection (Sonnet subagent, no tools) over 36 single-message prompts in a new shuffled order (`trigger-order.json`). The router saw 7 competing skill descriptions (now saved in `trigger-competitors.json` so the run can be repeated) plus the `flow` description (1005 characters, now including coaching). Expected labels were not shown. Raw answers: `trigger-answers.txt`.

Result: 36/36.

- 20/20 should-trigger prompts selected `flow`. This includes the new craft prompts (31: "looks like HTML from 2005", 32: a pre-launch review of mismatched buttons, bubbles and a tooltip) and the new coaching prompts (34: "help me think through what it should do before we build", 35: "brainstorm ways to make upload feel less scary").
- 16/16 should-not prompts did not select `flow`. The new decoys went to `brand-copy`: launch email wording (33) and product names and a tagline (36). Brainstorming that is not about interaction did not pull in the skill.

Limits: one run; selection was simulated rather than done by Claude Code's own router; the competitor list is small and hand-written.

Previous run (2.1.0): 30/30.

---

# Trigger evaluation, 2026-12-05 (2.1.0)

Simulated skill selection (Sonnet subagent) over 30 single-message prompts in shuffled order (`trigger-order.json`), with 7 competing skill descriptions plus the `flow` description (875 characters). Expected labels were not shown to the evaluator.

Result: 30/30.

- 16/16 should-trigger prompts selected `flow`, including the four new 2.1.0 prompts: refetch flicker and jumping rows, empty, no-results and loading states, "No results" before results, and calm slide-out transitions.
- 14/14 should-not prompts did not select `flow`:
  - 4 went to other skills: dataviz, e2e-tests, and two to docs (the cover letter, and the blog post about empty-state illustration).
  - The rest selected no skill.
  - Notable exclusions: the iOS SwiftUI prompt (not web), the spinner for a component library, and Lighthouse CI.

Limits: one run, simulated selection rather than Claude Code's own router, and a small list of competing skills.

Previous run (2.0.0): 24/24.
