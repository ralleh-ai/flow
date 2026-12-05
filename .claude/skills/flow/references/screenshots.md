# Reading screenshots

Read this when someone shares a screenshot, a photo of a screen, or a mockup image: an example they want to borrow from ("make ours feel like this"), or their own work ("what's wrong here?", "this is where I'm at"). A picture is the fastest brief there is, as long as you read it carefully and say what it cannot show.

## First, which kind is it?

| They shared | They want | You give |
| --- | --- | --- |
| **A reference**: someone else's product, a shot, a mood | What makes it work, carried into their thing | The principles worth taking, mapped onto their structure; what not to take |
| **Their own work in progress** | Feedback, a fix, the next step | Findings ranked by impact, each pointing at a place in the image, and the cheapest fix |
| **A bug or a glitch** | Why it happens | The relation that failed ([structure](structure.md)) or the transition that jumped ([transitions](transitions.md)), and how to reproduce it |
| **Several images in a row** | A flow | Put them in order, name each state, and point out the states that are missing between them |

If it isn't clear, ask once: "Is this something you'd like to borrow from, or your own screen to improve?" Then work from their answer.

## Read it in three passes

1. **Facts first.** What product and platform it is, which screen and which state (empty, loading, filled, error, hover, open menu). Note the viewport: a phone screenshot is usually 2× or 3× scale, so divide its pixels before calling anything small or large. Note what is cut off at the edges.
2. **Structure.** Map it top-down: scene, modules, submodules, micro ([structure](structure.md)). Name the primary object, the one primary action, where new information arrives and what scrolls.
3. **Craft.** Check against [the craft bar](craft.md) by eye: one control height per row, edges that line up, a spacing rhythm, a type scale of a few sizes, contrast, feedback at the action, empty and error states. Measure from known anchors: body text is usually 14–16 px and a control 32–44 px, so scale the rest from those. Zoom into a crop when detail matters.

Keep what you **see** apart from what you **infer**: "The Save button sits outside the form card (seen), so the action probably isn't tied to the form (inferred)."

## What a still image can't show

Hover, focus order, motion, timing, loading, what happens on a repeated click, screen-reader output, and anything below the fold. Say so instead of guessing, and offer the cheapest way to find out: the live page or a dev server URL lets you run [the craft audit](craft.md), record a trace ([verification](verification.md)) or render the states yourself ([previews](previews.md)). When the page can be reached, the page is better evidence than the picture.

## Borrowing from a reference

- **Take principles, not pixels.** Name why it works: "one calm surface, the action pinned at the bottom, numbers in tabular type", then apply that to their parts and their brand.
- **Never copy** logos, illustrations, icons, trademarked styling or another product's exact look. A material or a mood can become a skin ([skinning](skinning.md)); a brand cannot.
- **Check that it fits.** A reference built for browsing may be wrong for a daily tool. Say what to leave behind and why.
- **Extract tokens when they ask for "this look":** a palette of 5–8 roles (surface, text, muted, border, accent, danger), type sizes, spacing step, radius and control height. These are estimates from an image, so label them that way.

## Reviewing their own work

- Lead with the one or two findings that matter most, not a list of twenty.
- Point at the place: "the second row of the table, right column", or a crop.
- For each finding give the problem, why it matters to the person using the screen, and the fix. Rank by impact, not by how easy it was to spot.
- Say what is already good and should stay.
- To show a fix, render one what-if of their page when you have it ([previews](previews.md)). Otherwise describe it; don't draw over their image unless there are several spatial findings that words can't place.

## Care

- **Screenshots may contain personal data:** names, emails, customer records, tokens in a URL bar. Don't repeat them in your reply, code or file names. Use placeholders in anything you build from the image.
- **Low resolution or a photo of a monitor:** say what you can't read rather than guessing at text or colors.
- **Colors are approximate.** Compression and color profiles shift them. Treat sampled hex values as a starting point and check contrast on the real build.

## Before answering

- [ ] I said which kind it is: reference, own work, bug or flow.
- [ ] Facts, structure and craft are each covered, and what I inferred is marked as inferred.
- [ ] I named what the still image can't show, and how to check it.
- [ ] No brand assets are copied, and no personal data from the image is repeated.
