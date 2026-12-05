# Integrate into the host without disturbing it

Use this reference once a design or interaction script has been accepted and the user asks for product code. The skill adapts to the project. The project never adapts to the skill.

## Footprint rules

- Add no dependencies, configuration, scripts, launch files, ignore entries, folders or tooling for the skill's sake. If a library would materially help, name it, state its cost and ask first.
- Keep prototypes, sketches, exports and evidence outside the repository, in the session scratchpad or the operating system's temporary directory, unless the user asks to keep them somewhere.
- Do not copy the bundled workbench, its CSS or its scenes into the host. They are worked examples to learn from, not a component library.
- Follow the host's existing component structure, state approach, styling, naming, test layout and accessibility conventions. Do not restructure an architecture to fit a pattern from this skill.
- Change only the files the feature needs. Report every file touched.

## Discover what the host already has

Read the manifest, its scripts and a nearby component similar to the target. Record only what the feature uses:

| Concern | Look for | Use |
| --- | --- | --- |
| Rendering and state | Framework, local state style, store (Redux, Zustand, Pinia, signals, services), server actions, data-fetching library | The owner for each phase in the script |
| Requests and mocks | Fetch wrapper, query cache, MSW, framework test mocks, fixtures directory | Holding a response in a given state for rehearsal and tests |
| Isolation | Storybook or Ladle stories, a preview or dev route, framework previews | A moment per story or route, only if this tool already exists |
| Tests | Unit runner, Testing Library, Playwright or Cypress, accessibility checks | One test per script path |
| Design system | Button busy states, form components, toasts, tokens, motion settings | Reuse existing busy, error and empty states before writing new ones |

When something is missing, say so and use the closest existing tool. Without a browser test runner, deliver the verification checklist for manual review instead of installing one.

## Map the script onto code

- **Phases → one owner.** Represent mutually exclusive phases (idle, submitting, succeeded, failed, unknown) as one value in the host's idiom, such as a TypeScript union, an enum or a status string, rather than several independent booleans that can contradict one another. Keep the owner's transitions pure and testable when the host style allows it.
- **Guards → the owner.** A repeated trigger while busy is rejected where the state lives, not only by disabling the button.
- **Side effects (`⇢`) → the host's request layer**, with an operation id or request generation so a stale response cannot overwrite a newer one.
- **Focus and announcements (`◎`) → explicit code** at the transition that causes them. Use the host's live-region or toast mechanism when it has one.
- **Timing → host tokens.** Use the design system's motion durations and its reduced-motion handling.
- **Each `END` → a check** that the resting state is complete: no leftover spinner, lock, timer, listener or object URL.

## Prove it in the host

1. Write one test per script path in the existing runner and folder conventions. Name each test after its beat path ("save: 1→2a keeps values on 422").
2. Run the project's own lint, type and test commands. Do not add new gates.
3. Walk the verification checklist in the real renderer at narrow, middle and wide sizes, with keyboard and with reduced motion.
4. Record any difference between the prototype's fixture contract and the real API, such as status codes, field names, timing or error shapes. Update the script so that it describes the shipped behavior.
