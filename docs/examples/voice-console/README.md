# Vector voice desk

The example behind the README walkthrough: one desk taken from a first draft to a finished desk in four prompts.

| File | What it is |
| --- | --- |
| [`initial.flow`](initial.flow) | The spec of the first draft (stage 1) |
| [`vector.flow`](vector.flow) | The spec of the finished desk, grown through stages 2 to 4, with the phone view |
| [`preview.html`](preview.html) | The working preview. Opens from a checkout with no server. `?stage=1` to `?stage=4` steps through the evolution; the default is stage 4 |
| `stage-1-first-draft.png` to `stage-4-finished.png`, `stage-4-mobile.png` (the finished desk's first phone screen), `journey.png` (the README header: all four steps on a phone) | Frames and composites captured by [`dev/tests/vector.mjs`](../../../dev/tests/vector.mjs) after its checks pass |
