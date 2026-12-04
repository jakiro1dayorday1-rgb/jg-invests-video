# jg.invests video pipeline: instructions for Claude

Each run makes one vertical short (1080×1920, 30 fps) for the jg.invests channel (Instagram Reels + YouTube Shorts) in the house style in `minimal3d/STYLE.md`.
To keep runs cheap: write a JSON spec, don't write animation code. Don't open `engine/` unless a render fails or a new scene type is needed.

## Run steps
1. `./setup.sh --core`. That's enough for any spec-based episode. Use `./setup.sh` (adds Remotion + Manim, ~2 min) only if this episode needs them.
2. **Topic:** the one the user gave, otherwise the first unchecked item in `queue.md`.
3. **Spec:** create `episodes/YYYY-MM-DD-<slug>.json`, starting from the closest template:
   - single option or simple payoff → `episodes/2026-11-08-long-call.json`
   - multi-leg strategy → `examples/iron-condor.json`
   - money basics / comparisons → `examples/bars.json`
   - The schema is in `docs/SPEC.md`.
4. `node engine/render.js <spec> --facts`. Use these exact numbers (max loss/gain, breakevens, P/L at each dot stop) in captions and takeaways. Fix every `WARN`.
5. `node engine/render.js <spec> --check`, then Read the one image `out/<id>_check.jpg`. Look for overlapping text, anything past x≈960 (that area sits under the IG buttons), captions over 2 lines, and empty-looking moments. Fix and re-check. Stop after 2 rounds.
6. `node engine/render.js <spec>` writes `out/<id>.mp4` (about 1.5 s of render per second of video). Don't inspect frames after this.
7. Tick the item in `queue.md` with the date, then commit the spec and the queue (never `out/`) and push.
8. Send the mp4 to the user with SendUserFile. Also send the `post` block (YouTube title, IG caption, hashtags) as text they can paste.

## House style: Minimal 3D (Josh, 12/4/2026)
The look is defined in `minimal3d/STYLE.md`; read it before building any video and follow it over anything else in this file. Build videos in Remotion from `minimal3d/` (scene library `src/Gallery.tsx`, worked example `src/Minimal.tsx`) plus finished Blender props from `props/`. The older spec engine in `engine/` (dark 2D charts, star watermark) is retired for new videos; use it only if Josh asks for the old look.
- Footer on every video: "Educational only, not financial advice."
- Captions: one line, sentence case, upper third. They double as the voiceover script.
- Length: 45–75 s by default (shorter only for quick tips/news; 90 s+ only for worked trades).

## Writing the script
- **Shape:** hook (a number or question in the first 1–2 s) → the mechanism (chart builds) → the payoff moment (dot moves, number counts) → one-line takeaway → end card.
- **Options series:** title it "Lesson N/30" from `queue.md`. Each lesson is what I learned + one simple example + one "what confused me" line. Keep it learn-in-public and honest.
- **Options examples:** put HYPOTHETICAL in the payoff header. Use realistic strikes and premiums, not too-good-to-be-true ones.
- **Real-world figures** (returns, rates, CPI, earnings): look them up, put the source in a `note` label, and label assumptions on screen ("assumes 7%/yr, not guaranteed"). Never invent data.
- No trade recommendations, no "you should buy". Explain the mechanics only.

## Extending
- **New scene type:** add a function to `SCENES` in `engine/frame.js`, document it in `docs/SPEC.md`, and add a template in `examples/`.
- **Manim** (after full setup), for math-heavy animation such as Greeks curves: `manim -qh --resolution 1080,1920 --fps 30 scene.py Name`, then cut the clip into the episode with ffmpeg.
- **Remotion** (after full setup) has to use Playwright's Chromium: `--browser-executable "$(node -e "console.log(require('playwright').chromium.executablePath())")"`.
