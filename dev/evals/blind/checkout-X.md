The fix is server-side idempotency. Disabling the button helps, but it can't stop a double charge on its own: a double-click can get in before React re-renders, a fetch can time out and be retried after the charge already went through, and a refresh, the back button or a second tab all bypass the button. Only the server can make sure one order is charged once.

## First, find out which cause you have

Look up a few of the double charges in your payment provider and logs, and check the time between the two charges:

- **Milliseconds apart:** a double-click or double submit. The spinner shows after the second click has already gone out. Also check whether the charge call is inside a `useEffect`, because StrictMode runs effects twice in development.
- **Seconds apart:** a retry. A timeout or network error made the client (or an HTTP library with automatic retries) send the request again, but the first one had succeeded.
- **Minutes apart:** refresh, back button or a second tab. The user came back to a checkout page that still had a working Pay button.
- **One charge from the client and one from a webhook:** two code paths each create the charge.

The fix below covers all four, but knowing the cause tells you which test reproduces the real bug.

## The flow

1. **Create the order when checkout loads, not when Pay is clicked.** The server creates an order (or payment intent) with status `pending` and returns an `orderId`. That ID is the idempotency key, and it stays the same across retries, refreshes and tabs.
2. **Pay sends `POST /orders/:orderId/pay`**, or sends an `Idempotency-Key: <orderId>` header.
3. **The server enforces "charge once":**
   - Use a unique constraint or row lock on the order. Move it from `pending` to `processing` atomically, for example `UPDATE ... WHERE status = 'pending'`. If no row changed, the order is already being processed or is paid, so return its current state instead of charging again.
   - Pass the same key to the payment provider as its idempotency key (Stripe has `Idempotency-Key`, and most providers have an equivalent). If your server retries, the provider then won't charge twice.
   - Save the result and return it to every repeat request.
4. **Guard the client synchronously, using a ref rather than state alone.** A state update doesn't take effect until the next render, so two quick clicks can both get through:
   ```tsx
   const inFlight = useRef(false);
   async function onPay() {
     if (inFlight.current) return;
     inFlight.current = true;
     setStatus('paying');
     try {
       const res = await pay(orderId); // same orderId on every attempt
       navigate(`/confirmation/${orderId}`, { replace: true });
     } catch (e) {
       // Don't fire a new charge automatically. Show "checking payment status"
       // and ask the server (GET /orders/:id) what actually happened.
       inFlight.current = false;
       setStatus('error');
     }
   }
   ```
   Also put `disabled` on the button and stop the form's Enter-key submit while a payment is in flight. Never start a charge from a `useEffect`.
5. **Redirect with `replace`**, so the back button doesn't land on a live checkout page. If someone does reach checkout for an order that is already paid, the page should load the order status and redirect to confirmation.
6. **The confirmation page only reads the order.** It must not charge or finalize anything. If a webhook also confirms payment, it should update the same order record in the same idempotent way, not create a new charge.
7. **If the request times out, don't guess.** Ask the server for the order's status, and only offer "Try again" when it is certain no charge happened. Even then the retry reuses the same key.

## How to verify

**Server tests (most important):**
- Send 2 to 10 pay requests at once for the same `orderId`. Assert that the provider mock is called once with the same idempotency key and that every response returns the same result.
- Make the provider succeed but drop the response, then retry. Assert there is no second charge and that the retry returns the stored success.
- Pay for an order that is already paid. Assert it returns the existing result and makes no provider call.
- Run these against a real database, not mocks, because the unique constraint or atomic update is what's being tested.

**Vitest (component):**
- Mock `pay` with a promise you resolve by hand. Fire two clicks in the same tick (`fireEvent.click` twice, or `user.dblClick`) and assert `pay` was called once.
- Assert the button is disabled while pending and that pressing Enter in the form doesn't submit again.
- After a success, assert `navigate` was called with `{ replace: true }`.
- After a failure, assert the component checks the order status instead of re-charging, and that any retry reuses the same `orderId`.

**Playwright (end to end):**
- Use `page.route` to hold the pay request open, then `dblclick()` the Pay button. Count the pay requests (expect 1) and check that the backend or provider sandbox has exactly one charge.
- Let the first request reach the server but abort its response (`route.fetch()` followed by `route.abort()`), then retry in the UI. Expect one charge.
- Reload the page while a payment is pending, and press back after reaching confirmation. Expect no new charge, and an already-paid order goes to confirmation.
- Open the same checkout in two pages of one context and click Pay in both. Expect one charge.
- Run with `--repeat-each=20` to catch timing-dependent failures.

**In production:**
- Add a daily query or alert for more than one successful charge per order ID or customer within a short window. It should drop to zero after the release.
- Log the idempotency key on every pay request and provider call. If duplicates still appear, the logs will show whether the key was missing or different.
- If you can, reconcile against the provider's records to find and refund the customers already charged twice.

If you share the current pay handler and the server endpoint, I can point to which of these causes applies and write the specific tests.
