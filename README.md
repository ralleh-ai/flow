# Flow

**A Claude Code skill for designing, prototyping, and testing how web interfaces behave.**

Click Save twice. Switch records while the first one is loading. Deliver the old response last. A polished UI handles all three and still lets the person finish their work.

Flow turns a rough idea into a behavior spec, a small experiment, or a working prototype you can interrupt on purpose. Try different compositions, use your existing components when they matter, and tune the timing until the interface feels like it belongs to your product. Bring the interface you already have, whether it runs on Vue, React, Svelte, Angular, or plain HTML. By default, experiments and evidence live in a temporary directory. Product integration is a separate, explicit step.

## Try one interaction

Start with the awkward moment. In Claude Code, try:

```text
/flow prototype a customer inspector. Open on customer A with a lookup held.
Let me switch to B, then deliver A's result late. Keep B selected and my
draft intact. Give me a reset and an address that opens at that exact moment.
```

You should get an interaction you can play, a repeatable starting point, and a short account of what held up. Then ask Flow to try two approaches that change the experience. For example, compare a persistent inspector that swaps its details with an inspector that opens only when the person needs it. Give both the same late-response test.

## Choose what you need

| If you want to… | Try | You get |
| --- | --- | --- |
| Settle behavior before drawing it | `/flow spec a chat drawer that preserves drafts across scope changes` | Text-only `.flow` files and a lint result for each |
| Challenge an inherited layout | `/flow explore a review queue with two genuinely different compositions` | Alternatives you can compare on the same task |
| Organize a busy page | `/flow structure the review queue, inspector, and shared actions` | A map of what owns state, what stays put, and what changes together |
| Compare one visual idea | `/flow preview what if the filters lived in the inspector?` | One checked still or a labeled state strip |
| Tune an interaction | `/flow refine the detail swap at narrow widths and rehearse a rapid reversal` | A working revision and a replay of the affected transition |
| Reproduce a bug | `/flow audit why the orders list jumps while I am reading it` | Recorded behavior, the first meaningful divergence, and its effect |
| Ship an accepted interaction | `/flow integrate the accepted inspector using our existing components` | Product code and checks for the agreed behavior |

If the task is still fuzzy, start with `/flow coach`. Use `describe` for the sequence of events, `review-page` for opportunities in an existing screen, or `skin` to explore a material treatment.

## A practical prototyping loop

1. **Write down what should survive.** For a save, capture the draft, focus, pending state, rejection, and retry. A `.flow` file makes those decisions easy to review. Use `readback` to read the beats aloud and `revdiff` to see what changed. For a text-only spec, settle open decisions with `lint --settled`, then explicitly ask Flow to render the named moments. [Component specs](.claude/skills/flow/references/component-spec.md)
2. **Pick the smallest useful stage.** Use a dev route or Storybook story when the real shell, tokens, or component kit matter. Use the bundled workbench when you mainly need to control event order or sketch a different interaction. Give the scene a stable URL, synthetic data, a reset, and a way to hold or fail a response. [Prototype surfaces](.claude/skills/flow/references/prototyping.md)
3. **Tune the handoff.** Give outgoing content an exit and new content a readable entrance. Compare the host timing with one alternative on the same fixture. Rehearse an interruption, check reduced motion, and measure first feedback, usable content, and animation completion separately. [Motion and easing](.claude/skills/flow/references/transitions.md#choose-the-easing)
4. **Bring evidence to the decision.** Use a still to compare appearance. Use a replay to test whether someone can finish the task, and record a trace when event order, focus, or flicker is in question. Carry the accepted paths into the host's test runner when you integrate. [Verification](.claude/skills/flow/references/verification.md)

### How this looks in Ralleh

Ralleh's receptionist hub uses real Vue components in the app shell, with synthetic data on a dev-only route. The scenario is in the URL. A reviewer can open a publish failure, an unconfirmed publish, or a team member's view directly and come back to the same state after a revision. That is the pattern worth borrowing for your own app. Put the real component in its real surroundings and make the hard states as easy to reach as the calm ones.

## Play with the workbench

From a cloned checkout, with Node 20 or later:

```sh
node .claude/skills/flow/scripts/workbench.mjs serve
```

Open the printed loopback URL with `?scene=flow&moment=pending` appended. In **Print desk**, replay the unspecified sample while the first lookup is held. Use **Deliver older result** and check that the current sample still asks for clarification. Then choose an ink. Press Ctrl+C in the terminal to stop the server. To edit a scratch copy or export it as one offline HTML file, see the [workbench commands](.claude/skills/flow/references/prototyping.md#workbench-operations).

| Worked example | What to look for |
| --- | --- |
| [Save contact](.claude/skills/flow/assets/examples/save-contact/) | Busy feedback at the button, validation, rejection, and the handoff to the saved record |
| [Vendor wizard](.claude/skills/flow/assets/examples/vendor-wizard/) | Back, reload, and retry with the draft intact |
| [Stable list](.claude/skills/flow/assets/examples/stable-list/) | Filtering, deletion, and undo without losing your place |
| [Skinned console](.claude/skills/flow/assets/examples/skinned-console/) | One interaction with interchangeable visual materials and readable fallbacks |

Each example includes its `.flow` script and a runnable page. The workbench and script tools use Node without extra packages. Image previews use an available Playwright installation or a Chrome or Edge fallback. [Preview options](.claude/skills/flow/references/previews.md#engines)

## Install in Claude Code

Clone the repo and copy the whole `flow` skill folder. Use `~/.claude/skills/` for personal use across projects or `.claude/skills/` in the target repository for a shared project install. For a versioned copy, download `flow.tar.gz` from [Releases](https://github.com/ralleh-ai/flow/releases) and extract its `flow` folder to the same destination. The main branch can include newer guidance. [Claude Code skill locations](https://code.claude.com/docs/en/skills#choose-where-skills-load)

**macOS, Linux, Git Bash**

```sh
git clone https://github.com/ralleh-ai/flow.git
mkdir -p "$HOME/.claude/skills"
cp -R flow/.claude/skills/flow "$HOME/.claude/skills/"
```

**Windows PowerShell**

```powershell
git clone https://github.com/ralleh-ai/flow.git
$skills = Join-Path $HOME '.claude/skills'
New-Item -ItemType Directory -Force -Path $skills | Out-Null
Copy-Item -Recurse -Path flow/.claude/skills/flow -Destination $skills
```

Open Claude Code in your project and type `/flow`. If you just added the skill and it is missing from the command menu, start a fresh session.

## Develop Flow

[Authoring and release checks](dev/README.md) covers unit tests, browser rehearsals, the Claude Code loader, and archive validation. The [coaching evaluation](dev/evals/effectiveness-result.md) includes its scope and model-judge limitations. See the [changelog](CHANGELOG.md) for release history.

[MIT license](LICENSE)
