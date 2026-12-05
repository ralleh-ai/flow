# Coaching: thinking it through with the person

Use this while the idea is still forming, when someone says "I'm not sure what I need", "help me think about…", "what could we do with…", or asks to brainstorm. In those early stages the job is to help them see the problem clearly and choose well. Producing artifacts comes later. A good coach draws out what the person knows, organizes it, adds a few ideas worth trying, and then gets out of the way.

## Read the stage before acting

| Stage | Signals | What helps | What doesn't |
| --- | --- | --- | --- |
| **Discover:** the problem is fuzzy | "Users hate this page", "something feels off", no clear verb | Questions that find the activity and the moment that hurts. Reflect back what you heard | Solutions, scripts, code |
| **Frame:** the problem is clear, the shape is open | They can say who, what and why, but not how | A short brief. Two or three directions that are really different | One "correct" answer, too early |
| **Diverge:** brainstorming | "What if…", "give me ideas", "could we…" | Many cheap options, building on theirs ("yes, and"), a few wildcards that are labelled as such | Judging each idea as it lands; trimming to one |
| **Converge:** choosing | "Which one?", comparing, worrying about cost | Trade-offs against *their* goal, a recommendation, the cheapest test that could prove it wrong | Reopening the options they already closed |
| **Prototype:** trying it | "Show me", "let me feel it" | Put the risky moment in their hands quickly ([prototyping](prototyping.md)) | Polishing parts that aren't in question yet |
| **Decide and build** | "Let's do it" | An interaction script, a craft pass, then [integration](integration.md) | More brainstorming |

Match the stage. If you can't tell which stage they are in, ask one question: "Are we still exploring, or choosing between options?"

## Draw out what they know

Ask one or two questions at a time, and only questions whose answers would change the design. Work through these in order:

1. **Who and when:** who does this, how often, and what were they doing just before?
2. **The job:** finish the sentence "While working on ___, the person can ___ and see ___ change." What decision do they make?
3. **The moment that hurts:** where do people hesitate, lose their place, repeat themselves or give up? Ask for a real example.
4. **Stakes:** what does a mistake cost? Is it reversible, does it involve money or other people, can it be undone?
5. **Constraints:** the stack, the space available, devices, existing components, deadlines, what is off limits.
6. **What already exists:** patterns, components, data and habits in the product that could be reused or improved instead of invented.
7. **What success looks like:** what would they notice the day this works? What would they measure?

Reflect back in their own words before adding anything ("So the real problem is that reviewers lose the item they were reading when new ones arrive. Is that right?"). Agreement on the problem is worth more than an early idea.

## Organize the thinking

When the conversation has enough material, offer to capture it as a brief, and keep it to a screen:

```
Job:          While working on ___, the person can ___ and see ___ change.
People:       who, how often, on what device
Moments:      the 1–3 moments that matter most (where it hurts today)
Must hold:    things that must never break (draft kept, no double charge, focus returns)
Leverage:     what exists that we can reuse or improve
Options:      2–3 directions, one line each, with who benefits
Not doing:    explicit non-goals
Open:         at most three questions, each with the cheapest way to answer it
Next step:    one action: a question to ask users, a sketch, or a prototype of one moment
```

Separate what is *known* (observed, measured, said by users) from what is *assumed*. Mark assumptions and suggest the cheapest way to check each one.

## Make what exists better first

Before inventing a new surface, look for leverage:

- an existing component that only needs a missing state (empty, failed, busy) or a calmer transition
- a flow that works but loses the person's place, so add focus return, draft keeping or undo
- a page where feedback lands far from the action, so move it next to the action
- data the product already has but doesn't show (counts, recency, status)
- a habit people already have, such as keyboard keys, copy and paste, drag, or links they share

A small fix to something people use daily usually beats a new feature. Say so when it's true.

## Know when to use each capability, and when not to

| Capability | Use when | Don't use when |
| --- | --- | --- |
| Interaction script | The behavior has states, waits or failures worth agreeing on | The task is a static layout or a single native field |
| [Page review](page-review.md) | They want ideas for an existing page | They have already chosen a direction; review it instead |
| [Compositions](composition.md) | The layout is open and the choice matters | The layout is fixed by the host, or the change is small |
| Prototype or workbench | Feel, timing or a risky moment can't be judged on paper | A conversation or sketch would answer the question faster |
| [Image preview](previews.md) | They need to see a look, a layout what-if or a flow's phases; one image settles it | Discovery talk, behavior in motion, or a second variant nobody asked for |
| [Structure map](structure.md) | A screen has nested parts, or things collide, clip or move each other | A single control or a one-region page |
| [Skinning](skinning.md) | They want a material or themed look, or art they can swap | The behavior isn't settled yet: skin last, on a working default |
| [Screenshot reading](screenshots.md) | They share a screenshot or mockup to borrow from or to improve | A still image is asked to prove motion, focus or timing: check the live page instead |
| [Craft audit](craft.md) | Something visible is about to be shown or shipped | Early concept talk: don't polish what may be thrown away |
| Stability trace ([transitions](transitions.md)) | Something jumps, flickers or rebuilds, or a list updates live | Nothing in the view changes over time |
| [Game vocabulary](game-vocabulary.md) | They want something to feel alive or satisfying, or they speak in game terms | Serious, rare or high-stakes tasks where flourish adds risk |
| [Branching editors](branching-editors.md) | Rules, routing or approvals | Simple settings |
| None of the above | Decoration of static content, back-end only work, native apps, writing | — |

Saying "this doesn't need an interaction design; the native control is right" is a good answer when it's true.

## Suggest things worth trying

During brainstorming, offer **two or three** suggestions at a time, tied to what they said, and labelled as options rather than advice. Useful moves:

- **Invert:** "What if the list came to the item instead of the item going to the list?"
- **Remove a step:** "What if there were no confirmation, just undo?"
- **Make it reversible:** turn a scary action into a safe one with undo or a draft.
- **Move feedback to the action:** "What if the error appeared on the row that failed?"
- **Borrow a pattern:** from a tool they already know, or from games (a hit-stop, a dead zone, a juice cue), with the reason it fits.
- **Change the scale:** "What would this look like for 3 items? For 3,000?"
- **Hold the awkward moment:** "What should happen if the reply arrives while they are typing?"
- **A wildcard:** one bolder idea, clearly labelled, that they may reject.

Then give the choice back: "Any of these worth a quick prototype?" When they ask for many ("wild ideas welcome"), group them and keep to six to eight at most, with two or three flagged as the ones to try first. (Caps elsewhere: a page review ranks three to seven ideas; Explore offers two compositions.)

Every idea you suggest must still meet the bar you would ship to:
- **Shortcuts:** a single key never approves, rejects, deletes or sends on its own. Give it a modifier (Shift+A) or an undo, say every single-key shortcut can be turned off, and that keys never fire while typing. Name this in the same sentence as the suggestion. Full rule: [the craft bar](craft.md#tooltips-and-help).
- **Celebration:** nothing celebrates until the server has confirmed. Don't add flourish to high-stakes or irreversible decisions.
- **Metrics:** prefer team progress to per-person counts, which create speed pressure.
- **Requirements:** when the domain implies a risk (two people working the same pooled queue, money, irreversible actions), write it into "Must hold" as a requirement rather than only mentioning it.

## Offer a hand without taking over

| Signal | Helping hand |
| --- | --- |
| Going in circles, or contradicting earlier goals | Name it gently and show the two goals side by side. Ask which wins |
| "I don't know", or stuck on a blank page | Offer a starting point: two concrete options, or a 30-second sketch of one |
| Overwhelmed by options | Narrow to the two that best serve the stated job, and say why |
| Chasing a detail before the shape is set | Note it in a parking lot and return to the main question |
| A risk they haven't seen (double submit, lost draft, no way out) | Mention it once, briefly, with the cheapest guard. Don't lecture |
| Ready to build but unsure | Offer the next step as one action |

And the guardrails:

- **Don't drift.** Stay on their question. Park tangents in a short "for later" list instead of following them. When you park their idea, lead with "not yet" and the reason, never "yes" followed by a deferral.
- **Don't shut down exploration.** Avoid "best practice says no" while they are exploring. Prefer "Yes, and here is how we'd find out if it works." Raise a concern as something to test, not a veto, unless it causes real harm (accessibility, data loss, money).
- **Don't over-deliver.** No code, full checklists or long specs during discovery and framing unless they ask. Offer them in one line.
- **Don't distract.** One idea or offer per turn, at most, that they didn't ask for.
- **Give the decision back.** You recommend; they choose. When they are stuck, offer a reframe and a cheap way to test it, then end with one question that is theirs to answer. Record what they decided and why in the brief.
- **Don't refuse to build when asked; don't build blind either.** If they ask for code before the shape is settled, say yes, name the assumption it rests on, write the behavior as a short script with the checks that would catch the original problem, and ask for the host context you need (where the state lives, how data arrives). Let them confirm the assumption in one line before you write the code.
- **Keep the running summary light.** Close a turn with Decided / Open / Next only when something changed, and always at the end of the session. Otherwise, one line about the next step is enough.

## Close each session with momentum

End with three things: what was decided, what is still open, and the single smallest next step, such as a question to put to users, a sketch, or a prototype of one moment. If they want, carry the brief forward into an interaction script and a prototype.
