# Structure: scene, modules, submodules, micro

Read this when designing a screen or a component with parts inside parts, deciding where something belongs, or tracing why something collides, overlaps, gets clipped, double-spaces or moves when a neighbor changes. Most of those defects come from a relationship nobody owned.

## Four levels

| Level | What it is | Examples | Sized by |
| --- | --- | --- | --- |
| **Scene** | The whole stage for one activity | A page, a panel, a full-screen editor | The viewport or the host slot |
| **Module** | A region with one job | Header, queue, inspector, composer, player | Its place in the scene's grid |
| **Submodule** | A group inside a module | A card, a toolbar, a field group, a list row | Its module (fills the width, or a track of its grid) |
| **Micro** | One control or mark | Button, field, badge, icon, chip, meter | Tokens (`--control`, the type scale) |

Design top-down and build bottom-up: settle the scene's primary object and action first, then the modules and what each owns, then submodules, and take the micro level from tokens. Don't invent a new button inside a card.

## Give every element a contract

One line per element, written before styling it:

- **Sized by:** who decides my width and height (parent track, content, token)
- **Owns:** the state, data and spacing that live here
- **Exposes:** slots for children, events it sends up, variables it reads (theme, [skin](skinning.md))
- **States:** loading, empty, error, busy, disabled, selected ([empty states](empty-states.md))
- **Never:** the thing it must not do (set its own outer margin, read the viewport, scroll the page)

## Check five relations for every element

**Above: the parent.** Who sizes me, scrolls me, clips me and owns my data? An `overflow: hidden` or `transform` on an ancestor clips my popovers and creates a new containing block. A module inside a sidebar must size from its container (`container-type: inline-size` and `@container`), not the viewport. State lives in the lowest element that every reader shares, and no lower.

**Below: the children.** What do I promise them: a width range, slots, tokens, a skin? Data flows down and events flow up. I own the gaps between my children (`gap`), so children never set outer margins. Reserve the space a child may need later: a hint line, a counter, a busy label ([craft](craft.md)).

**Alongside: the siblings.** Do we share a baseline, a height and an edge? Controls in one row share one height. Edges line up exactly or are clearly offset. Decide which sibling yields first when space runs out, and what wraps. One primary action per region. When one sibling grows (an error appears, an image loads), the others must not move: give it reserved space or let it overlay.

**Between: the gaps and seams.** The parent owns every gap, divider and shared border: collapse double borders into one, and keep dividers out of the children. Insertion markers, drop zones and resize handles live in the gap, owned by the parent. Focus order moves between siblings in reading order. The space between two targets is not a target: at least 24 px each, nothing clickable in the seam.

**On top: the layers.** Tooltips, menus, popovers, toasts, dialogs, drag ghosts and sticky bars. The trigger owns the layer's lifetime and gets focus back when it closes. Use the top layer (`popover`, `<dialog>`) so no ancestor can clip it, and one shared z-index scale (for example sticky 10, dropdown 20, toast 30, dialog 40) instead of escalating numbers. Anchor to the trigger and flip at the viewport edge. A toast never covers the control it reports on. One modal at a time.

## The structure map

For anything with more than a few parts, write the map before the markup. Keep it in the deliverable or as a comment at the top of a prototype:

```text
scene     review page             grid: queue | inspector; owns selection, arrivals, the status region
module    queue                   sized by its grid track; owns paging, filter, the "6 new" bar (reserved height)
submodule   row (×n)              fills the queue; keyed by request id; never reorders while it is being read
micro         title, age, claim badge, [Open]     tokens only
module    inspector               owns the open request; actions act on its id, never on the selection
submodule   decision bar          sticky at the bottom of the inspector, not the page
layer     toast "Approved #482 · Undo"   owned by the decision bar, appears above it, never over it
```

Then walk each line through the five relations. Most layout bugs show up as a relation with no owner.

## Common defects and their owner

| Symptom | Missing relation | Fix |
| --- | --- | --- |
| Spacing doubles or vanishes between cards | Children set margins (between) | The parent sets `gap`; children set none |
| A menu is cut off inside a card | An ancestor clips (above / on top) | Render it in the top layer (`popover`) |
| Z-index keeps climbing | No shared layer scale (on top) | One scale of tokens; layers in the top layer |
| The list jumps when a banner appears | A sibling grows without reserved space (alongside) | Reserve its height, or overlay it |
| A sidebar widget breaks at desktop widths | Sized from the viewport (above) | Container queries on the widget |
| Two panels disagree about the selection | State duplicated in siblings (above) | Lift it to their shared parent |
| Scroll gets stuck in a nested area | Two scroll owners (above / below) | One scroll owner per axis; `overscroll-behavior: contain` on inner panes |
| A list rebuilds on every update | The wrong level owns the keyed list | The list owner updates rows by key ([transitions](transitions.md)) |

## Before calling it done

- [ ] Every element on the map has a "sized by", an owner for its state and an owner for its gaps.
- [ ] No child sets its own outer margin, and no module reads the viewport.
- [ ] Every layer is in the top layer or on the shared scale, and returns focus.
- [ ] Growing any one element (an error, a long name, a loaded image) moves nothing it does not own.
- [ ] One preview at 360 and 1280 px shows each module where the map says ([previews](previews.md)).
