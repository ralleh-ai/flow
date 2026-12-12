# Flow

**Design in conversation. See one moment at a time.**

[![Four Voice Note App screens: a black-and-white wireframe, a lavender feature study with a meter and shortcut stack, a blue-and-silver prototype with Shortcuts open over the voice monitor, and a browser capture of the polished note editor.](docs/examples/voice-notes/journey.png)](#watch-a-voice-note-app-evolve-in-four-turns)

Flow is a design skill for Codex and Claude Code. Start with a voice note idea, talk through the next change, and get a small SVG proof in chat. Once the design feels right, lock the moment and capture the working page in headless Chromium.

**[Get started](#get-started)** · [Try the four prompts](#watch-a-voice-note-app-evolve-in-four-turns) · [Choose a renderer](#svg-in-chat-headless-at-lock)

## Why talk it through first

When you code by hand, nudging a style and refreshing the browser is quick. When an agent writes the page, every exploratory question becomes a rewrite of HTML, CSS and JavaScript, so even a small revision turns into implementation work. Flow gives you a cheaper place to think. The interaction lives in a short, readable `.flow` document that you compare and revise. When a moment matters, Flow renders that moment. When timing, focus, motion or an interruption matters, it builds the prototype.

“Hide the shortcuts” raises a design question: what uses the recovered width, and what happens to the note I’m editing when I open the panel again? The [walkthrough below](#watch-a-voice-note-app-evolve-in-four-turns) follows that decision from a chat sketch to the working app.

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

## Watch a Voice Note App evolve in four turns

These are copyable prompts with illustrative replies. Each turn keeps the same job in view: capture one thought about a print proof and save it as a useful note. The first three frames are SVG design proposals. The fourth is a browser capture of the working fixture.

### 1 · Wireframe

> **You:** Give me a new Voice Note App flow. Set up the example in one folder. Start with one conversation turn and a record button. Show me a black-and-white wireframe with no imagery as an SVG chat card.
>
> **Flow:** The first beat gives recording one prominent action and leaves a clear place for the captured note. You can decide whether that order works before choosing a voice icon or palette.

[![Grayscale Voice Notes wireframe with text, a conversation area and one Record note button.](docs/examples/voice-notes/01-wireframe.svg)](docs/examples/voice-notes/voice-notes.flow#L11)

### 2 · Explore controls

> **You:** Try a lavender palette. Add a mic input EQ, a voice icon and a short chat list with a sample transcript. Experiment with a shortcuts stack beside it: Summarize, Pull actions and Save as note. Show me that arrangement as an SVG.
>
> **Flow:** The meter stays with the recorder. The stack sits beside the transcript, where the actions make sense, but it forces the prompt onto two lines. That gives us a reason to try a popover next.

[![Lavender Voice Notes study with a voice icon, input EQ, sample transcript and three visible shortcuts.](docs/examples/voice-notes/02-explore.svg)](docs/examples/voice-notes/voice-notes.flow#L15)

### 3 · Build the prototype

> **You:** Prototype the whole app. Make the globe rotate with a subtle wobble, move the shortcuts behind a button, and use a blue and silver color scheme. Show the SVG chat card with Shortcuts open over the voice monitor. Keep the transcript at full width.
>
> **Flow:** The open popover covers part of the voice monitor while the transcript and review action stay in place. In the working prototype, opening Shortcuts focuses the first action. Escape closes it, returns focus to the button, and leaves the draft intact.

[![Blue-and-silver prototype sketch with the Shortcuts popover open under its trigger. Summarize, Pull actions, and Save as note cover part of the voice monitor. The transcript and review action retain their full width below.](docs/examples/voice-notes/03-prototype.svg)](docs/examples/voice-notes/voice-notes.flow#L28)

### 4 · Lock and capture

> **You:** Polish the review and save step. Keep my draft editable, let Escape close Shortcuts and return focus, and honor reduced motion. Lock the review moment. Render the final card headless.
>
> **Flow:** The final preview shows the editable note before Save. I replayed Escape, draft preservation, save and blank validation in the browser. The recording and transcript are fixtures.

[![Headless capture of the polished Flow voice note prototype. A cool-blue globe floats above the input EQ, Shortcuts is tucked into the header and an editable Unsaved note ends in a silver Save note button.](docs/examples/voice-notes/04-locked.png)](docs/examples/voice-notes/voice-notes.flow#L33)

[Read the Flow spec](docs/examples/voice-notes/voice-notes.flow) · [Run the prototype from a checkout](docs/examples/voice-notes/README.md) · [See the original Vector voice desk](docs/examples/voice-console/README.md)

## SVG in chat, headless at lock

| | SVG sketch | Headless Chromium |
| --- | --- | --- |
| Use it when | You’re deciding layout, hierarchy, or placement and want a quick chat card. | You’ve approved the design and want a frame from the working app. |
| Input and output | Draw the named state as a compact SVG. If chat needs PNG, rasterize the SVG with an available converter. | Open the HTML at the named state, rehearse the interaction, and capture the rendered page. |
| What to judge | Composition, relative spacing, labels, and which controls share the frame. | Actual layout, fonts, assets, and component sizing. Rehearse behavior separately. |

See the **[same review moment side by side](docs/examples/voice-notes/README.md#compare-the-locked-review)**. The SVG represents the intended composition. The browser renders the implemented page. Globe rotation and keyboard behavior are visible when you play the prototype.

**Force a renderer for one turn.** Say “Show this moment as a compact SVG chat card” or “Capture this moment from the working page in headless Chromium.” For terminal reproduction, see the [example commands](docs/examples/voice-notes/README.md).

**Save a project preference.** Put this in your project's `AGENTS.md` or shared agent instructions. In conversation, you can ask Flow to save it there for you.

```text
During exploration, render only the named moment as a compact SVG chat card.
When I say “lock this design,” lint the .flow spec, rehearse the working
prototype, then capture the named moment in headless Chromium.
If I name a renderer for one turn, use it for that turn.
```

Lock is an explicit approval in the conversation. To request the same final capture without saving a preference, say “At the end, render headless when I lock it.”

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

A spec's header names the moments worth drawing. The Voice Note App uses `# RENDER 1, 2, 5, 6`: the first composition, the shortcut stack, the open popover, and the locked review. Flow checks the spec with `lint --settled` before rendering. [Component specs](.claude/skills/flow/references/component-spec.md) · [Image previews](.claude/skills/flow/references/previews.md)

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
