**Goal:** while writing a reply to a ticket, the agent can keep typing and see new messages and ownership changes appear around the reply box. If something interrupts them, they come back to the same draft with the cursor where they left it.

The rule: **events from outside change the thread and the header, never the reply box.** The draft belongs to the agent, not to the ticket record, so a ticket update must not be able to replace or remount it.

```text
FLOW   Reply to a ticket while it changes
START  Ticket #482 open, assigned to me, reply box focused, draft "Thanks for the deta|"
1  remote: customer sends a new message
   → thread: message added at the bottom. If I've scrolled up, a [1 new message] pill shows instead and the thread doesn't move (added)
   → reply box: unchanged. Same text, cursor, selection, scroll and focus
   → above [Send]: "Customer replied 10 s ago" (added)
   ◎ announce politely "New message from customer", at most once every 10 s
2  remote: teammate Sam claims the ticket
   → header: "Assigned to Sam", banner "Sam claimed this ticket while you were writing"
   → reply box: still editable, draft kept
   → [Send] is replaced by [Copy draft], [Add as internal note] and [Ask Sam to hand back] (assumed)
   ◎ focus stays in the reply box · announce "Sam claimed this ticket"
3  user clicks [Send]
   ? ticket still mine
   ⇢ POST reply, including the ID of the last message I saw
   → reply box: read-only, [Send] shows "Sending…" (aria-disabled)
3a system: server says newer messages exist or the owner changed (added)
   → draft kept, the new items appear above the box, choice: [Send anyway] or [Review]
3b system: no response (added)
   → "Couldn't confirm sending", [Check status]. The app looks the reply up by its ID before sending again
*  user switches ticket or reloads → the draft is restored for that ticket and user, cursor at the end (added)
*  user clicks [Send] twice → one request only
END    draft cleared only after the server confirms the reply. Nothing typed is ever lost
```

**Why the draft disappears in Vue 3, and the fix:**
- The draft is probably a local `ref` in a reply-box component that gets remounted. That happens when the ticket object is replaced, when a `:key` is tied to `ticket.updatedAt` or a version number, or when a `v-if` toggles while the ticket reloads.
- Move the draft into a store or composable keyed by `ticketId + userId`, and copy it to `sessionStorage`. That way it outlives the component, and a reload or ticket switch can restore it.
- Apply live updates as patches: append to the messages, update the assignee. Don't swap the whole ticket object. Key the reply box only by `ticketId`.
- The live ticket record, the reply draft and the sending request have different lifetimes, so give each its own owner.

**Open questions**
1. After someone else claims the ticket, can I still send my reply, or only save it as an internal note?
2. If the customer's new message makes my draft out of date, should we just show a notice or stop me before sending?
3. Should drafts sync across devices, or is this browser enough?

**Cheapest test:** a component test that types "Thanks for the deta", moves the cursor into the middle of a word, then sends two fake socket events: a new message and a change of owner. Check that the text, cursor position and focus are unchanged, and that the reply box was not remounted (its `onMounted` hook runs once). If this fails today, it shows the cause directly.

I can add a checklist, write the test outline, or explain why the controls change when the ticket is claimed.
