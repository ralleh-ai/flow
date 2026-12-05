# Empty, loading and zero-result views

An empty view is a state the person will see, often first. Design it on purpose: say why the view is empty and offer the next step, and never show it until you know it is true.

## Know which empty it is

| State | When | Say | Offer | Never |
| --- | --- | --- | --- | --- |
| Not loaded yet | Before the first response | Nothing; show a skeleton the size of real content | — | "No items" or a blank region |
| First use | Loaded; the person has never added anything | What will appear here and why it matters, in one line | The primary create action, or import or a template | Decorative filler with no action |
| Cleared | Loaded; the person finished or removed everything | Confirmation ("All done", "Inbox zero") | Where to go next; undo for the last removal | The first-use pitch again |
| No results | A search or filter matched nothing; other data exists | What was searched: "No tasks match “zzz”" | Clear filter, broaden the search, check spelling | Hiding the filter that caused it |
| No permission | Content exists but this person can't see it | That access is needed, and from whom | Request access | "Nothing here", which is false |
| Failed | The request failed | What failed, in plain words; keep any data already loaded | Try again; working offline if possible | An empty state that hides an error |
| Offline | No connection | That the view is offline and showing saved data | Retry when back online (automatic, announced) | Clearing cached content |
| Not applicable | The feature doesn't apply yet, such as reports before the first sale | When it will fill | The step that unlocks it | Zeros presented as data |

The model must keep these distinct: `status: 'idle' | 'loading' | 'ready' | 'error'` plus `items`, `query` and `permission`. Derive the visible state from all of them. `items.length === 0` alone can't tell first use from loading, no results or an error. Watch for `data ?? []` and `initialData: []`: both turn *not loaded* into *empty*. A failed refresh is not a failed view either. Many data libraries, including TanStack Query v5, report an error status while keeping the last data. Show the full error view only when there is an error *and* no data. Otherwise keep the rows and add a quiet "Couldn't refresh" note.

## Rules

1. **Never empty while loading.** Show the skeleton until the first response settles. On refresh, keep the old items.
2. **Empty is a place, not an absence.** Keep the heading, toolbar, filters and create action in place. Only the content region changes, inside a reserved height, so nothing jumps.
3. **The fix sits beside the cause.** A no-results view shows the query and a Clear control. A failed view offers Try again. A permission view offers Request access.
4. **Fade between empty and content.** The empty state fades out as the first item collapses in. When the last item leaves, the empty state fades in after the collapse finishes, not before.
5. **Keep focus somewhere useful.** When the last item is deleted, focus moves to the create action or the empty state's primary button. Never to `<body>`.
6. **Announce the change once.** Use a polite status, such as "Deleted “Draft”. No tasks left." Don't announce the empty view on first load, because the heading already tells screen-reader users.
7. **Write it plainly.** One short sentence explains the state and one action follows. Don't blame the person, and don't use jokes in error or permission states.
8. **Zero is data only when it is a measurement.** "0 open incidents" is good news; "0" in a chart before the first event is an empty state in disguise.

## Accessibility

- The empty state is ordinary content in the region, with a real heading or strong text. Don't use an image of text.
- Use `aria-busy="true"` on the region while loading, and remove it when settled. Hide skeletons from assistive technology with `aria-hidden="true"`.
- Status messages go in a `role="status"` region that already exists on the page. WCAG 4.1.3 Status Messages.
- Actions in the empty state are real buttons or links with at least a 24 × 24 px target. WCAG 2.5.8.

## Review checklist

- [ ] Each data view names its states: loading, first use, cleared, no results, failed, and where relevant no permission and offline.
- [ ] No empty message appears before the first response, at 4× CPU throttling and with a 2 s response (`stability` reports a *false empty state*).
- [ ] Adding the first item and deleting the last item fade and collapse without a jump (`stability` reports *unexpected jump*).
- [ ] The control that fixes the state is next to it: Clear filter, Try again, Request access, Create.
- [ ] Focus lands on a useful control after the last item is removed.
- [ ] The empty state's copy says why and what next, in one sentence each.

See the scripts *First item into an empty list*, *Last item removed* and *Filter to zero results* in `example-scripts.md`, and `assets/examples/stable-list/`.
