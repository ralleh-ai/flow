# Look it up: tools and sources

Interface facts change: browser support, standard versions, library APIs and platform guidance. Before a deliverable states one of these as fact, look it up and cite it with the date checked. The statuses in this skill were checked in December 2026 and will age: re-verify anything older than six months before relying on it.

## When to look something up

- A claim that a browser feature is supported, Baseline or safe to use
- A WCAG success criterion's number, level or exact requirement
- A library or framework API, option name or version-specific behavior
- A platform guideline value such as target size or motion duration
- A tool's command, flag or MCP tool name
- Any number quoted in [principles and pitfalls](principles-and-pitfalls.md) that a decision depends on

Say what was checked and where: "Popover API: Baseline per MDN, checked 2026-12-04." If no lookup tool is available, say the claim is unverified.

## Tools, if the session already has them

Use what is connected. Do not add MCP servers, extensions or configuration to the user's project for this skill; if a tool would help, name it and let the user decide.

| Tool | Use it for |
| --- | --- |
| MDN MCP server (Mozilla, experimental, `https://mcp.mdn.mozilla.net/`) | MDN search, reference pages and browser-compatibility data |
| Web search and fetch | Specifications, release notes, Baseline status and guidance pages |
| Context7 or a similar documentation MCP | Current documentation for a specific library version |
| Playwright MCP (Microsoft) | Driving a page by its accessibility snapshot; reproducing a flow; checking names and states |
| Chrome DevTools MCP (Google) | Performance traces with insights, console, network, emulation and screenshots in Chrome |
| The client's built-in browser or browser extension | Viewing the running page, screenshots and evaluating `flowTrace` |
| Storybook MCP (`@storybook/addon-mcp`), if the host has Storybook | Listing existing components and stories, so designs reuse them |
| axe MCP server (Deque), if licensed | Accessibility scans and suggested fixes |
| Figma or another design-tool MCP, if connected | Tokens, component names and specs from the design source |

Tool names and flags change between versions. List a server's tools before relying on one.

## Sources by question

| Question | Source |
| --- | --- |
| Does this API exist, how does it behave, which browsers support it? | [MDN Web Docs](https://developer.mozilla.org/), [Baseline on web.dev](https://web.dev/baseline), [Can I use](https://caniuse.com/) |
| What does the HTML standard say about this element or event? | [HTML Living Standard](https://html.spec.whatwg.org/) |
| How should this custom widget behave by keyboard and screen reader? | [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) |
| What does this WCAG criterion require? | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and its [Understanding documents](https://www.w3.org/WAI/WCAG22/Understanding/) |
| Is a native element for this control coming? | [Open UI](https://open-ui.org/) |
| How does the platform expect this to look and move? | [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/), [Material Design 3](https://m3.material.io/) |
| Is there research behind this pattern? | [Nielsen Norman Group](https://www.nngroup.com/articles/), [GOV.UK Design System](https://design-system.service.gov.uk/) (patterns with published research), [Inclusive Components](https://inclusive-components.design/), [Laws of UX](https://lawsofux.com/) |
| Is this interaction fast enough? | [Interaction to Next Paint](https://web.dev/articles/inp), [Long Animation Frames](https://developer.chrome.com/docs/web-platform/long-animation-frames), [Chrome DevTools](https://developer.chrome.com/docs/devtools) |
| How do I hold time or the network in a test? | [Playwright clock](https://playwright.dev/docs/clock), [Playwright network](https://playwright.dev/docs/network), [Mock Service Worker](https://mswjs.io/), [Testing Library](https://testing-library.com/) |
| How do games solve this? | [Game Programming Patterns](https://gameprogrammingpatterns.com/), [Game UI Database](https://www.gameuidatabase.com/), [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/) |
| How should states be modeled? | [Statecharts](https://statecharts.dev/) |

## Modern platform features to consider

Native features often replace a library or custom code. Check each one's current Baseline status and the host's browser support policy before recommending it, and give a fallback when support is newer than the policy.

| Need | Native feature |
| --- | --- |
| Modal and non-modal layers | `<dialog>`, the Popover API (`popover`, `popovertarget`), `inert` |
| Buttons that open or close other elements without script | Invoker commands (`command`, `commandfor`) |
| Position a menu or tooltip relative to its trigger | CSS anchor positioning |
| Animate between states or pages | View Transitions (same-document and cross-document) |
| Animate appearance from `display: none` | `@starting-style`, `transition-behavior: allow-discrete` |
| Effects tied to scroll position | Scroll-driven animations |
| Layout that responds to its container | Container queries, `:has()` |
| Disclosure groups | `<details name="…">` for exclusive accordions |
| Spring-like easing | CSS `linear()` easing |
| Navigation interception and state | The Navigation API |
| Mobile viewport and keyboard | `dvh`, `svh`, `lvh`; `visualViewport`; `interactive-widget` in the viewport meta tag |
| Cancelling listeners and requests | `AbortController` and `AbortSignal.timeout()` |

As of the December 2026 check: same-document View Transitions, CSS anchor positioning and scroll-driven animations are Baseline (scroll-driven animations newly so, with Firefox 159); cross-document View Transitions are not yet supported everywhere. Verify again before relying on these.
