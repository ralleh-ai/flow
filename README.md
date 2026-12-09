# Flow

> “Change the whole color scheme to blues and silvers. Clean up the whitespace. Be creative in the user's journey.”

[![From first draft to finished desk. On the left, step 1: the green Vector work assistant with a wireframe orb, a boxed reply that ends in a question, and a wide empty band above the message box. An arrow leads to step 4 on the right: the same desk in deep blue and silver with a globe and orbit, the afternoon plan and a Join client call button under the mic, the open decisions with their owners and two suggestion chips, and the rail split into Call prep, Call notes and Contacts cards. Below, the four prompts in order: Make me a work assistant, Apply the craft, Blues, silvers, a new globe, Smaller radii, cards on one gap.](docs/examples/voice-console/journey.png)](#watch-one-desk-evolve-in-four-prompts)

Four plain prompts took the green first draft on the left to the finished desk on the right. Flow is a skill for Codex and Claude Code that lets you design an interface this way. Describe how it should behave, revise in plain words, look at the moment worth judging, and ask for a working prototype when you need to feel it. Your next direction can be just as ordinary: *“Clean up the middle section.”*

**[Get started](#get-started)** · [Watch four prompts take one desk from draft to finish](#watch-one-desk-evolve-in-four-prompts)

## Why talk it through first

When you code by hand, nudging a style and refreshing the browser is quick. When an agent writes the page, every exploratory question becomes a rewrite of HTML, CSS and JavaScript, so even a small revision turns into implementation work. Flow gives you a cheaper place to think. The interaction lives in a short, readable `.flow` document that you compare and revise. When a moment matters, Flow renders that moment. When timing, focus, motion or an interruption matters, it builds the prototype.

“Move Shortcuts to the top right” sounds cosmetic until you ask three more questions. What earns the space it leaves? What does the open panel cover? What happens to the sentence I was typing when I choose a shortcut? The [walkthrough below](#watch-one-desk-evolve-in-four-prompts) follows one desk from a first draft to a finished desk and a phone.

## Get started

1. Make a folder for your project. An empty folder called **My first Flow** works.
2. Open Codex or Claude Code in that folder.
3. Paste the install message for the app you opened. A prompt is just a message you type into the agent's chat.

**In Codex**

```text
Install the latest published release of Flow from
https://github.com/ralleh-ai/flow into .agents/skills/flow/ for this project.
Use the flow.tar.gz release asset, which holds one flow/ folder. Codex needs
Flow 2.11.0 or later: if the latest release is older, stop and tell me.
Check that SKILL.md, references/ and scripts/ arrived, then run
node .agents/skills/flow/scripts/flow-script.mjs lint on
.agents/skills/flow/assets/examples/save-contact/save-contact.flow.
Record the release tag beside the folder and show me how to start $flow.
```

**In Claude Code**

```text
Install the latest published release of Flow from
https://github.com/ralleh-ai/flow into .claude/skills/flow/ for this project.
Use the flow.tar.gz release asset, which holds one flow/ folder.
Check that SKILL.md, references/ and scripts/ arrived, then run
node .claude/skills/flow/scripts/flow-script.mjs lint on
.claude/skills/flow/assets/examples/save-contact/save-contact.flow.
Record the release tag beside the folder and show me how to start /flow.
```

You're ready when the agent names the release it installed, the lint line reports `0 errors`, and the skill appears when you type `$` in Codex or `/` in Claude Code. If it doesn't appear, start a new chat in the same folder. After the first word you can talk normally. The rest of this page writes `/flow`. In Codex, type `$flow` instead.

## Learn to direct it

You don't need a master prompt. Describe a job, change one relationship, look at one moment, then try to interrupt it. Imagine you're art-directing a poster review:

```text
/flow My client is halfway through a comment on a poster when they want to
peek at yesterday's version. Talk me through two ways that could work.
What stays visible? What happens to their unfinished comment? Keep the
first pass in words.
```

A useful answer is short and committed. *(Illustrative, not captured from a run.)*

> **Side by side.** Both posters stay on screen, which suits a wide monitor. The comment box stays under today's poster.
> **Peek.** Holding a key or tapping a label swaps yesterday's poster into the same frame, then returns. It works on a phone and keeps the reading position. The comment stays attached to today's poster.

Pick one and give the next note, one turn at a time:

> Try the peek. Keep my comment attached to today's poster. Read the sequence back to me.

> Show me the instant I'm looking at yesterday's version.

> Let me try switching twice and finishing my sentence.

You've asked for three different things: a sequence you can edit, a frame you can critique, and an interaction you can play. Stay in words for as many turns as you like. Changing “tap to return” to “swipe back” is one sentence while you're still deciding.

## Watch one desk evolve in four prompts

Here's the same method on Vector, a work assistant that gets you ready for a client call. Each prompt asks for more than the last, and each picture is better for it. Every picture was captured from the [working preview](docs/examples/voice-console/preview.html) (add `?stage=1` to `?stage=4`) by a [rehearsal](dev/tests/vector.mjs) that checks what the prompt asked for before saving the image. Click a picture to open the part of the spec it shows.

### 1 · The first draft

```text
/flow Make me Vector, a work assistant for getting ready for a client call
at 2. Voice monitor with a wireframe orb and mic meter on the left, our
conversation in the middle, Call prep, Call notes and Contacts on the right.
Have Vector find my free time and split it into three jobs.
```

[![The first Vector desk in dark green. On the left a voice monitor with a wireframe orb, a Ready badge and a muted mic meter. In the middle the conversation: you ask for help with the client call at 2 and Vector offers 25 free minutes split into three timed jobs, then asks "Want that as a checklist?". On the right Call prep at 1 of 3 done, Call notes and two contacts. A wide empty band sits under the conversation.](docs/examples/voice-console/stage-1-first-draft.png)](docs/examples/voice-console/initial.flow#L9)

Everything is there and it works. Now look at the middle. The plan sits in a boxed bubble that ends in a question, the composer runs wider than the messages above it, and a band of empty space separates them.

### 2 · Apply the craft

```text
/flow This is great. Just apply the craft to it and clean up the middle
section.
```

[![The same green desk after the craft pass. The rail now has its own column, so the messages and the composer share one right edge. The reply has lost its box for a thin accent rule, the three jobs form one bordered list with done markers, and the closing question has become a status line: Tracked in Call prep, 1 of 3 done.](docs/examples/voice-console/stage-2-clean-conversation.png)](docs/examples/voice-console/vector.flow#L11)

Same content, fewer frames. The call rail moved into its own column, so the transcript and the composer finally line up. The question at the end of the reply became a status line, because the checklist it offered already exists on the right. Ticking a job there marks the same line in the reply.

### 3 · A new palette, a new globe, no wasted space

```text
Change the whole color scheme from green to blues and silvers. Change the
globe. Clean up the whitespace at the top of the middle and push the
conversation up into it. Use the empty space below the mic input.
```

[![Vector in deep blue and silver. The heading above the conversation is gone and the transcript starts at the top of the column, now holding a second exchange about the two open decisions. On the left a wireframe globe with a dotted orbit and a moving marker. Under the mic meter an Up next list shows Prep, the Client call marked next and Follow-up, with a Join button below it.](docs/examples/voice-console/stage-3-blue-silver.png)](docs/examples/voice-console/vector.flow#L23)

The palette changed in one place, the color tokens, so every border and highlight followed. The conversation reclaimed the top of its column and now has room for the next question: which decisions are still open, and who owns them. The empty space under the mic now holds the afternoon, with the call nineteen minutes away.

### 4 · Finish it, and take it to a phone

```text
Keep cleaning it up: smaller radii, gradients and shadows. Split the right
panel into cards and space them on one standard gap. Be creative with the
user's journey. Then show me the finished desk on a phone.
```

[![The finished desk, described at the top of this page: three rail cards on one 12 px gap with small radii and soft shadows, suggestion chips under Vector's answer, a full-width Join client call button, and the bottoms of the Join button, the message box and the last rail card on one line.](docs/examples/voice-console/stage-4-finished.png)](docs/examples/voice-console/vector.flow#L51)

The journey now leads somewhere. Vector's answer names who decides each open question and offers the next step as a chip: draft the ask for Maya, or add both decisions to the notes. Contacts say what each person owns, and Share prep sends the plan to them. The rail cards sit on one gap, and the left column, the composer and the rail all end on the same line.

[![The finished desk on two 390 px phone screens side by side. The first opens on a compact voice row with a small globe, the Ready badge and the mic meter, then the next call with a Join button, then the latest exchange about the open decisions above the message box. The second shows the same session after tapping Draft the ask for Maya: the message box has grown to show the whole drafted question, and below it Call prep at 2 of 3 done, Call notes and Contacts with Share prep.](docs/examples/voice-console/stage-4-mobile.png)](docs/examples/voice-console/vector.flow#L57)

On the phone the voice monitor folds into one row, the day collapses to the call you're about to join, and the conversation opens on the latest exchange. Tap a suggestion and the message box grows to show the whole draft, with the rail cards right below it.

## Read the spec behind it

Here's what Flow wrote for the answer that leads to action, from [`vector.flow`](docs/examples/voice-console/vector.flow#L29):

```text
4  user asks "What are the open decisions?"
   -> transcript: Vector answers with two decisions, each with the person who owns it
   -> suggestions: [Draft the ask for Maya] and [Add to call notes] under the answer

5  user activates [Draft the ask for Maya]
   -> [Message Vector]: "Draft the question for Maya about the launch date."; nothing sent
   @ focus -> [Message Vector], caret at the end
```

Each numbered beat pairs something a person does with what anyone can check afterwards. Beat 5 fills the message box, sends nothing and leaves your caret ready to edit. A designer can read it aloud and a developer can turn each line into an assertion. The [rehearsal](dev/tests/vector.mjs) does that for each stage, and it saves each image only after the checks before it pass.

- [The first draft](docs/examples/voice-console/initial.flow) and [the finished desk](docs/examples/voice-console/vector.flow)
- [The working preview](docs/examples/voice-console/preview.html), which opens from a checkout with no server or packages. Add `?stage=1` to `?stage=4` to step through the evolution.

## Go deeper

### Start from a screen you already have

Give the agent the page's file path, its local URL or a screenshot, and describe a task you've watched someone do:

```text
/flow review-page Look at our order queue. A dispatcher reassigns three
orders while a new one arrives. Where do they lose their place? Show me
the first thing you'd change and how I'd test it.
```

Flow returns ranked observations and the cheapest test for the leading idea. It doesn't edit your product until you ask for product work. [Page review](.claude/skills/flow/references/page-review.md)

### Turn a named moment into a picture

A spec's header names the moments worth drawing. Vector's revised spec says `# RENDER 8, 10, 12`: the unfinished draft, page two of Shortcuts and the phone. Ask for a preview once the spec is settled. Flow checks it with `lint --settled`, renders those moments as one image or one labeled strip, and names the beats it left out. A still image proves appearance only. [Component specs](.claude/skills/flow/references/component-spec.md) · [Image previews](.claude/skills/flow/references/previews.md)

### Rehearse timing, motion and interruptions

Ask for a prototype when the question is about time: a held response, a second click, typing while something arrives, a panel dismissed halfway through its entrance. Flow builds it outside your project, gives it a reset and a URL that opens on the awkward moment, and replays the main path and one recovery.

The Flash-era trick worth keeping is continuity. One thing exits, another takes its place, and your eye knows where to go next. Give motion a job and Flow can design the curve around it. A quadratic ease-in (`t²`) starts gently and accelerates as something leaves. A quadratic ease-out (`1 − (1 − t)²`) covers most of its distance early and settles where you need to read. At half the time, one has covered a quarter of its distance and the other three quarters.

```text
/flow refine the Shortcuts panel. Compare a short drop from the button with
a plain fade. Let me press Escape halfway through either one. With reduced
motion, show it in place.
```

“Punch,” “ricochet” and “skip” are directions you can give, like notes to an animator. The person at the keyboard should never wait for the flourish. [Prototyping](.claude/skills/flow/references/prototyping.md) · [Motion and easing](.claude/skills/flow/references/transitions.md) · [Verification](.claude/skills/flow/references/verification.md)

### Move an accepted interaction into your app

```text
/flow integrate the revised Shortcuts panel into our app. Use our
components and test runner. Check every beat in the spec and tell me
where the result differs from the prototype.
```

Flow implements in your project's conventions, asks before adding a dependency, and checks each beat in your own runner. `flow-script.mjs skeleton` prints a Playwright outline with one test per path if you'd rather write the tests yourself. [Integration](.claude/skills/flow/references/integration.md)

### Check a spec yourself

From the repository root, with Node.js 20 or later. In your own project, swap the skill path for `.agents/skills/flow/` or `.claude/skills/flow/`.

```sh
node .claude/skills/flow/scripts/flow-script.mjs lint docs/examples/voice-console/vector.flow --settled
# 12 beats, 4 paths, 0 errors, 0 warnings

node .claude/skills/flow/scripts/flow-script.mjs readback docs/examples/voice-console/vector.flow
node .claude/skills/flow/scripts/flow-script.mjs revdiff docs/examples/voice-console/initial.flow docs/examples/voice-console/vector.flow

# Replays the four stages and the phone view in Chromium. Add --capture to rewrite the PNGs.
node dev/tests/vector.mjs
```

The rehearsal borrows Playwright from `SCENE_PLAYWRIGHT` or `playwright` and accepts a browser path in `SCENE_BROWSER_PATH`.

| Your agent | The command line |
| --- | --- |
| Asks about the job, proposes options and writes the beats | `lint` checks the structure and flags vague words, a missing failure branch, a missing any-time event or a missing focus line |
| Marks guesses `(assumed)` and new branches `(added)` until you accept them | `lint --settled` fails while those markers, an open question or an unknown `RENDER` beat remain |
| Explains the flow in conversation | `readback` prints one plain sentence per beat |
| Revises the same file when you change your mind | `revdiff` lists added, removed and changed beats by number |
| Builds previews and prototypes and judges them at actual size | `preview.mjs` renders a PNG. A rehearsal such as `vector.mjs`, or your own tests, checks behavior |

The agent's judgment is a proposal. The commands are checks anyone can repeat.

### Make Flow yours

When an interaction feels right, save its spec beside the preview and write down the decision worth keeping. “Return focus to the shortcut button when I dismiss its panel” is a piece of product taste you can teach Flow, and tomorrow it can apply that lesson to a booking calendar. Put a few concrete preferences in your project's `AGENTS.md` or `CLAUDE.md`, or adapt your copy of the [craft guide](.claude/skills/flow/references/craft.md), [structure guide](.claude/skills/flow/references/structure.md) or [skinning guide](.claude/skills/flow/references/skinning.md). Give Flow a different screen with the same brief. Keep a rule if it helps the next screen, and narrow it if every screen starts to look like the last one.

More worked examples, each a readable script with a page you can play: the [contact form](.claude/skills/flow/assets/examples/save-contact/), the [vendor wizard](.claude/skills/flow/assets/examples/vendor-wizard/), the [stable list](.claude/skills/flow/assets/examples/stable-list/) and the [skinned console](.claude/skills/flow/assets/examples/skinned-console/).

## Updating Flow

A copied folder or extracted archive doesn't update itself. Paste this into the same agent when you want a newer version:

```text
Check my installed Flow version against the latest published release at
https://github.com/ralleh-ai/flow. Tell me what changed. Compare my installed
files with their original release first. If I customized them or you cannot
identify the original version, show me before replacing anything. Otherwise,
update the skill, verify the bundled scripts, and record the new release tag.
```

## Installation paths and requirements

Download [flow.tar.gz](https://github.com/ralleh-ai/flow/releases/latest/download/flow.tar.gz) and extract its single `flow/` folder into the skills directory for your host. The archive has no version file, so note the release tag you downloaded. Codex needs Flow 2.11.0 or later. Claude Code works with every release.

| Host | Project install | Personal install | Start with |
| --- | --- | --- | --- |
| Codex | `.agents/skills/flow/` | `~/.agents/skills/flow/` | `$flow` |
| Claude Code | `.claude/skills/flow/` | `~/.claude/skills/flow/` | `/flow` |

```sh
mkdir -p .agents/skills        # or .claude/skills
tar -xzf flow.tar.gz -C .agents/skills
```

**From a checkout.** Copy the whole [.claude/skills/flow](.claude/skills/flow/) folder into your host's skills directory. Claude Code started in this repository loads it directly. Release work and tests are described in the [development checks](dev/README.md).

**Requirements.** The tools need Node.js 20 or later and no packages. Previews and rehearsals borrow an existing Playwright, and `preview.mjs` falls back to headless Chrome or Edge for simple states. Flow adds nothing to your project's dependencies or configuration.

[Changelog](CHANGELOG.md) · [License](LICENSE)
