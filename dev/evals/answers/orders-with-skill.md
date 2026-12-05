All three problems have the same cause: the page treats "no data yet" as "nothing to show." Calm here means the table stays on screen, changes only the cells that changed, and only shows an empty message when the server has said there are no orders.

**What it should do**

```text
FLOW   Orders table stays calm
START  /orders, not loaded
1  system: first load
   → skeleton rows at real row height; region aria-busy
1a system: loaded, zero orders → "No orders yet" + [Create order] fades in
1b system: load fails → "Couldn't load orders" + [Try again]
2  system: 30 s refetch
   → rows stay put; changed cells update in place (keyed by order.id)
   → "Updating…" only if it takes over 300 ms, then held for 500 ms
2a system: refetch fails → rows kept; "Couldn't refresh · Retry" (added)
3  user deletes an order
   ◎ focus → the next row (or [Create order] if none)
   → row fades (120 ms), then collapses (220 ms), then is removed; rows below glide up
   ⇢ DELETE /orders/:id
3a system: delete fails → row collapses back in at its index; message shown (added)
*  refetch lands mid-delete → the deleted row does not come back (added)
*  last order deleted → empty state fades in after the collapse ends (added)
END    nothing blanks, flashes or jumps unless the person caused it
```

**Fixes**

- **Blank on refetch.** Something is unmounting the table. The usual causes are `isFetching ? <Spinner/> : <Table/>`, a `key` on the table that changes, or a query key with a timestamp in it. Branch on `isPending` for the first load only, and use `isFetching` just for the small "Updating…" indicator. Key each row by `order.id`, never the index. If the query key changes with filters or pages, add `placeholderData: keepPreviousData`.
- **"No orders" before the orders.** You're probably checking `(data ?? []).length === 0`. Show the skeleton while `status === 'pending'`, the error view on `'error'`, and "No orders" only on `'success'` with an empty list.
- **Rows snapping up after delete.** Keep the deleted row in state with a `leaving` flag. Fade it, collapse it, and remove it on `transitionend`. Table rows won't collapse their height, so wrap each cell's content in a div and collapse that, or animate with Motion's `AnimatePresence`. In the mutation's `onMutate`, call `cancelQueries` so a background refetch can't bring the row back, and invalidate the query in `onSettled`. Under `prefers-reduced-motion`, remove the row instantly but keep the same focus moves and announcement.
- Put `tabular-nums` on number columns and `scrollbar-gutter: stable` on the page.

**Tests**

Use Playwright: `page.route` holds or fails responses, `page.clock` jumps ahead 30 s, and CPU is throttled 4× because fast machines hide flashes. One test per path:

- **1:** hold the first response for 2 s. "No orders" never appears, the skeleton does.
- **1a:** an empty response shows "No orders yet" and [Create order].
- **1b:** a 500 shows the error and [Try again].
- **2:** jump the clock 30 s and hold the refetch. The row count never drops to 0, the row elements stay the same nodes, and no indicator appears under 300 ms.
- **2a:** a failed refetch keeps the rows and shows Retry.
- **3:** delete. Focus lands on the next row, and the rows below move over several frames rather than one.
- **3a:** a failed DELETE brings the row back at its index.
- **Refetch mid-delete:** fire the refetch during the collapse. The row doesn't come back.
- **Last order:** the empty state appears after the collapse ends, and focus is on [Create order].

The skill's trace recorder and `stability` check would also flag rebuilt containers, false empty states and jumps automatically.

**Open questions for Product**

1. Should orders that arrive during a refetch appear in place, or wait behind a "3 new orders" pill so nothing moves under someone who is reading?
2. Should delete use an undo toast instead of a confirm dialog?
3. If the default sort is newest first, should a refresh ever reorder rows the person is looking at?

The quickest check is to throttle CPU 4× and watch one 30 s refetch with DevTools Paint flashing turned on. That shows whether the table is being rebuilt or just patched.
