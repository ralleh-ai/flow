# Vector · Press proof review

The worked example behind the root README's [four-turn walkthrough](../../README.md#watch-one-design-change-in-four-turns). The prompts and images live there. This folder holds what made them.

| File | What it is |
| --- | --- |
| [initial.flow](initial.flow) | The first sketch: three permanent shortcuts in the right column |
| [voice-console.flow](voice-console.flow) | The revised interaction: prep, notes and contacts in the column, Shortcuts over the work, both endings, the phone |
| [preview.html](preview.html) | The working preview. Open it from a checkout; it needs no server or packages. `?version=1` shows the first sketch, `?theme=light` the light theme. |
| [FLOW.md](FLOW.md) | Both endings to try by hand, with the keys and what should happen |
| `dark-desktop.png`, `call-workspace.png`, `shortcuts-open.png`, `light-mobile.png` | The four frames, written by the rehearsal |

| Frame | Spec | What the rehearsal checks before saving it |
| --- | --- | --- |
| [dark-desktop.png](dark-desktop.png) | [initial START](initial.flow#L9) | Three permanent shortcuts in the column |
| [call-workspace.png](call-workspace.png) | [beat 8](voice-console.flow#L53) | Two of three tasks checked in the prep and in Vector's reply; the unfinished draft |
| [shortcuts-open.png](shortcuts-open.png) | [beat 10](voice-console.flow#L65) | Page 2 of 2; "Ask for sign-off" focused; the panel covers prep and notes; contacts, composer and column don't move |
| [light-mobile.png](light-mobile.png) | [beat 12](voice-console.flow#L83) | Same session at 410 px in light mode: the whole draft, 2 / 3 done, nothing sent, no horizontal scroll |

Between frames 3 and 4 the rehearsal presses Escape ([beat 11a](voice-console.flow#L76)) and checks that the draft is unchanged and focus is back on Shortcuts. It then chooses "Ask for sign-off" ([beat 11](voice-console.flow#L70)) and checks that the question follows the draft after one space, the panel is closed, the caret is at the end and nothing is sent. At the end, Enter sends exactly one message.

From the repository root, with Node.js 20 or later and Playwright:

```sh
node .claude/skills/flow/scripts/flow-script.mjs lint docs/examples/voice-console/voice-console.flow --settled
node .claude/skills/flow/scripts/flow-script.mjs revdiff docs/examples/voice-console/initial.flow docs/examples/voice-console/voice-console.flow
node dev/tests/vector.mjs            # check both endings and all four frames
node dev/tests/vector.mjs --capture  # the same, and rewrite the PNGs
```

Desktop frames are 1240 × 720 CSS px at 2×, cropped to the desk. The phone frame is the full page at 410 CSS px and one image pixel per CSS pixel. Voice signals, replies and the clock are fixtures.
