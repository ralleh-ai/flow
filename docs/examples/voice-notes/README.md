# Voice Note App

The root README follows one app through four design turns. [voice-notes.flow](voice-notes.flow) records the behavior. Open `preview.html?moment=shortcuts` from a checkout to see the open popover, or [preview.html?moment=review](preview.html?moment=review) for the locked review. The prototype uses a simulated mic and transcript and keeps saved notes in the page session.

| Frame | Evidence |
| --- | --- |
| [Wireframe](01-wireframe.svg) | Grayscale SVG of the starting layout with no imagery |
| [Explore controls](02-explore.svg) | Lavender SVG study of the visible shortcut stack, transcript, and input EQ |
| [Build the prototype](03-prototype.svg) | Blue-and-silver SVG with Shortcuts open over the globe area and a full-width transcript below |
| [Lock and capture](04-locked.png) | Chromium capture of the approved review state |
| [Review as SVG](04-review.svg) | The same review state drawn directly as a proposal for comparison |

## Compare the locked review

| SVG chat proposal | Headless capture |
| --- | --- |
| ![The proposed note review card](04-review.svg) | ![The implemented note review card](04-locked.png) |

Both show the unsaved draft. In the SVG, text wraps at positions chosen in the drawing. The capture shows where the browser wraps the same text using the actual typeface, padding, and textarea width.

## Reproduce the frames

Run from the Flow repository root.

```sh
# Force browser-free SVG sketches.
node dev/voice-note-journey.mjs --svg

# Force the final Chromium capture from the working page.
node dev/voice-note-journey.mjs --headless

# Regenerate the frames and combine them into the README hero.
node dev/voice-note-journey.mjs
```

The SVG pass uses Node alone. Headless capture borrows Playwright from `SCENE_PLAYWRIGHT` or the local package, and can use the Chromium path in `SCENE_BROWSER_PATH`. The composite also borrows Sharp from `FLOW_SHARP` or the local package. The first three frames in the hero come from the SVGs. The last is the screenshot captured after rehearsing the locked moment.

For other working prototypes, force Playwright in Flow’s preview command and pass the query or interaction sequence that reaches the locked moment.

```sh
node .claude/skills/flow/scripts/preview.mjs docs/examples/voice-notes/preview.html \
  --engine playwright --width 440 --height 570 \
  --state "Review | query ?moment=review" --out "<scratch>/voice-note-review.png"
```

To inspect the third moment in Chromium, use `--state "Shortcuts open | query ?moment=shortcuts"`. The README uses the SVG for that moment during exploration.

For the choice between a quick chat render and an exact browser capture, see the [preview guide](../../../.claude/skills/flow/references/previews.md).
