# Flow

**Prototype a web interaction by having a conversation about it.**

“Move Shortcuts to the top right.” A small request, until someone opens that panel halfway through writing an approval question. Where does their draft go? What does Escape bring back?

Flow is a skill for Codex and Claude Code for working out questions like these. Give it a screenshot, an existing page, or a job someone needs to do. Your coding agent records the interaction in a readable `.flow` file. You direct the next pass in ordinary language. Ask for a picture when you need to see the layout. Ask for a playable moment when you need to feel where the cursor lands.

Hand-coding made edit → refresh a quick loop. With an AI doing the editing, a ten-second design question can turn into a round of HTML, CSS, and JavaScript changes. Flow lets you try several answers in text before spending a render on the one worth seeing.

## Install Flow

Download [flow.tar.gz](https://github.com/ralleh-ai/flow/releases/latest/download/flow.tar.gz) and extract its single `flow/` folder into the skills directory for your host. From a checkout, copy the entire [.claude/skills/flow](.claude/skills/flow/) folder instead. The scripts require Node.js 20 or later.

| Host | Project install | Personal install | First prompt |
| --- | --- | --- | --- |
| Codex | `.agents/skills/flow/` | `~/.agents/skills/flow/` | `$flow review-page our call workspace` |
| Claude Code | `.claude/skills/flow/` | `~/.claude/skills/flow/` | `/flow review-page our call workspace` |

Open the agent in your consumer project. Use `$flow` in Codex wherever a walkthrough says `/flow`. Both read the same specs and run the same commands.

## Four turns at the drawing board

### 1 · A desk for one decision

> /flow We go to press at four. At two, Maya has to approve the cover stock. Build Vector, a voice desk I can use to prep that call. Put its mic meter and output orb on the left, our conversation in the middle and three shortcuts on the right. Give me a 25-minute agenda and show the same Field Notes cover on both stocks so I can judge the red. Write the flow, then show me the dark desktop with the mic muted.

[![Northline Press conversation flanked by a quiet voice monitor and three permanent shortcuts](docs/examples/voice-console/dark-desktop.png)](docs/examples/voice-console/initial.flow)

The transcript holds the whole plan. Try finding the one thing Maya still owes you while the shortcut column sits idle.

### 2 · Give the call the right rail

> I need that space during the call. Put Shortcuts behind a button at the top right. Pull the three jobs out of the reply into Call prep. Keep the proofs with the reply. Use Call notes for what changed on paper and Contacts for who signs and who releases the plates. Checking off a task should mark its source line in the conversation. Check off the first two tasks. I’ve started typing “Before Jordan releases the plates:” — leave that in the composer. Show me this moment with Shortcuts closed.

[![Two tasks complete, two red stock samples, two named contacts, and an unfinished draft](docs/examples/voice-console/call-workspace.png)](docs/examples/voice-console/voice-console.flow)

Now you can read across the desk. The conversation explains the decision, the same cover makes the warmer stock and the deeper red easy to compare, and the last unchecked task names the person who can settle it.

### 3 · Interrupt me halfway through a sentence

> Open Shortcuts over my prep and notes. I still need to see my draft and who’s on the call. Give me three actions per page. Let me read the exact approval question before choosing it. Show page two with “Ask for sign-off” selected by keyboard. If I press Escape, keep every word. If I choose the action, add the question after my draft and put the cursor at the end. I’ll decide when to send.

[![Page two overlaps the working rail with Ask for sign-off focused and the unfinished draft visible](docs/examples/voice-console/shortcuts-open.png)](docs/examples/voice-console/voice-console.flow)

Compare the composer and the position of the rail with the previous frame. The keyboard highlight marks the next action. One keystroke can now take this scene in two different directions.

### 4 · Take the unfinished work onto a phone

> Choose “Ask for sign-off.” Now show this same session at 410 pixels in light mode. Keep my two completed tasks marked in both places. Wrap my whole draft so I can read it before sending. Keep the voice monitor small, the conversation scrollable and the prep, notes and contacts beneath it. I should still have exactly one task left.

[<img src="docs/examples/voice-console/light-mobile.png" width="330" alt="Light mobile workspace with the complete unsent approval question and two of three tasks checked">](docs/examples/voice-console/voice-console.flow)

Read the draft from beginning to end. The operator’s opening words and the shortcut’s question sit in one editable message. Maya’s approval is still outstanding.

**Play both endings.** Open the [local preview](docs/examples/voice-console/preview.html) from a checkout. The [rehearsal notes](docs/examples/voice-console/FLOW.md) give the exact keys and expected outcomes. Voice signals and replies use fixtures.

## Run Flow on your own screen

Give Flow the page path or a screenshot and describe an interruption someone actually faces. For the Vector example, try this in Codex.

```text
$flow review-page docs/examples/voice-console/preview.html
I have an unfinished message. Walk through opening Shortcuts, paging forward,
and pressing Escape. Where do my words and keyboard focus end up?
```

Then ask for a text-only revision to beat 9, read it back, and request a preview of the affected moment. Ask for a working prototype when you want to try both endings with your keyboard.

## What the text buys you

A `.flow` file gives each action a numbered beat. The component header names its purpose, states, open questions, and the moments worth rendering. A reviewer can say “change beat 9” and point to the exact behavior under discussion. A developer can replay that beat against the implementation. The CLI checks the writing. Your agent prepares the visual preview or working prototype when you ask.

Try these from the repository root with Node.js. The first reads the Vector interaction back in plain language. The second checks the spec for handoff, including unresolved decisions and references to missing render beats.

```sh
node .claude/skills/flow/scripts/flow-script.mjs readback docs/examples/voice-console/voice-console.flow
node .claude/skills/flow/scripts/flow-script.mjs lint --settled docs/examples/voice-console/voice-console.flow
```

## Steal a little stagecraft

The Flash-era trick worth keeping is continuity. One thing exits, another takes its place, and your eye knows where to go next. Open Shortcuts while a draft is waiting. Watch the panel arrive, then dismiss it halfway through. Your eye should land on the trigger and your words should still be there. [Motion and easing](.claude/skills/flow/references/transitions.md)

For a more tactile experiment, open the [skinned console](.claude/skills/flow/assets/examples/skinned-console/) and inspect how its replaceable surfaces fit the controls. For a quieter one, filter the [stable list](.claude/skills/flow/assets/examples/stable-list/), delete its last visible item, and undo. Both are small enough to take apart.

When an interaction feels right, save its script beside the preview and write down the decision worth keeping. “Return focus to the shortcut button when I dismiss its panel” is a piece of product taste you can teach Flow. Tomorrow it can use that lesson on a booking calendar.

[Component spec format](.claude/skills/flow/references/component-spec.md) · [Preview guide](.claude/skills/flow/references/previews.md) · [Prototyping guide](.claude/skills/flow/references/prototyping.md) · [Development checks](dev/README.md) · [Changelog](CHANGELOG.md) · [License](LICENSE)
