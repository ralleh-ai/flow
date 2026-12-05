# Example interaction scripts

Read this when a request matches a common component (toggle, typeahead, autosave, dialog, undo, wizard, inline edit, live feed, long job, first or last item, zero results) and you want a tested starting script.

Fully worked examples, each a `.flow` script with a page that implements it, are in `assets/examples/save-contact/` (a form submit), `assets/examples/vendor-wizard/` (a multi-step wizard with a saved draft and a retry-safe submit), `assets/examples/skinned-console/` (a long job in a component skinned with images) and `assets/examples/stable-list/` (a list that loads, adds, deletes, refreshes, filters and empties without jumps or flicker).

Worked scripts for common dynamic UI, in the notation of [interaction scripts](interaction-narratives.md). Use them as starting points: adapt the labels, timings and branches to the host, and mark anything kept unexamined as `(assumed)`. Each example ends with the defect a reviewer most often finds.

## Optimistic toggle with rollback

```text
FLOW   Star an item
START  Item "Q3 plan", [Star] not pressed
1  user activates [Star]
   → [Star]: aria-pressed="true", filled icon, immediately
   ⇢ PUT /items/42/star (opId)
2  system: 200
   → no visible change
2a system: error
   → [Star]: back to aria-pressed="false"
   ◎ announce "Couldn't star Q3 plan" with [Retry]
*  user activates [Star] again while pending → the latest intent wins; a stale response cannot overwrite it
END    pressed state equals the server value
```
Common defect: two quick toggles send two requests whose responses arrive out of order, leaving the icon and the server disagreeing.

## Search as you type with racing responses

```text
FLOW   Filter people by name
START  Search empty, full list shown
1  user types "an"
   → after 150 ms with no typing: status "Searching…" (assumed debounce)
   ⇢ GET /people?q=an (generation 1)
2  user types "ann" before generation 1 returns
   ⇢ GET /people?q=ann (generation 2); generation 1 is ignored or aborted
3  system: generation 2 returns 3 results
   → list: 3 results, query text highlighted
   ◎ announce "3 results" (status region, focus stays in the field)
3a system: zero results
   → "No people match 'ann'" with [Clear search]; distinct from an empty directory
*  generation 1 returns after generation 2 → discarded
END    list matches the text in the field
```
Common defect: the older, slower response overwrites the newer one.

## Autosave with conflict

```text
FLOW   Edit a document with autosave
START  Document revision 7 open, status "Saved"
1  user types
   → status: "Unsaved changes"
   ⇢ after 1 s idle: PUT /docs/9 {base: 7}
2  system: 200, revision 8
   → status: "Saved", with the time on hover or focus
2a system: 409, someone else saved revision 8
   → status: "Edited elsewhere" with [Review changes]; the local draft is kept
2b system: offline
   → status: "Offline – changes kept on this device"; retry on reconnect
*  user closes the tab with unsaved changes → the browser's leave warning, only when the draft is not stored
END    status names the last confirmed revision; no keystroke lost
```
Common defect: "Saved" shown when the request is sent, not when it is confirmed.

## Modal dialog

```text
FLOW   Rename a project
START  Project list; focus on [Rename] for "Atlas"
1  user activates [Rename]
   → dialog "Rename project" opens; background inert
   ◎ focus → name field, text selected
2  user presses Enter with a valid name
   ⇢ PATCH /projects/atlas
   → [Save] busy; field readonly
3  system: 200
   → dialog closes; row shows the new name
   ◎ focus → [Rename] on the same row · announce "Renamed to Atlas 2"
2a user presses Escape or activates [Cancel]
   → dialog closes with no change
   ◎ focus → [Rename] on the same row
*  Back button while open → closes the dialog, does not leave the page (assumed)
END    focus where it started; one rename at most
```
Common defect: focus returns to the top of the page after the dialog closes.

## Delete with undo instead of confirm

```text
FLOW   Delete a message
START  Inbox, message "Invoice" selected
1  user activates [Delete]
   → message: removed from the list; the next message becomes selected
   → toast: "Message deleted" with [Undo], 6 s, pauses on hover or focus
   ⇢ deletion is deferred until the toast closes, or sent with a reversible soft-delete
   ◎ focus → the next message · announce "Message deleted"
2a user activates [Undo]
   → message returns at its index, selected
   ◎ focus → the restored message
*  user deletes a second message → the first deletion becomes final; a new toast appears
END    the list and the server agree; focus never on <body>
```
Common defect: the toast closes too fast for keyboard users to reach [Undo] (WCAG 2.2.1).

## Load more with return position

```text
FLOW   Browse and return
START  Product list, 20 items, [Load more]
1  user activates [Load more]
   → [Load more] busy, keeps its position
   ⇢ GET /products?page=2
2  system: 20 more items
   → items appended below; nothing above moves
   ◎ focus → first new item
3  user opens item 27, then presses Back
   → list shows 40 items, scrolled to item 27
   ◎ focus → item 27
END    Back restores count, scroll and focus
```
Common defect: Back reloads only page 1 and scrolls to the top.

## Multi-step form

```text
FLOW   Book an appointment (3 steps)
START  Step 1 "Service"; progress "Step 1 of 3"
1  user activates [Next] with a missing field
   → error under each field; stays on step 1
   ◎ focus → the first invalid field (a summary with links only when a step has many fields)
2  user completes step 1 and activates [Next]
   → step 2 shown; URL ?step=2; progress "Step 2 of 3"
   ◎ focus → step 2 heading
3  user presses Back
   → step 1 with all values kept
*  reload on step 2 → step 2 with entered values (assumed: draft persisted)
*  session expires on step 3 → sign-in in place; values kept; resume on step 3
END    confirmation page with a reference; Back cannot resubmit
```
Common defect: Back leaves the whole form, or an expired session discards everything.
Worked example: `assets/examples/vendor-wizard/` (script, page, and every path tested), including review with Edit and a retry-safe submit.

## Inline edit

```text
FLOW   Edit a title in place
START  Title "Untitled" with [Edit title]
1  user activates the title or [Edit title]
   → field replaces the text at the same size and position, text selected
   ◎ focus → field
2  user presses Enter
   ⇢ PATCH; the field shows a pending state
   → on 200: text shows the new title
   ◎ focus → [Edit title]
2a user presses Escape → original text, no request
2b focus leaves the field → saves (assumed; some hosts discard instead, so decide)
2c system: 422 → field stays open with the error and the typed value
END    one request per commit; the layout did not jump
```
Common defect: blur and Enter both fire, sending two saves.

## Swipe to act, with alternatives

```text
FLOW   Archive by swipe
START  Mobile list; row "Receipt"
1  user swipes the row left past 40 % of its width
   → row follows the finger; an "Archive" label appears behind it
2  user releases past the threshold
   → row slides out; the list closes the gap
   ⇢ archive; toast with [Undo]
2a release before the threshold → row springs back; nothing happens
*  pointercancel, such as a vertical scroll taking over → row springs back
*  alternative: row menu [Archive] and keyboard shortcut give the same result
END    the archive is undoable and reachable without a gesture
```
Common defect: no non-gesture path (WCAG 2.5.1, 2.5.7), or a vertical scroll that triggers the swipe.

## New items while reading

```text
FLOW   Live feed
START  Feed scrolled to item 12 of 50, person reading
1  system: 3 new items arrive
   → [3 new posts] appears at the top edge; the reading position does not move
   ◎ announce once, politely, at most every 10 s
2  user activates [3 new posts]
   → scroll to top; new items shown; [3 new posts] removed
   ◎ focus → first new item
*  person is already at the top → new items insert directly (assumed)
END    content never shifts under the reader
```
Common defect: inserted items push the item being read out of view.

## Long-running job

```text
FLOW   Export a report
START  Report page, [Export] enabled
1  user activates [Export]
   ⇢ POST /exports → job id
   → panel: "Preparing export… 0 %" with [Cancel]
2  system: progress events
   → percentage and current step update, announced at 25 % steps at most
*  user navigates away → the job continues; a global indicator shows it; a notification on completion
3  system: complete
   → [Download report.csv] in the panel and in the notification
3a system: failed → reason and [Try again]; settings kept
*  user activates [Cancel] → "Cancelling…" until the server confirms the stop
END    the person can get the file from wherever they are
```
Common defect: leaving the page silently loses the job.

## Copy to clipboard

```text
FLOW   Copy an invite link
START  [Copy link] beside the link text
1  user activates [Copy link]
   → [Copy link] label "Copied" with a check, width unchanged, for 2 s
   ◎ announce "Link copied"
1a clipboard permission denied
   → the link text is selected, with the hint "Press Ctrl+C (⌘C on Mac) to copy"
END    the label returns to "Copy link"; focus stays on the button
```
Common defect: the label change resizes the button and shifts the layout.

## First item into an empty list

```text
FLOW   Add the first task
START  list "Tasks" loaded and empty, empty state "No tasks yet" shown with [Add task]
1  user activates [Add task]
   → input "New task": shown, focused
2  user submits "Plan the launch"
   → empty state: fades out (120 ms)
   → then row "Plan the launch": collapses open at the top (220 ms), pending
   → input "New task": cleared, stays focused
   ⇢ POST /tasks (one request)
3  system: response 201
   → row "Plan the launch": pending removed, same element
   ◎ announce "Added “Plan the launch”"
3a system: response fails
   → row "Plan the launch": fades, collapses, removed
   → then empty state: fades in
   → input "New task": value restored
   ◎ focus → input "New task" · announce "Couldn't add the task"
*  user submits again before the response → row "<second title>": a second pending row with its own request; no row merged or lost
END    one row, no empty state, the region height unchanged
```
Common defect: the empty state is removed instantly while the row is inserted, so the region's height snaps.

## Last item removed

```text
FLOW   Delete the last task
START  list "Tasks" with one row "Plan the launch", its [Delete] focused
1  user activates [Delete]
   ◎ focus → [Add task] (no neighbor remains)
   → row: fades (120 ms) then collapses (220 ms) then removed
   → then empty state "All done": fades in, with [Add task]
   ⇢ DELETE /tasks/<id>
   ◎ announce "Deleted “Plan the launch”. No tasks left."
1a system: delete fails
   → row: returns at its index (collapses in)
   → empty state: fades out
   ◎ announce "Couldn't delete “Plan the launch”"
*  system: a task arrives from another device during the collapse → empty state: skipped; the new row collapses in
END    empty state shown, focus on [Add task], no jump below the region
```
Common defect: the empty state appears before the row has gone, so the two overlap or stack.

## Filter to zero results

```text
FLOW   Filter until nothing matches
START  list "Tasks" with 12 rows, input "Filter tasks" empty
1  user types "zzz" in "Filter tasks"
   → rows not matching: hidden (fade, 120 ms)
   → state "No tasks match “zzz”": fades in, with [Clear filter]
   → region: height kept (min-height), toolbar and filter unchanged
   ◎ announce "No tasks match “zzz”" (once, after typing pauses)
2  user activates [Clear filter]
   → input "Filter tasks": emptied
   → state "No tasks match": fades out
   → rows: shown in their original order, same elements
   ◎ focus → input "Filter tasks"
1a system: filtering runs on the server and takes over 300 ms
   → rows: previous results kept, dimmed; status "Searching…": shown
   → then state "No tasks match “zzz”": fades in only when the answer is empty
*  user deletes a character so matches return → state "No tasks match": fades out, matching rows fade in
END    all 12 rows shown, the filter empty and focused
```
Common defect: "No results" is shown while a server search is still running; show the previous results with a quiet indicator until the answer arrives.
