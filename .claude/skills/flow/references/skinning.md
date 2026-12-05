# Skinning with images

Read this when someone wants a component to look like a material or a world ("shiny chrome steel with rusted buttons", "brass and walnut", "a 1980s arcade"), wants images to drive backgrounds, buttons, icons or animation, or wants art they can swap without touching code. The worked example is `assets/examples/skinned-console/`: the default look, a skin made of images, and a guide to every image.

## The rule: a skin is a layer, never the structure

Build and verify the component in plain CSS first: behavior, states, focus and [the craft bar](craft.md). Then the skin only fills named slots. Images never decide:
- **size or hit area:** tokens size every control, and the image stretches or slices to fit
- **text:** labels stay live text on top of the image, never painted into it (translation, zoom, screen readers, search)
- **state:** the component decides hover, pressed, busy and disabled; the skin only supplies a picture for each
- **layout:** a skin may change padding and borders through variables, but never the order or nesting ([structure](structure.md))

A slot the skin leaves unset keeps the CSS look, so a half-finished skin still works.

## Turn a brief into images

When someone describes a look, coach it into slots before drawing anything ([coaching](coaching.md) still applies: one or two questions, not a questionnaire).

1. **Name a material per part.** Split the brief across the component's parts: surface, frame, controls, display, accents, motion. "Chrome steel with rusted buttons" gives: surface brushed steel, frame polished chrome, buttons rusted plate, display dark glass (implied: chrome and rust both need a calm place for text).
2. **Ask at most two questions that change the images.** Where does it live (a game, a kiosk, a brand page, a daily tool)? How loud should it be: subtle texture or full illustration? Is there a reference image? Proceed on stated assumptions otherwise.
3. **Map each material to a slot and a technique** (tables below), and decide which motion becomes an image, with its reduced-motion form.
4. **Make the images.** Procedural materials (metal, rust, wood grain, paper, noise) are small, sharp and editable as hand-written SVG with `feTurbulence`. Photographic or painted looks come from an image generator, a photo or a licensed pack: check the license, export WebP or AVIF at 2× and keep each under about 50 KB. Never copy another product's or brand's art.
5. **Show one image of the result** before polishing ([previews](previews.md)): default and skinned side by side, cropped to the component.
6. **Hand over a swap kit:** the image folder, a skin stylesheet that sets only variables, and a guide listing every slot.

## Material recipes

| Material | Base | Structure | Light | Edges and wear | Best slot |
| --- | --- | --- | --- | --- | --- |
| Polished chrome | Cool grey | Banded gradient that turns light, dark, light again | Sharp white highlights, mirror bands | Thin dark outline, rivets | Frame (9-slice) |
| Brushed steel | Mid grey #9ca3ab | Noise stretched along one axis (`baseFrequency="0.003 0.85"`), stitched to tile | A soft diagonal sheen layered on top | None, or screws | Surface (tile) |
| Rust | Brown-orange gradient #9a4f26 → #6a3014 | Noise at two scales: mottling and flaking | Warm top highlight line | Darker rim, pitting, bolts | Buttons (9-slice, round) |
| Brass, gold | #b58a3c → #6e4f1c | Faint vertical brushing | Warm, broad highlights | Darkened recesses (patina) | Accents, knobs |
| Wood | Warm brown | Long low-frequency noise for grain, darker rings | Satin, not glossy | Rounded worn corners | Surface (tile, seamless) |
| Leather | Deep brown or black | Fine high-frequency noise | Matte | Stitched border (in the 9-slice edge) | Panels |
| Glass, acrylic | Dark or tinted, translucent | Smooth | One diagonal reflection in a corner | Bright inner edge | Displays (9-slice with fill) |
| Paper, card | Off-white | Very faint fibers | Flat | Torn or deckled edge, drop shadow | Cards |
| Neon | Near-black background | None | Glow from layered shadows, not the image | Tube ends | Text and outlines (CSS, not images) |
| Pixel art | A limited palette | A grid at 2× or 4× | Hard-edged | No anti-aliasing | Everything; `image-rendering: pixelated` |

Keep the place where text sits plain: dark glass, flat paper or a scrim. Texture belongs around text, not under it.

## Techniques

| Need | Technique | Notes |
| --- | --- | --- |
| A surface of any size | **Tile**: `background-image` repeating | Make edges seamless: stitched noise, or offset by half and repair the seam |
| Light over a surface | **Stretch**: `background-size: 100% 100%`, SVG with `preserveAspectRatio="none"` | Only for smooth gradients; detail would distort |
| A frame or button of any size | **9-slice**: `border-image-source`, `-slice`, `-width` (`fill` to paint the middle) | Corners never stretch: put rivets and rounded corners there. `round` repeats textured edges instead of stretching them |
| Hover, pressed, disabled | **One file per state**, same size and cut | Different sizes or cuts make the label jump when the state changes |
| Motion | **Sprite sheet**: frames side by side, `animation: … steps(N)` on `background-position` | The last frame must lead into the first. Under reduced motion, slow it or show one frame |
| Icons | An image in a fixed box, or `mask-image` to keep `currentColor` | Keep the text label when the icon carries meaning |

## The slot contract

Name slots `--skin-<part>` and `--skin-<part>-<state>`, with companions for cuts (`--skin-button-slice: 16 fill`, `--skin-button-width: 16px`) and frames (`--skin-busy-frames`, `--skin-busy-size`). The component reads every slot with a fallback: `border-image-source: var(--skin-button, none)`. A skin may also set switches for parts it replaces (`--busy-css: none; --busy-image: block`) and the colors that suit its materials. Colors are the fallback if an image fails, so pick them to keep text readable on their own.

## Pitfalls

- **Relative `url()` values inside custom properties.** Browsers have disagreed about whether they resolve from the stylesheet that declares the variable or the one that uses it. Keep the skin stylesheet in the same folder as the page (or inline), and write image paths from there, so both readings agree.
- **`border-image` ignores `border-radius`.** Draw the rounding in the image. The element still needs a border width and style for the image to show.
- **The first hover flashes** while its image loads. Preload state images: `content: url(a.svg) url(b.svg)` on a hidden pseudo-element, or `<link rel="preload" as="image">`.
- **Contrast over texture.** Check text against the lightest and darkest parts of the image, not its average. Add a scrim or a text shadow when needed. Focus rings need two tones (a light ring and a dark halo) to show on every material.
- **Forced colors** (Windows High Contrast). Under `@media (forced-colors: active)`, drop textures and let system colors and borders draw the control.
- **Right-to-left.** Mirror directional images (arrows, lighting that implies a side) under `[dir=rtl]`.
- **Dark mode.** Material skins usually stay the same in both schemes. Say so, and keep the page around them following the scheme.
- **Weight.** Count the bytes of every image a view loads. SVG with filters is tiny but costs paint time on very large areas: tile it rather than stretching a huge one.

## Before calling a skin done

- [ ] The default CSS look still works with the skin removed, and with any single image blocked.
- [ ] Every image is in the guide: slot, file, size, cut, states and a swap tip.
- [ ] Every state has an image of the same size and cut. Nothing jumps between states.
- [ ] Text and focus pass contrast on every part of every image.
- [ ] Motion has a reduced-motion form. Forced colors still shows every control.
- [ ] The [craft audit](craft.md) findings are reviewed at relevant narrow and wide widths, and one preview shows default and skinned side by side.
