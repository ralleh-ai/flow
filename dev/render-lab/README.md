# Flow Render Lab

Run from the Flow checkout with Node.js 20 or newer.

```sh
node dev/render-lab/run.mjs --samples 9
```

Open `dev/render-lab/output/index.html` to switch between **Shortcuts open** and **Light mobile**, compare timings, and inspect each image. The HTML embeds its images and timings, so it can be opened on its own. `results.json` holds every sample. `--out <directory>` writes the report and images somewhere else.

| Experiment | Setup |
| --- | --- |
| Direct SVG | Runs with Node alone. The input is the sketch for the named moment. |
| Sharp SVG to PNG | Install `sharp` in your development environment or set `FLOW_SHARP` to its package path. The lab tests compression levels 1 and 6 so the report can show the tradeoff between encoding time and file size. |
| resvg SVG to PNG | Install `@resvg/resvg-js` in your development environment or set `FLOW_RESVG` to its package path. Loads once before sampling. |
| Chromium PNG | Install Playwright in your development environment or set `FLOW_PLAYWRIGHT` to its package path. Set `FLOW_BROWSER` if you need to point to a Chromium executable. The lab compares cold network idle, cold state readiness, and reused Chromium with state readiness. |

Each experiment runs on one desktop and one mobile moment at 1× scale. The report shows the first desktop render (including setup) separately from the median and P95 of measured samples. Measurements include rendering and returning the image to Node. File writes and chat upload are outside the timer. Use more samples for a more informative P95. A failed or missing renderer stays visible in the report.

Use the **fastest chat sketch** result to decide how to deliver a still image before implementing a prototype. Use the **fastest verified live preview** when measuring the working prototype. A browser capture qualifies only if its PNG bytes match the stable network-idle baseline for that moment. The sketches share the layout intent and sample content with Vector and are independently drawn. Sketch creation time is outside the benchmark.

## Benchmark notes

On Windows x64 with Node 26, 11 samples per renderer and moment produced these medians using the Vector fixture at commit `c7e5ca0`. The lab reruns against the checkout's current fixture.

| Method | Shortcuts open (1240 × 720) | Light mobile (410 × 800) |
| --- | ---: | ---: |
| Cold Chromium, network idle | 1008.0 ms | 981.4 ms |
| Cold Chromium, moment ready | 739.9 ms | 652.1 ms |
| Reused Chromium, moment ready | 187.5 ms | 190.0 ms |
| Direct SVG sketch | <0.1 ms | <0.1 ms |
| SVG to PNG, Sharp compression 1 | 20.0 ms | 16.0 ms |
| SVG to PNG, Sharp compression 6 | 22.8 ms | 17.1 ms |

- Every measured browser PNG matched its scene's idle baseline byte for byte. The main gain came from browser reuse. The faster navigation wait also saved time on a single cold render.
- Sharp's first desktop PNG took 775 ms, including first-use setup inside the renderer. Subsequent renders were much faster. Decoded level 1 and level 6 images matched pixel for pixel. Level 6 cut file size by 26–32% at about 1–3 ms extra per PNG.
- The SVG route starts from a simplified drawing of the named moment. The experiment excludes drawing the sketch and uploading the image to chat. The results cover two fixture scenes on one machine. resvg was unavailable for this run.

The [preview guide](../../.claude/skills/flow/references/previews.md) shows the commands shipped with Flow. The Playwright preview defaults to DOM readiness and accepts a selector for asynchronous moments. Batch states in one command to reuse a browser, and use Sharp level 6 for the SVG path.
