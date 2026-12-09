# Flow

> “Move those shortcuts out of the way. I need that space for my call notes.”

[![Vector, a dark voice desk. A voice monitor sits on the left and the conversation about Maya's stock approval fills the middle. The right column holds Call prep with two of three tasks checked, Call notes and Contacts. The message box reads "Before Jordan releases the plates:" and a Shortcuts button sits in the top right.](docs/examples/voice-console/call-workspace.png)](docs/examples/voice-console/voice-console.flow#L53)

That sentence produced this desk: the shortcuts went behind a button, and their column now holds the call prep, the notes and the people on the job. Flow is a skill for Codex and Claude Code that lets you design an interface this way. Describe how it should behave, revise in plain words, look at the moment worth judging, and ask for a working prototype when you need to feel it. Your next direction can be just as ordinary: *“What happens to my sentence if I open Shortcuts?”*

**[Get started](#get-started)** · [Watch the four prompts that shaped this desk](#watch-one-design-change-in-four-turns)

## Why talk it through first

When you code by hand, nudging a style and refreshing the browser is quick. When an agent writes the page, every exploratory question becomes a rewrite of HTML, CSS and JavaScript, so even a small revision turns into implementation work. Flow gives you a cheaper place to think. The interaction lives in a short, readable `.flow` document that you compare and revise. When a moment matters, Flow renders that moment. When timing, focus, motion or an interruption matters, it builds the prototype.

“Move Shortcuts to the top right” sounds cosmetic until you ask three more questions. What earns the space it leaves? What does the open panel cover? What happens to the sentence I was typing when I choose a shortcut? The [walkthrough below](#watch-one-design-change-in-four-turns) follows those questions from the first message to a phone.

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

## Watch one design change in four turns

Here's the same method on Vector, a voice desk for preparing a client call. Each picture was captured from the [working preview](docs/examples/voice-console/preview.html) by a [rehearsal](dev/tests/vector.mjs) that drives the real controls and checks the result before saving the image. Click a picture to open the line of the spec it shows.

### 1 · A desk for one decision

```text
/flow We go to press at four, and at two Maya has to approve the cover
stock. Make me Vector, a voice desk for prepping that call. Put Vector's
profile across the top, a small mic meter and wireframe speaking orb on the
left, our conversation in the middle, and three shortcuts on the right.
Have Vector tell me what Maya needs to approve and split my 25 minutes into
three jobs. Write the interaction first, then show me the desktop with the
mic muted.
```

[![The first Vector desk in dark mode. On the left, a voice monitor with a still wireframe orb, a Ready badge and a muted mic meter. In the middle, the 2:00 PM press proof review: Vector says to get Maya's stock approval in writing and lists three timed prep jobs. On the right, a Shortcuts column with Check my calendar, Summarize notes and Make a checklist. The message box is empty.](docs/examples/voice-console/dark-desktop.png)](docs/examples/voice-console/initial.flow#L9)

The conversation carries the strongest type, so your eye lands on what Maya has to approve. Now look at the right column. Three general-purpose buttons get as much room as the plan itself, and the plan is stuck inside one reply.

### 2 · Give the call the right column

```text
I need that right column during the call. Move Shortcuts behind a button
in the top right. Use the space for Call prep, Call notes, and Contacts.
Pull the prep jobs from Vector's reply and tick them off there too. I've
checked off two and started typing "Before Jordan releases the plates:".
Show me the desk with Shortcuts closed.
```

[![The same desk and conversation. Shortcuts is now a button in the top right. The right column shows Call prep at 2 of 3 done, Call notes with Maya's preference for the warmer uncoated stock and Jordan's 3:30 PM deadline, and Contacts naming Maya Chen, who approves the stock, and Jordan Reyes, who releases the plates. The two finished jobs carry checkmarks in Vector's reply too. The message box reads "Before Jordan releases the plates:".](docs/examples/voice-console/call-workspace.png)](docs/examples/voice-console/voice-console.flow#L53)

Compare it with image 1. The header, voice monitor, conversation and message box haven't moved. The column that held three idle buttons now answers three questions: what's left, what did we learn, and who decides. Follow the one unchecked job across the desk. Maya still owes you sign-off, and the notes tell you exactly what to ask for.

### 3 · Interrupt me halfway through a sentence

```text
Now open Shortcuts over the prep and notes. Keep my draft and the contacts
in view. Give me three actions at a time. Show page two with "Ask for
sign-off" focused so I can read the question before I choose it. Escape
should take me back. Choosing it should add the question to what I've typed.
```

[![The Shortcuts panel open below its button, covering Call prep and Call notes. It shows page 2 of 2 with Check the cutoff, Draft a follow-up and Ask for sign-off. Ask for sign-off has the keyboard focus outline and shows its question, "Maya, can you confirm the uncoated stock in writing by 3:30?". Contacts, the conversation and the unfinished message stay visible and in place.](docs/examples/voice-console/shortcuts-open.png)](docs/examples/voice-console/voice-console.flow#L65)

The panel covers the prep and notes from image 2, which is the cost of opening it. Contacts, the conversation and your unfinished sentence stay exactly where they were. One outline marks the focused action, and its full question is readable before you commit. From here, one key decides the scene: Escape returns you to the button with every word intact, and Enter adds the question to your sentence.

### 4 · Take the unfinished work onto a phone

```text
Choose "Ask for sign-off," then show me this on a phone in light mode.
I want to read the whole message before sending it. Keep my two checks,
make the voice monitor compact, and stack prep, notes, and contacts below
the chat.
```

[![The same session on a 410 px wide phone in light mode. A compact voice monitor sits under the header. The conversation follows, then the message box: "Before Jordan releases the plates: Maya, can you confirm the uncoated stock in writing by 3:30?". Call prep shows 2 of 3 done, followed by Call notes and Contacts.](docs/examples/voice-console/light-mobile.png)](docs/examples/voice-console/voice-console.flow#L83)

This is the same browser session, narrowed and switched to light. Read the message from beginning to end. Your opening words come first and the chosen question follows them. Nothing has been sent, the two checks survived the resize, and the page reads in the order you'd use it on the call.

## Read the spec behind it

Here's what Flow wrote for choosing a shortcut, from [`voice-console.flow`](docs/examples/voice-console/voice-console.flow#L70):

```text
11 user chooses [Ask for sign-off]
   -> [Message Vector]: "Before Jordan releases the plates: Maya, can you confirm the uncoated stock in writing by 3:30?"
   -> transcript: unchanged; nothing is sent until Enter or [Send message]
   -> shortcuts panel: closes and resets to page one; [Shortcuts] aria-expanded=false
   @ focus -> [Message Vector], caret at the end

11a user presses Escape on page two
   -> [Message Vector]: keeps the unfinished draft verbatim
   -> [Call prep]: keeps "2 / 3 done"
   -> shortcuts panel: closes and resets to page one; [Shortcuts] aria-expanded=false
   @ focus -> [Shortcuts]
```

Each numbered beat pairs something a person does with what anyone can check afterwards. Beat 11 keeps your words, adds the question after them and sends nothing. Beat 11a is the way back. A designer can read it aloud and a developer can turn each line into an assertion. The [rehearsal](dev/tests/vector.mjs) does that for both endings, and it saves each image only after the checks before it pass.

- [The first sketch](docs/examples/voice-console/initial.flow) and [the revised interaction](docs/examples/voice-console/voice-console.flow)
- [The working preview](docs/examples/voice-console/preview.html), which opens from a checkout with no server or packages
- [Both endings to try yourself](docs/examples/voice-console/FLOW.md), with the exact keys and what should happen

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
node .claude/skills/flow/scripts/flow-script.mjs lint docs/examples/voice-console/voice-console.flow --settled
# 16 beats, 5 paths, 0 errors, 0 warnings

node .claude/skills/flow/scripts/flow-script.mjs readback docs/examples/voice-console/voice-console.flow
node .claude/skills/flow/scripts/flow-script.mjs revdiff docs/examples/voice-console/initial.flow docs/examples/voice-console/voice-console.flow

# Replays the four frames and both endings in Chromium. Add --capture to rewrite the PNGs.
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
