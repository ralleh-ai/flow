# Interaction contracts

Read this when a flow has async work, more than one owner of state, or side effects. Write each consequential flow as an [interaction script](interaction-narratives.md) first. This reference supplies the rules behind its lines: who owns each state, how async signals look, and how inputs and layout behave.

## Once-only side effects and lifetimes

When a side effect must happen once, such as a payment or a send, say how the server enforces it (an idempotency key, an atomic state change, a uniqueness constraint), not only the UI guard. Decide what starts, survives, cancels and is cleaned up when a scene leaves. Track the current task, ongoing sessions and incoming attention separately when their lifetimes differ.

## State, events and ownership

Use the smallest owner whose lifetime covers all consumers. Separate authoritative records, editable drafts, running operations, navigation state and transient pointer state. For each, name its key, lifetime, authoritative confirmation, and cleanup. Multiple views can observe a session through the host's normal reactive mechanism. Use intents to ask the owner to act; place validation and state transitions there. A media catalog and inspector can issue Play against the same transport. Scope session identity to the current user/context where needed. Define what happens when a scope is replaced.

Prefer native events or typed props/emits for nearby parts. Share one session service/store for a genuinely shared activity. Use a discriminated union for mutually exclusive async phases in TypeScript. Keep pure transitions testable and inject media, clock, persistence, sockets or requests at the edge. Keep editor geometry and provider/vendor types out of domain records.

For a scene entry define the subject and opener. For an exit restore the opener or a meaningful successor if the item was removed. Restore selection and scroll by stable ID. Put focus on the requested field for validation. Choose addressable routes for meaningful destinations and back/refresh behavior. Keep a browser Back exit possible from nested scenes. Snapshot ephemeral values only for as long as the user's task requires. Drafts that must survive a closed tab or crash belong in `localStorage` or IndexedDB keyed by user and object (or on the server); `sessionStorage` ends with the tab.

## Async signals

| Evidence | Feedback | When interrupted |
| --- | --- | --- |
| Accepted locally | Immediate pressed/pending feedback at the initiating control, stable size, duplicate submission guarded | Keep editable values. Offer cancel if the underlying action supports it. |
| Work in progress | Show measured progress when available. Show the current step for indeterminate work. Delay expensive loading UI for fast work according to the host standard. | A region can stay usable while another region waits. Keep a persistent result when work outlives the scene. |
| Transfer done, processing outstanding | Show “Processing” and retain identity | Keep server-side processing distinct from bytes uploaded. State whether cancel can still stop it. |
| Confirmed | Reflect the authoritative result at the object. Brief acknowledgment can live on the initiating control. | Return control and leave evidence, such as the new filename or published version. |
| Known failure | State what failed and the smallest valid recovery | Preserve draft and inputs. Provide retry only if safe for the operation. |
| Unknown outcome | Show “Checking status” or “Outcome unknown” and a reconciliation action | Query by scoped operation ID before resubmitting a side effect. Explain how to resume when offline. |

On replacement/cancel, use a request generation or operation ID to discard stale read results. For writes, a canceled UI wait does not establish server cancellation. Reconcile potentially committed operations. For sockets, define subscription key, duplicate handling, ordering or cursor, reconnect snapshot and cleanup. Pause auto-follow when a person is reading earlier content. Queue attention until they opt in. Release observers, timers, streams, pointer capture, temporary object URLs and media when the owning lifetime ends.

## Inputs, layout and art direction

- Start with a semantic button, link, input, list, table, range or dialog when it expresses the interaction. Handle keyboard activation once. Preserve a visible focus indicator across skins. Use concise names for icon-only actions and persistent labels for fields.
- Give drag an explicit handle when a row also scrolls or selects. Distinguish tap from drag by movement; capture the active pointer, preview the destination, then commit on valid release. Cancel cleanly on Escape, pointercancel, lost capture, navigation, or a removed target. Limit touch-action to the intended axis/handle. Provide a visible single-pointer alternative and keyboard operation for the same intent. Rehearse tapping the handle immediately after canceling or completing a drag. Route pointer and synthesized click activation deliberately so a single gesture is handled exactly once.
- Scope layout to the module's available inline size. Set sensible min/max sizes, wrapping, overflow and scroll ownership. Design the action under long text, browser zoom, soft keyboard, orientation change and split panes. Keep sticky controls away from focused inputs. Name the stacking context, clipping ancestor and overlay portal. A higher z-index alone cannot escape an ancestor's clipping.
- Choose spacing and typography from the host. Group by task, align baselines, retain geometry across button labels and reserve number widths. Stretch information according to its meaning. Recompose when a second region no longer fits. Avoid an equal-card grid where a focal object and one contextual tool would do the job.
- Provide an asset brief when imagery earns a place: subject and purpose, focal point, crop at three sizes, source/rights owner if known, decorative or meaningful alt treatment, reserved dimensions and CSS fallback. Source or generate imagery only when requested. A working CSS baseline must preserve every action and state.
- Motion should locate an origin, explain a change or acknowledge a decision. Keep focus and pointer hits on the current scene. Handle reversal mid-transition. Preserve meaning with reduced motion. Use semantic progress and labels; avoid announcing every animation frame or progress tick.
- For performance, confine high-frequency drawing to its active surface. Batch measurements and writes, coalesce pointer/scroll updates, cap offscreen work and load heavy editors on entry. Profile a real interaction before adding virtualization or a new engine.

Reference: [Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events), [W3C dragging alternatives](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/).
