# Flow

> “Move those shortcuts out of the way. I need that space for my call notes.”

![Vector, a dark voice desk. A voice monitor sits on the left and the conversation about Maya's stock approval fills the middle. The right column holds Call prep with two of three tasks checked, Call notes and Contacts. The message box reads "Before Jordan releases the plates:" and a Shortcuts button sits in the top right.](docs/examples/voice-console/call-workspace.png)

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

Here's the same method on Vector, a voice desk for preparing a client call. Each picture was captured from the [working preview](docs/examples/voice-console/preview.html) by a [rehearsal](dev/tests/vector.mjs) that drives the real controls and checks the result before saving the image.

### 1 · A desk for one decision

```text
/flow We go to press at four. At two, Maya has to approve the cover stock.
Build Vector, a voice desk I can use to prep that call. Put its mic meter
and output orb on the left, our conversation in the middle and three
shortcuts on the right. Have Vector tell me what Maya needs to decide,
then break my 25 minutes of prep into three jobs. Write the flow, then
show me the dark desktop with the mic muted.
```

![The first Vector desk in dark mode. On the left, a voice monitor with a still wireframe orb, a Ready badge and a muted mic meter. In the middle, the Press proof review: Vector says to get Maya's stock approval and lists three timed prep jobs. On the right, a Shortcuts column with Check my calendar, Summarize notes and Make a checklist. The message box is empty.](docs/examples/voice-console/dark-desktop.png)

The conversation carries the strongest type, so your eye lands on what Maya has to approve. Now look at the right column. It holds three general-purpose buttons and gets as much room as the plan itself, while the plan is stuck inside one reply.

### 2 · Give the call the right column

```text
I need that space during the call. Put Shortcuts behind a button at the
top right. Pull the three jobs out of the reply into Call prep. Put Maya's
stock preference and Jordan's deadline in Call notes. Keep their names and
roles just below. Checking off a task should mark its source line in the
conversation. Check off the first two tasks. I've started typing "Before
Jordan releases the plates:", so leave that in the message box. Show me
this moment with Shortcuts closed.
```

![The same desk and conversation. Shortcuts is now a button in the top right. The right column shows Call prep at 2 of 3 done, Call notes with Maya's preference for the warmer uncoated stock and Jordan's 16:00 deadline, and Contacts naming Maya Chen, who approves the stock, and Jordan Reyes, who releases the plates. The two finished jobs carry checkmarks in the conversation too. The message box reads "Before Jordan releases the plates:".](docs/examples/voice-console/call-workspace.png)

Compare it with image 1. The header, voice monitor, conversation and message box haven't moved. The column that held three idle buttons now answers three questions: what's left, what did we learn, and who decides. Follow the last unchecked line across the desk. Maya still owes you sign-off.

### 3 · Interrupt me halfway through a sentence

```text
Open Shortcuts over my prep and notes. I still need to see my draft and
who's on the call. Give me three actions per page. Let me read the exact
approval question before choosing it. Show page two with "Ask for sign-off"
selected by keyboard. If I press Escape, keep every word. If I choose the
action, add the question after my draft and put the cursor at the end.
I'll decide when to send.
```

![The Shortcuts panel open below its button, covering Call prep and Call notes. It shows page 2 of 2 with Check the cutoff, Draft a follow-up and Ask for sign-off. Ask for sign-off has the keyboard focus outline and shows its question, "Maya, can you sign off on the cover stock?". Contacts, the conversation and the unfinished message stay visible and in place.](docs/examples/voice-console/shortcuts-open.png)

The panel covers the prep and notes from image 2, which is the cost of opening it. Contacts, the conversation and your unfinished sentence stay exactly where they were. One outline marks the focused action, and its full question is readable before you commit. From here, one key decides the scene: Escape returns you to the button with every word intact, and Enter adds the question to your sentence.

### 4 · Take the unfinished work onto a phone

```text
Choose "Ask for sign-off." Now show this same session at 410 pixels in
light mode. Keep my two completed tasks marked in both places. Wrap my
whole draft so I can read it before sending. Keep the voice monitor small,
the conversation scrollable and the prep, notes and contacts beneath it.
I should still have exactly one task left.
```

![The same session on a 410 px wide phone in light mode. A compact voice monitor sits under the header. The conversation follows, then the message box: "Before Jordan releases the plates: Maya, can you sign off on the cover stock?". Call prep shows 2 of 3 done, followed by Call notes and Contacts.](docs/examples/voice-console/light-mobile.png)

This is the same browser session, narrowed and switched to light. Read the message from beginning to end. Your opening words come first and the chosen question follows them. Nothing has been sent, the two checks survived the resize, and the page reads in the order you'd use it on the call.

## Read the spec behind it

Here's what Flow wrote for choosing a shortcut, from [`voice-console.flow`](docs/examples/voice-console/voice-console.flow):

```text
9  user chooses an item in [Shortcuts]
   -> composer: appends the selected prompt after any existing draft, separated by whitespace
   -> transcript: keeps its current turns until the operator sends
   -> shortcuts: closes and resets to page one
   @ focus -> [Message Vector]

9a user dismisses [Shortcuts] with Escape on page two
   -> composer: keeps the unfinished draft verbatim
   -> checklist: keeps the completed tasks
   -> shortcuts: closes and resets to page one
   @ focus -> [Shortcuts]
```

Each numbered beat pairs something a person does with what anyone can check afterwards. Beat 9 keeps your words, adds the question after them and sends nothing. Beat 9a is the way back. A designer can read it aloud and a developer can turn each line into an assertion. The [rehearsal](dev/tests/vector.mjs) does that for both endings, and it saves each image only after the checks before it pass.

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

A spec's header names the moments worth drawing. Vector's revised spec says `# RENDER 12, 8, 10`: the unfinished draft, page two of Shortcuts and the phone. Ask for a preview once the spec is settled. Flow checks it with `lint --settled`, renders those moments as one image or one labeled strip, and names the beats it left out. A still image proves appearance only. [Component specs](.claude/skills/flow/references/component-spec.md) · [Image previews](.claude/skills/flow/references/previews.md)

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
