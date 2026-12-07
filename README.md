# Flow

Give Claude Code a plain form, an existing screen, or a few sentences about a job someone needs to do. Flow helps you spot the interface an AI reaches for by habit and try a more considered one. A table with an Edit button on every row might be perfectly reasonable. Watch someone change six prices while comparing them to the rows above, though, and that sixth trip through a modal starts to look like a design brief.

You can do the first design pass entirely in conversation. Ask for alternatives, settle the behavior in a small `.flow` text file, then ask for an image of the moments worth seeing. When the question is how it *feels*, ask for a working prototype you can interrupt, reset, and play again. Each step is useful on its own.

## Try it on a screen you know

Copy the whole [flow folder](.claude/skills/flow/) into your project's `.claude/skills/` directory so you have `.claude/skills/flow/SKILL.md`. Open Claude Code in that project. For a personal install across projects, use `~/.claude/skills/` instead. Versioned copies are available as `flow.tar.gz` on the [releases page](https://github.com/ralleh-ai/flow/releases).

Start with a task you have actually watched someone do. Give Claude the page's file path or attach a screenshot, then try this prompt with your own details.

```text
/flow review-page Look at our service price list. An owner updates six prices
after a supplier increase. Where do they lose their place? Which controls
belong together? Show me the first thing you'd change and how I'd test it.
```

Starting from a blank page? Try `/flow explore an owner updating six service prices while comparing neighboring rows`. Ask for two layouts that change **how the work gets done**. An inline price field keeps neighboring prices in view. A persistent editor beside the list earns its space if the owner also needs to compare rates, units, and effective dates. You can choose between those ideas before anyone picks a border radius.

## Take one idea from words to pixels

Suppose you choose inline editing. Here is one conversation you can borrow.

### 1. Decide what happens

```text
/flow spec the inline price editor. I can tab from one price to the next.
Enter saves that row. Keep its old price visible until the save succeeds.
If it fails, keep my draft. Show me what we'd need to decide before drawing.
```

Flow returns a file such as `service-price--edit.flow` and a lint result. Each numbered beat pairs an action with what the person sees next. The header records the component's purpose, states, moments to render, and open questions. This pass ends in text. A review can be as small as *“At the failure beat, put Retry beside my draft. If I've moved to another row, leave my focus there.”*

Ask for a `readback` to hear the beats in plain language. Accept, revise, or strike proposed branches, then ask Flow to run `lint --settled`. That check catches unresolved markers, open questions, and render beats that don't exist. If behavior changes later, edit the same spec first. [Component spec format](.claude/skills/flow/references/component-spec.md)

### 2. See the moments that matter

```text
/flow preview the settled price editor. Put the resting row, saving row,
failed save, and updated price in one labeled strip. Use our table styles.
```

Name those moments in the spec's `RENDER` line. Flow prepares a scene or uses your existing page and captures a PNG. The caption identifies the beats on screen and those left out. Look at the strip at actual size. Can you tell the draft from the saved price? Does Retry look like it belongs to that row? You can ask for one change and another strip. [Preview guide](.claude/skills/flow/references/previews.md)

### 3. Put your hands on it

```text
/flow prototype that edit. Start with one save held. Let me tab into the
next row, fail the first save, and retry it. Give me a reset so I can
try again using only the keyboard.
```

You get a runnable interaction and a URL or command to reopen it. Now you can feel the delay, see whether a message shifts the next row, and check where the cursor lands. This is a trick worth borrowing from Ralleh's receptionist prototype. Give the review screen a URL that opens directly on a failed publish. A teammate can try the recovery the instant the page opens. The same trick works for a failed price edit. When you're happy with the rehearsal, `/flow integrate` brings the accepted interaction into your app. [Prototyping guide](.claude/skills/flow/references/prototyping.md)

## Give the design a closer look

| When something feels off | What to ask Flow |
| --- | --- |
| The form is tidy but slow to use | “Group price and billing unit so I can read them as one decision. Keep Save, feedback, and Retry beside the value they affect. Show me the keyboard order.” |
| Every piece of a complex screen is competing for attention | “Map what stays put, what changes with selection, and which actions share a result. Try one composition where selecting a row updates the detail pane and its actions together.” |
| The spacing looks plausible until real data arrives | “Use the longest service name and a two-line error at phone width. Align the price digits. Adjust padding where the click target needs room and the gap where two fields belong together. Show me which radii deserve to differ.” |
| The controls could belong to any product | “Skin these same controls as a workshop instrument panel. Show the frame, surface, and pressed state. Keep the labels readable if the texture fails to load.” |

A good skin can change the character of a whole component while keeping the inputs familiar. The [skinned console](.claude/skills/flow/assets/examples/skinned-console/) includes a runnable page, swappable image assets, and the underlying interaction. For a quieter example of craft, try filtering a [task list](.claude/skills/flow/assets/examples/stable-list/), deleting its last visible item, and undoing it.

## Choreograph the handoff

The part of the Flash-era web worth borrowing is how deliberately one scene handed you to the next. Today's browser gives you that control over real forms, live data, and keyboard focus. In the price editor, JavaScript decides which save finished. The DOM keeps the row and its input in place. CSS gives the outgoing “Saving” indicator an exit and the confirmed price an entrance in the same reserved space. You can already be editing the next row while the first one settles.

Give motion a job and Flow can design the curve around it. A quadratic ease-in (`t²`) starts gently and accelerates as the old indicator leaves. A quadratic ease-out (`1 − (1 − t)²`) makes the arriving value cover most of its travel early and settle where you need to read it. At half the time, one has covered a quarter of its distance and the other three quarters. That difference is something you can actually see and tune.

```text
/flow refine the save confirmation. Try a small punch on the checkmark
as it lands. Compare it with a quiet fade on the same save. Let me
start another edit halfway through either version. With reduced motion,
show the confirmation in place.
```

“Punch,” “ricochet,” and “skip” are directions you can give, like notes to an animator. A punch might briefly scale a checkmark. A ricochet might let a dragged tile rebound once at its boundary. A skip might move a selection marker in two quick hops. Ask Flow to tune distance, duration, and the join between movements against the real interaction. The person at the keyboard should never have to wait for the flourish. [Motion and easing](.claude/skills/flow/references/transitions.md)

## Make Flow yours

Treat the copy in your project as a starting point. Give it a screen you love and point to the exact decision you want to borrow. *“Keep the active record in view while its details change”* gives Claude something it can apply to tomorrow's screen. *“Make it premium”* leaves rather a lot to chance.

1. **Keep product taste close to the product.** Put a few concrete preferences in your project's `CLAUDE.md`. For example, “Align currency on the decimal. Reserve accent color for the row I can act on. Let the surrounding table stay still when a value changes.”
2. **Teach your copy with an example.** Save an accepted `.flow` beside a reference image or a replayable prototype. Add one sentence explaining what won you over. If you want that judgment applied on every review, adapt your copy of the [craft guide](.claude/skills/flow/references/craft.md), [structure guide](.claude/skills/flow/references/structure.md), or [skinning guide](.claude/skills/flow/references/skinning.md).
3. **Test whether the lesson travels.** Give Flow a different screen and the same brief. If “keep the active record in view” helps it design a better booking editor, keep the rule. If every booking screen suddenly looks like a price table, narrow the example.

For a hands-on starting point, open the [contact form](.claude/skills/flow/assets/examples/save-contact/) or the [vendor wizard](.claude/skills/flow/assets/examples/vendor-wizard/). Each folder pairs a readable script with a page you can play. If you're changing the skill itself, see the [development checks](dev/README.md). [Changelog](CHANGELOG.md) · [MIT license](LICENSE)
