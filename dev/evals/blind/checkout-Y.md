The flow below makes duplicate charges impossible however the person behaves. A disabled button and a spinner can't do that alone, because React state updates after the click that triggered them. Two clicks in the same frame, Enter plus a click, a retry after a timeout, or Back after the redirect can each send a second charge. The real fix is an idempotency key created once per order and checked by the server. The button guard only reduces how often that key gets used.

```text
FLOW   Pay for an order
START  Checkout, order #O loaded, idempotency key K created for #O (added), [Pay] enabled
1  user clicks [Pay]
   ? no payment for K is already in flight (synchronous ref guard, not state) (added)
   → [Pay]: aria-disabled, spinner inside, label "Processing payment…", width unchanged
   → payment fields: readonly, form aria-busy="true"
   ⇢ POST /payments {order: O, key: K}, exactly one request
2  system: 200 confirmed {paymentId}
   ⇢ navigate to /confirmation/{paymentId} with replace (assumed)
   ◎ focus → confirmation heading · announce "Payment confirmed"
2a system: 402 declined (added)
   → [Pay]: enabled, spinner removed; card fields keep their values
   → error at the card field ◎ focus → that field
   ⇢ the next attempt reuses K or gets a new key (open question 1)
2b system: timeout or network lost (added)
   → status "Checking your payment…", no [Pay]
   ⇢ GET /payments?key=K, then go to 2 or 2a; it never sends the POST again
   → if still unknown: "We couldn't confirm the payment. Don't pay again.", [Check again]
*  second click or Enter during beat 1 → ignored, no second POST (added)
*  reload or Back during beat 1 → checkout looks up K before showing [Pay] (added)
*  Back from the confirmation page → shows "Already paid" and a link to the receipt, not [Pay] (added)
END    confirmation page, one charge for #O, Back can't charge again
```

**Open questions**
1. Does the payment provider dedupe on your key (pass K to its idempotency field), or does only your server?
2. After a decline, does a new card attempt get a new key?
3. Do you have logs for the duplicates? Seconds apart points to double clicks. Minutes apart points to retry, reload or Back.

**Verifying the fix**

*Vitest (component):*
- Use a mock `pay()` that never resolves. Fire two clicks with no await between them, then press Enter. Expect `pay` to have been called once.
- On a decline, expect the card fields to keep their values and focus to land on the card field.
- On a timeout, expect a status lookup by K and no second `pay` call. Use fake timers.
- Mount under `<StrictMode>` to rule out an effect that starts the charge twice.

*Playwright (browser), using `page.route` to hold `/payments` until the test releases it:*
- **Double activation.** Hold the request, then `dblclick` [Pay] and press Enter. Release it. Count POSTs: expect exactly 1, and the confirmation page.
- **Timeout.** Use `route.abort('timedout')`. Expect "Checking your payment…", a GET by K and no second POST.
- **Leaving mid-wait.** Hold the request, reload, then release. Expect the lookup and either the confirmation or the status message, never an enabled [Pay].
- **Back after success.** Go back from the confirmation page. Expect "Already paid" and 1 POST in total.
- **Server.** Send the same POST twice in parallel with key K. Expect one charge and the same `paymentId` in both responses. This test catches what no UI test can.

The one check that would tell you most: compare the timestamps of the existing duplicate charges. That shows whether the hole is in the button guard or in the retry and navigation paths. Either way, the server-side key fixes both.

If you want, I can turn the script into a `.flow` file with a Playwright skeleton (one test per path) and a reviewer checklist.
