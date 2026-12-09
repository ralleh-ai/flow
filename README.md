# Flow

**Prototype a web interface by talking through it.** Give Codex or Claude Code a rough idea, a screenshot, or a page that already works. Flow helps you try different ways to do the job, keep the decisions you like, and draw the moment you want to see.

“Move those shortcuts out of the way. I need that space for my call notes.” That's a design direction you can give Flow. You can spend the next turn asking where the notes go on a phone. The HTML, CSS, and JavaScript can wait while you work that out in words.

![Vector desktop with the shortcuts tucked away and call preparation, notes, and contacts visible beside an unfinished message](docs/examples/voice-console/call-workspace.png)

[Get started](#get-started) · [See the four prompts that shaped this screen](#watch-one-design-change-in-four-turns)

## Get started

### 1. Give your design a home

Open Codex or Claude Code and choose a folder for your project. An empty folder called **My first Flow** works. A prompt is simply a message you type into the agent’s chat. Paste the install message for the app you opened.

**In Codex**

```text
Install the latest published release of Flow from https://github.com/ralleh-ai/flow
in .agents/skills/flow for this project. Use the flow.tar.gz release asset.
Verify the installed skill and its bundled scripts, record the release tag
beside the installed folder for future updates, and show me how to invoke $flow.
```

**In Claude Code**

```text
Install the latest published release of Flow from https://github.com/ralleh-ai/flow
in .claude/skills/flow for this project. Use the flow.tar.gz release asset.
Verify the installed skill and its bundled scripts, record the release tag
beside the installed folder for future updates, and show me how to invoke /flow.
```

Once the agent confirms the install, start a new chat in the same folder. The first word calls the skill: type **$flow** in Codex or **/flow** in Claude Code. After that, you can keep talking normally.

### 2. Sketch with a sentence

Imagine you’re art-directing a portfolio review. Your client is looking at a poster, halfway through a comment, when they want to compare the previous version. That moment is enough for a first brief. Paste this into Codex, or change the first word to /flow for Claude Code.

```text
$flow I’m designing a portfolio review. My client is halfway through a
comment on a poster and wants to peek at yesterday’s version. Talk me
through two ways that could work. What stays in view? What happens to
the unfinished comment? Keep this first pass in words.
```

Read the answer like a storyboard. One idea might put the posters side by side. Another might let you hold a key to peek at yesterday’s version. Picture your client using a phone with one thumb. Which idea would you keep? Where would you change it?

### 3. Give one direction at a time

Pick an idea and give the next note as you would to another designer. Each of these is a separate turn.

> Let’s try the peek. On a phone, tap to see yesterday, then tap again to return. Keep my half-written comment attached to today’s poster. Write those steps down and read them back to me.

> Show me just the moment I’m looking at yesterday’s poster. I want to judge whether the version label is clear and whether I can still see my draft.

> Now let me try it. Start with “Could we warm up the shadows” already typed. Let me switch versions twice and finish the sentence.

You’ve just asked for three different things: a sequence you can edit, a frame you can critique, and an interaction you can play. Stay in words for as many turns as you like. Changing “tap again to return” to “swipe back” is a one-sentence revision while you’re still deciding.

## Watch one design change in four turns

Here’s the same process on Vector, a voice assistant for preparing a client call. Each picture answers the question in the prompt above it. Click an image to inspect the written interaction behind it.

### 1 · A desk for one decision

> /flow We go to press at four. At two, Maya has to approve the cover stock. Build Vector, a voice desk I can use to prep that call. Put its mic meter and output orb on the left, our conversation in the middle and three shortcuts on the right. Have Vector tell me what Maya needs to decide, then break my 25 minutes of prep into three jobs. Write the flow, then show me the dark desktop with the mic muted.

![Northline Press conversation flanked by a quiet voice monitor and three permanent shortcuts](docs/examples/voice-console/dark-desktop.png)

The transcript holds the whole plan. Try finding the one thing Maya still owes you while the shortcut column sits idle.

### 2 · Give the call the right rail

> I need that space during the call. Put Shortcuts behind a button at the top right. Pull the three jobs out of the reply into Call prep. Put Maya’s stock preference and Jordan’s deadline in Call notes. Keep their names and roles just below. Checking off a task should mark its source line in the conversation. Check off the first two tasks. I’ve started typing “Before Jordan releases the plates:” — leave that in the composer. Show me this moment with Shortcuts closed.

![Two completed tasks, the client’s preference, the production deadline and an unfinished draft](docs/examples/voice-console/call-workspace.png)

Follow the last unchecked line across the desk. Maya still owes you sign-off. Her stock preference and Jordan’s deadline are both in view while you write.

### 3 · Interrupt me halfway through a sentence

> Open Shortcuts over my prep and notes. I still need to see my draft and who’s on the call. Give me three actions per page. Let me read the exact approval question before choosing it. Show page two with “Ask for sign-off” selected by keyboard. If I press Escape, keep every word. If I choose the action, add the question after my draft and put the cursor at the end. I’ll decide when to send.

![Page two overlaps the working rail with Ask for sign-off focused and the unfinished draft visible](docs/examples/voice-console/shortcuts-open.png)

Look at the words already in the message box. Press Escape and they stay exactly as typed. Choose the highlighted shortcut and its question appears after them, ready to edit. That's the decision hiding inside “add a popover.”

### 4 · Take the unfinished work onto a phone

> Choose “Ask for sign-off.” Now show this same session at 410 pixels in light mode. Keep my two completed tasks marked in both places. Wrap my whole draft so I can read it before sending. Keep the voice monitor small, the conversation scrollable and the prep, notes and contacts beneath it. I should still have exactly one task left.

![Light mobile workspace with the complete unsent approval question and two of three tasks checked](docs/examples/voice-console/light-mobile.png)

Read the draft from beginning to end. The operator’s opening words and the shortcut’s question sit in one editable message. Maya’s approval is still outstanding.

[Read the first sketch](docs/examples/voice-console/initial.flow) · [Read the revised interaction](docs/examples/voice-console/voice-console.flow)

**Play both endings.** Open the [local preview](docs/examples/voice-console/preview.html) from a checkout. The [rehearsal notes](docs/examples/voice-console/FLOW.md) give the exact keys and expected outcomes. Voice signals and replies use fixtures.

## Steal a little stagecraft

The Flash-era trick worth keeping is continuity. One thing exits, another takes its place, and your eye knows where to go next. Open Shortcuts while a draft is waiting. Watch the panel arrive, then dismiss it halfway through. Your eye should land on the trigger and your words should still be there. [Motion and easing](.claude/skills/flow/references/transitions.md)

For a more tactile experiment, open the [skinned console](.claude/skills/flow/assets/examples/skinned-console/) and inspect how its replaceable surfaces fit the controls. For a quieter one, filter the [stable list](.claude/skills/flow/assets/examples/stable-list/), delete its last visible item, and undo. Both are small enough to take apart.

When an interaction feels right, save its script beside the preview and write down the decision worth keeping. “Return focus to the shortcut button when I dismiss its panel” is a piece of product taste you can teach Flow. Tomorrow it can use that lesson on a booking calendar.

## Updating Flow

Paste this into the same agent when you want a newer version.

```text
Check my installed Flow version against the latest published release at
https://github.com/ralleh-ai/flow. Tell me what changed. Compare my installed
files with their original release first. If I customized them or you cannot
identify the original version, show me before replacing anything. Otherwise,
update the skill, verify the bundled scripts, and record the new release tag.
```

## Installation paths and requirements

Download [flow.tar.gz](https://github.com/ralleh-ai/flow/releases/latest/download/flow.tar.gz) and extract its single `flow/` folder into the skills directory for your host. From a checkout, copy the entire [.claude/skills/flow](.claude/skills/flow/) folder instead. The scripts require Node.js 20 or later.

| Host | Project install | Personal install | First prompt |
| --- | --- | --- | --- |
| Codex | `.agents/skills/flow/` | `~/.agents/skills/flow/` | `$flow review-page our call workspace` |
| Claude Code | `.claude/skills/flow/` | `~/.claude/skills/flow/` | `/flow review-page our call workspace` |

Open the agent in your consumer project. Use `$flow` in Codex wherever a walkthrough says `/flow`. Both read the same specs and run the same commands.

## What the text buys you

A `.flow` file gives each action a numbered beat. The component header names its purpose, states, open questions, and the moments worth rendering. A reviewer can say “change beat 9” and point to the exact behavior under discussion. A developer can replay that beat against the implementation. The CLI checks the writing. Your agent prepares the visual preview or working prototype when you ask.

Try these from the repository root with Node.js. The first reads the Vector interaction back in plain language. The second checks the spec for handoff, including unresolved decisions and references to missing render beats.

```sh
node .claude/skills/flow/scripts/flow-script.mjs readback docs/examples/voice-console/voice-console.flow
node .claude/skills/flow/scripts/flow-script.mjs lint --settled docs/examples/voice-console/voice-console.flow
```

[Component spec format](.claude/skills/flow/references/component-spec.md) · [Preview guide](.claude/skills/flow/references/previews.md) · [Prototyping guide](.claude/skills/flow/references/prototyping.md) · [Development checks](dev/README.md) · [Changelog](CHANGELOG.md) · [License](LICENSE)
