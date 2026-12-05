# Fixing the orders page: blank refetches, "No orders" flash, and rows snapping on delete

## What it should do

The rule is simple: **once orders are on screen, leave them there.** Only replace them with new data. Never replace them with a spinner, a blank table or an empty message.

| Situation | What the user sees |
|---|---|
| First load, no data yet | Skeleton rows the same shape as the table. Wait about 200 ms before showing them so fast loads don't flicker. |
| Loaded, request succeeded with 0 orders | "No orders". This is the **only** case that shows it. |
| Background refetch every 30 s | The table stays as it is. At most a small "Updating…" or "Updated 12s ago" in the header. |
| Background refetch fails | Keep the old data. Show a quiet "Couldn't refresh, retrying" note. Never swap the table for an error. |
| First load fails | An error state with a Retry button. |
| Delete | The row fades and its height shrinks to zero over about 200 ms, so the rows below slide up instead of jumping. If the delete fails, the row comes back and a toast explains why. |
| New orders arrive in a refetch | Optional, but calmer: show a "3 new orders" pill the user can click, rather than pushing rows down while they read. |

## Likely causes and fixes

### 1. Table goes blank on refetch

Usual causes, most likely first:
- **Rendering off `isFetching` or `isLoading`.** `isFetching` is true on every background refetch. In TanStack Query v5, show the skeleton only for `isPending`, which means "no data yet".
- **An unstable query key.** For example a new `Date`, an unsorted object, or `Date.now()` in the key. Each refetch then becomes a *new* query with no data. Keep keys stable and serialisable.
- **Changing filters or pages without `placeholderData`.** Add `placeholderData: keepPreviousData` so the old rows stay up while the new ones load.
- **Remounting.** A `key` prop on the table or its parent that changes, or `useSuspenseQuery` re-suspending into the Suspense fallback. With Suspense, run filter changes inside `startTransition`.

```tsx
const q = useQuery({
  queryKey: ['orders', { status, page }],      // stable, serialisable
  queryFn: fetchOrders,
  refetchInterval: 30_000,                      // pauses while the tab is hidden (default)
  placeholderData: keepPreviousData,
});

if (q.isPending) return <OrdersSkeleton />;     // no data at all yet
if (q.isError && !q.data) return <OrdersError onRetry={q.refetch} />;
if (q.data.length === 0) return <EmptyOrders />;  // only reached after a success
return (
  <>
    <TableHeader updating={q.isFetching} stale={q.isError} updatedAt={q.dataUpdatedAt} />
    <OrdersTable rows={q.data} />
  </>
);
```

### 2. "No orders" flashes on first load

Almost always one of these:
- `const orders = data ?? []` followed by `if (!orders.length) <Empty/>`. Undefined data is being treated as an empty list.
- `initialData: []`. TanStack Query treats that as *real, successful* data, so the empty state renders straight away. It may not even refetch, depending on `staleTime`. Remove it, or use `placeholderData` if you need a placeholder.

Only show the empty state when `status === 'success' && data.length === 0`.

### 3. Rows snap up on delete

- **Use stable keys** (`key={order.id}`), never the array index. Index keys make React reuse the wrong DOM nodes, so any animation lands on the wrong row.
- **Make the update optimistic and roll back on failure:**

```tsx
useMutation({
  mutationFn: deleteOrder,
  onMutate: async (id) => {
    await qc.cancelQueries({ queryKey: ['orders'] });   // stop an in-flight refetch overwriting us
    const prev = qc.getQueriesData({ queryKey: ['orders'] });
    qc.setQueriesData({ queryKey: ['orders'] }, (old?: Order[]) => old?.filter(o => o.id !== id));
    return { prev };
  },
  onError: (_e, _id, ctx) => { ctx?.prev.forEach(([k, d]) => qc.setQueryData(k, d)); toast('Couldn't delete order'); },
  onSettled: () => qc.invalidateQueries({ queryKey: ['orders'] }),
});
```

- **Animate the row out.** Wrap the rows in Framer Motion's `AnimatePresence` and give each row `layout` and an exit animation (opacity 0, height 0, about 200 ms). Without a library, mark the row `data-state="exiting"`, run a CSS height/opacity transition, and remove the row from the cache on `transitionend`. Under `prefers-reduced-motion`, use a fade only.
- **Keep row updates cheap.** Structural sharing is on by default, so unchanged orders keep the same object identity. Wrap the row component in `React.memo` so a refetch re-renders only rows that actually changed.

## How to test it

Use **React Testing Library with MSW**. Give each test a fresh `QueryClient` with `retry: false`. Delay the MSW responses so the in-between states are actually observable.

1. **No empty flash on first load.** Delay the response 100 ms. Assert the skeleton is showing and `queryByText(/no orders/i)` is null. Then `findAllByRole('row')`, and check "No orders" never appeared, for example with a `MutationObserver` that records every text it sees.
2. **Empty state only after an empty success.** Have MSW return `[]`, then `findByText(/no orders/i)`.
3. **Refetch keeps the table.** After the data loads, save a reference to `getByRole('table')`. Make the next response slow, then call `qc.refetchQueries({ queryKey: ['orders'] })`, or use `vi.advanceTimersByTime(30_000)` with fake timers set to `shouldAdvanceTime: true`. While the request is in flight, check that the rows are still there and the table is the **same node** (`toBe(tableBefore)`, which proves no remount). Check again after the response arrives.
4. **A failed refetch keeps the data.** Make the second response a 500. The rows stay, and the "couldn't refresh" note appears.
5. **Filter change.** The old rows stay visible until the new ones arrive, with no skeleton in between.
6. **Delete.** The row is removed or marked exiting at once. With a 500 response, the row comes back and a toast shows. Check that keys are IDs: delete row 2 and confirm row 3's content and focus are intact.
7. **The motion itself, in Playwright.** Delete a row, then sample the next row's `boundingBox().y` over a few animation frames. It should move through intermediate values, not jump in one frame. Run the same test with `reducedMotion: 'reduce'` too. A short trace or video is also a good way to get Product's sign-off on "calm".
