# Patterns by interaction

Use these as choices. Compose around the user's activity; borrow only the behaviors it needs. Each row names a useful working surface, its state owner or continuity rule, and a rehearsal that can expose a defect.

## Small surfaces and media

Also: **Optimistic update.** Apply the change at once and mark it pending. On failure, roll back in place with the reason and a Retry, and keep any input. Rehearse: fail the request after a second, unrelated update has landed. **Concurrent edit.** Detect a version conflict on save, show both values beside the field, and let the person choose; never overwrite silently. Rehearse: two tabs edit the same field and save in turn.


| Activity | Working surface and behavior | Rehearse |
| --- | --- | --- |
| Play a track from several places | One transport per related session. At about 300 × 50, group one Play/Pause toggle, the track, elapsed/length and a seekable position slider (arrow keys, Home, a spoken position). Leave out a separate Stop: pausing and seeking back covers it, and two adjacent buttons invite the wrong press. Keep the pause target fixed. Track selectors act on this same session. | Start A, open details, start B, pause in the original location, then return. Listen for doubled audio. Check denied playback and an ended track. |
| Upload one item | Let the trigger become measured transfer, processing, success or retry. Reserve its width, expose cancel when meaningful, and leave the resulting filename or thumbnail nearby when ready for the next item. | Cancel at partial transfer, fail after transfer, retry, then choose the same file again. |
| Replace a profile image | The avatar opens an image selection and crop scene. Preview with real aspect ratios. Give Apply and Cancel distinct semantics. Confirm the record and invalidate other views through its owner. | Fail Apply, retain crop, cancel, and restore focus to the original avatar. |
| Browse a media catalog | Let thumbnails open a shared viewer. Maintain index, stable item ID, close, previous/next, swipe equivalent buttons and download if available. Align caption to selected media. | Resize, change filter, close, and recover the originating item or nearest surviving neighbor. |
| Page or autoplay | Use fixed previous/next and a named Pause/Resume. A timer ring shows time to advance. Keep the readable item stable on intentional inspection. Support reduced motion. | Stop on focus/interaction, freeze timer and item, explicitly resume; handle the last item and empty collection. |
| Voice or dictation | Name the mode. Distinguish permission requested, listening, input received, processing, agent speaking, muted, ended and recoverable error. Offer transcript and a reachable stop. Tie any waveform to a real signal. | Deny microphone, interrupt speech, inspect transcript mid-session, and stop while waiting. |
| Work in chat | Keep composer/draft, thread, attachments, stop/retry and response stream scoped to the conversation. Place an action next to the result it affects. Keep scroll still while reading history, with a way to jump to updates. | Switch threads with an unsent draft, receive streamed output, stop and recover without duplicate turns. |

## Work arriving, moving and returning

| Activity | Working surface and behavior | Rehearse |
| --- | --- | --- |
| Fast triage | A dealt stack fits one-at-a-time decisions. A list and inspector fit comparison or arbitrary selection. Hold arrivals behind a count whenever the list is on screen, not only mid-read: someone browsing is also aiming at a row. Urgent items change the count's style and are served next; they never re-sort the visible list. Undo by stable item ID. | Approve, receive two arrivals, undo, and recover the identical item and prior draft. |
| Drill down or park work | Push a detail scene on request, pop to the opener, or park a working item with a recognizable label. Keep navigation history distinct from a processing queue. | Pop after the parent was filtered. Reopen the parked draft at its former selection. |
| Reorder a sequence | Show an insertion marker and displaced neighbors. Treat “Move before [item]” as the shared command behind drag, buttons and keyboard. Scope reordering to the visible sort/filter rules. | Cancel mid-drag, reorder on touch by tapping, then receive a remote change. |
| Select across pages | A tray owns stable selected IDs and shows count plus inspect/clear. Define “this page” versus “all matches.” Revalidate eligibility before a bulk mutation. | Select across filters, lose one item to an external change, and preview affected items. |
| Reveal drop destinations | Expose valid actions as the object is picked up. Preview the outcome on hover or focus and offer the same destinations by tap. | Drop outside the stage, choose a destination without dragging, or withdraw mid-transition. |
| Resize a workspace | A divider redistributes room with minimum usable widths. Support keyboard sizing, collapse/restore and a narrow-layout alternative. | Shrink during editing; verify focus, input visibility and control reachability. |

## Scan, find, edit and understand

| Activity | Working surface and behavior | Rehearse |
| --- | --- | --- |
| Compare many records | A table preserves column alignment. A card/list suits recognition, imagery or independent summaries. A business/contact card earns its space through identity and a relevant direct action. | Switch density or presentation while keeping sort, filters and selection. |
| Search, filter, page | Expand a search control into the focused input. Reflect active filters and result count. Keep zero records distinct from zero matches. Preserve query and position after editing. | Enter two queries rapidly, deliver the old response last, then edit a row out of the current filter. |
| Navigate a hierarchy | Use disclosure for expandable sections, a tree for true hierarchical navigation, a narrow drill-down if helpful. Distinguish expanding from activating. | Reveal the active item's path, navigate with keyboard, collapse parent and return. |
| Inline edit or settings | Use an anchored editor for an independent value. Group coupled values such as a schedule and time zone. Keep original and working copies, clear Save/Cancel, conflict and retry. | Save invalid input, navigate away with a draft, receive a competing change, and return. |
| Choose from complex options | Start from native semantics. Add search, grouping, clear, or multi-selection only when useful. Expose selected and disabled states in text/semantics. | Use keyboard and touch, clear a search, and distinguish no matches from options still loading. |
| Enter or format text | Size to expected content, label the field, grow to a useful bound, expose character counts near a real limit. Provide only formatting supported by the destination. | Paste long or formatted content and validate; preserve the caret and useful input. |
| Enter payment details | Use supported provider-hosted controls in production. For design use synthetic field states and masked samples. Show the field to fix and distinguish a rejected submission from confirmation pending. | Reopen after an uncertain result; verify the interface reconciles before offering a second charge. |
| Help, errors and validation | Anchor help to the decision that prompted it. For multiple errors, summarize and navigate to the actual field, opening its scene when needed. Announce status at an appropriate frequency. | Trigger a hidden error, correct it by keyboard, close help and return to the same work. |
| Collect data in steps (wizard) | Use steps only when the answers are long, ordered or depend on each other; otherwise one page. Show the steps and their state; later steps explain why they are locked. Give each step a URL and history entry, so browser Back and the page's Back agree. Save a draft as the person types. Panels share one grid cell, so the card never changes height between steps. End on Review with Edit links that return to Review, and submit with an idempotency key kept in the draft. | Reload mid-way, open a later step by URL, press browser Back, fail the submit with no response and retry, then press Back after success. |
| Save and publish | Model editable draft, saved draft, pending destination, confirmed live version, failed and unknown. Indicate what changed and which target accepted it. | Edit during publish; confirm the earlier revision while a newer draft is still visible. |
| Show KPIs and charts | State the question, unit, time range, baseline, freshness and drill-down. Use linked selection or brushing when it explains the underlying records. Offer a textual reading or table. | Select a spike and inspect contributing items. Distinguish a true zero, missing data and a stale result. |

## Explore an object

| Activity | Working surface and behavior | Rehearse |
| --- | --- | --- |
| Audition or compare | Preview a temporary candidate, pin a reference, synchronize scale/time, then apply deliberately. Use an A/B toggle on narrow surfaces. | Cancel candidate changes, switch references, and compare the same passage or region. |
| Scrub through events | Bind a time cursor to the corresponding records. Expose the current replay time and a return-to-live action. | Receive an event while reviewing history; preserve the inspection time. |
| Inspect or annotate | Anchor tools to a stable object, text range, region or time. A reusable inspector can become a sheet when the stage is narrow. | Reopen an annotation after resize; locate the source and restore the prior overview. |
| Change scale or detail | Semantic zoom moves between grouping levels with a stable anchor, such as month → day → event. A before/after reveal holds spatial alignment across revisions. | Zoom away and return, retaining selection and comparison alignment. |
| Build a branched sequence | An outline works for ordered steps and limited nesting. A spatial graph helps users draw connections or inspect merges. Rehearse a sample through the actual model. | Edit a branch, replay the same sample, and point to the step and reason that changed. |

Further reading: [WAI carousel interaction guidance](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/), [MDN media elements](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement).
