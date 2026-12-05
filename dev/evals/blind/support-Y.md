I'd treat this as two separate problems. First, the draft must never be lost for any reason. Second, the agent needs to find out what changed before they hit Send. Here's how I'd set it up in a Vue 3 app.

## How it should behave

**Rule one: incoming data never touches the draft.** No live update clears, resets or remounts the composer, and focus and cursor position stay where they are. The draft is cleared in only two cases: the server confirms the reply was sent, or the agent discards it themselves.

**When the customer sends another message:**
- Add it to the thread without moving the agent's scroll position or taking focus from the composer.
- Show a small notice near the composer, like "New message from customer, 10:42 · View". Clicking it scrolls to the message.
- If the agent clicks Send without having seen the new message, show a soft check: "The customer sent a new message since you started typing. Send anyway / Review first." Never block the send outright.

**When a teammate claims the ticket:**
- Keep the draft. Show a clear banner: "Priya claimed this ticket at 10:42."
- Change what Send does. A reasonable default is to disable Send and offer these instead:
  - **Copy draft**
  - **Save as internal note**, so Priya can see what you were going to say
  - **Ask to take it back**, or **Send anyway** if your permissions allow it
- Whether the original agent can still reply after a claim is a product decision. Settle it with whoever owns the support workflow. Whatever you pick, the draft survives.

**Drafts outlive the page.** Save them per agent and per ticket, so a reload, a route change or a crash doesn't lose them either.

## Likely causes of the disappearing draft

When a Vue draft "sometimes disappears", it's usually one of these:

1. **The composer remounts.** Something like `:key="ticket.updatedAt"` or `:key="ticket.version"` on the composer or a parent, or a `v-if="!loading"` around it that flips on every refetch. The component is destroyed and its local state goes with it.
2. **The draft lives in server data.** For example, `v-model="ticket.replyDraft"`, or the draft is copied from props once. When a refetch replaces the `ticket` object, the draft is replaced too.
3. **A reset watcher.** For example, `watch(() => props.ticket, () => draft.value = '')` was meant for switching tickets, but it fires on every update.
4. **A rich text editor gets recreated.** With TipTap or Quill, a watcher that calls `setContent` or rebuilds the editor whenever props change.
5. **List keys aren't stable.** The composer sits inside a `v-for` keyed by index, so a new message shifts the keys and the composer remounts.

"Sometimes" points to a race: the draft disappears only when an update lands between keystrokes and the parent remounts or resets the composer.

## The fix

- **Keep draft state separate from ticket state.** Store drafts in a Pinia store keyed by `ticketId`, for example `drafts[ticketId] = { body, startedAt, lastSeenMessageId, assigneeAtStart }`. Bind the composer to that store, not to the ticket.
- **Save drafts somewhere persistent.** Debounce writes to localStorage or IndexedDB (about 500 ms is fine). Add a server-side draft save if agents switch between machines.
- **Give the composer a stable key.** Key it by `ticket.id` only. Don't put loading `v-if`s around it during background refreshes: keep showing the old data while new data loads, and show a small spinner if needed.
- **Apply live updates as small changes.** Push new messages into the thread array and update `assignee` in place, instead of replacing the whole ticket and re-rendering everything.
- **Compare the draft's snapshot to live state.** The UI notices come from comparing `lastSeenMessageId` and `assigneeAtStart` in the draft with the current ticket.
- **Have the server enforce it as well.** Include `assigneeId` and `lastSeenMessageId` in the send request. If either is out of date, the server returns 409, and the client shows the conflict UI with the draft still there. Only clear the draft after a successful response. A failed send keeps it.

## Tests to add

Vitest with Vue Test Utils:
- Type into the composer, push a mock websocket "new message" event, and check that the text is unchanged and the composer still has focus.
- Same again with a "ticket claimed" event, plus checks that the banner appears and Send is disabled.
- Remount the component, or reload with the store rebuilt from storage, and check that the draft is restored.
- Make send return 409, and check that the draft is kept and the conflict UI appears.

If you can show me the ticket view, the composer, and wherever the websocket or polling updates are applied, I can point to which of the causes above is happening.
