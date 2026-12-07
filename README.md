# flow

**A Claude Code skill for designing the parts of a web UI that move.**

Submit and wait. Loading, empty and error views. Live lists that update while someone is reading them. Inline editing, drag and drop, uploads, undo, multi-step wizards. These are the places where interfaces jump, flicker, lose focus or lose work, and where a static mockup says nothing.

`/flow` helps Claude design, prototype and verify that behavior. It holds the result to a finished standard: aligned controls, inline validation, feedback at the action, and no jumps.

- **Web only, any stack:** React, Vue, Svelte, Angular, plain HTML.
- **Leaves your project untouched:** no dependencies, no config, no files. Prototypes and previews go to a temporary folder.
- **Starts with a conversation:** it coaches early ideas before it writes code, and asks one or two questions, not a questionnaire.

## Install

Copy the skill folder into your personal skills folder (every project) or one project's `.claude/skills/` folder.

**macOS, Linux, Git Bash**

```sh
git clone https://github.com/ralleh-ai/flow.git
mkdir -p ~/.claude/skills && cp -r flow/.claude/skills/flow ~/.claude/skills/
```

**Windows PowerShell**

```powershell
git clone https://github.com/ralleh-ai/flow.git
Copy-Item -Recurse flow\.claude\skills\flow "$HOME\.claude\skills\flow"
```

Restart Claude Code and type `/flow`. Claude also picks the skill up on its own when a request fits, for example "what should happen when the upload fails?" or "the list blinks when it refreshes".

The bundled scripts need Node 20 or later. Image previews borrow a browser you already have: a Playwright package in your project, or Chrome or Edge. Nothing is installed.

## Try it

```text
/flow describe: the user clicks Save, the button shows a spinner, the form locks, then the list appears
/flow spec chat drawer
/flow audit why the orders list jumps when it refreshes
/flow structure our review screen: queue, inspector, approve/reject, toasts, filter menu
/flow what if the top bar was on the side?
/flow skin the upload control: shiny chrome steel with rusted buttons
/flow (paste a screenshot) make ours feel like this
/flow coach me, I'm not sure what this settings page needs
```

## What you get

| You ask for | You get |
| --- | --- |
| **A flow described** | An interaction script: each step, what the person sees, focus and announcements, the failure and double-click branches, and the checks that would catch each defect |
| **A screen structured** | A map from the whole screen down to single controls: who sizes each part, who owns its state, and its parent, children, siblings, gaps and layers |
| **"Show me" or "what if…"** | One image of the page, a what-if change or a flow's states side by side. One picture, not a gallery |
| **A look made of images** | A skin: materials for each part, images you can swap (tiles, 9-slice frames, sprite animation), a guide to every image, and the plain look kept as the fallback |
| **A screenshot read** | For a reference: the principles worth borrowing, without copying the brand. For your own work: the findings that matter most, with fixes |
| **A page reviewed** | Ranked ideas with value, effort and risk, what to leave alone, and a script for the best one |
| **A prototype** | A working sketch outside your project, opened at its awkward moment |
| **An audit** | A recording of what the page actually did, compared step by step with the script, plus a report of jumps, flicker and lost focus |
| **The real thing** | Code in your project's own conventions and one test per path through the script |

## Worked examples

Each example pairs an interaction script (`.flow`) with the page that implements it. They are written for Claude to learn from, not as a component library. Open any `page.html` in a browser.

| Example | Shows |
| --- | --- |
| [`save-contact`](.claude/skills/flow/assets/examples/save-contact/) | A form: inline validation, a busy submit, server rejection, success at the action |
| [`vendor-wizard`](.claude/skills/flow/assets/examples/vendor-wizard/) | A multi-step wizard: browser Back, reload restore, deep links, edit from review, a retry that never submits twice |
| [`stable-list`](.claude/skills/flow/assets/examples/stable-list/) | A live list: keyed updates, undo, paging and filters with nothing jumping, honest empty states |
| [`skinned-console`](.claude/skills/flow/assets/examples/skinned-console/) | One component in its default look and in a "chrome steel with rusted buttons" skin, with a guide to all 15 images |

## How it's organized

```text
.claude/skills/flow/        the skill: copy this folder to install
  SKILL.md                  entry point: what to deliver for each kind of request
  references/               Guides, loaded only when needed
  scripts/                  flow-script (spec and trace tools), flow-trace (recorder), craft-audit,
                            preview (images), workbench, tune-panel
  assets/examples/          the four worked examples
  assets/workbench/         four prototype scenes with named moments
  tests/                    unit tests
dev/                        authoring only, not part of the skill
  release.mjs               validate, test and package a release
  tests/                    browser tests for every example and script
  evals/                    trigger and effectiveness evaluations, with raw answers
CHANGELOG.md
```

## Evidence

The skill is tested by its behavior, not only by its files:
- The release suite checks bundled example states at 375 and 1280 px in light and dark mode. Use the host failure width for targeted verification.
- Browser tests rehearse the bundled examples, including timing, recovery and input paths.
- Each release checks that Claude Code finds and loads the skill.

In a blind multi-turn coaching evaluation, answers with the skill scored 14/14 against 11/14 without it. See [`dev/evals/effectiveness-result.md`](dev/evals/effectiveness-result.md).

## Develop

```sh
node --test .claude/skills/flow/tests/*.test.mjs
SCENE_PLAYWRIGHT=<path to a playwright package> node dev/release.mjs 2.9.0 --with-browser --with-claude
```

`release.mjs` runs these checks:
- frontmatter, links and syntax
- every unit and browser test
- that Claude Code loads the skill

It writes `deliverables/flow.tar.gz` and confirms that the archive extracts byte for byte. See [`dev/README.md`](dev/README.md) for each test and the environment variables.

Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE)
