# jg-invests-video

The short-form video pipeline for **jg.invests**. Each episode is a small JSON file (`episodes/`), and one command turns it into a 1080×1920 MP4 in the channel's house style.

```bash
./setup.sh --core                                       # fonts + engine (~15 s); ./setup.sh adds Remotion + Manim
node engine/render.js episodes/2026-11-08-long-call.json --check   # preview sheet → out/
node engine/render.js episodes/2026-11-08-long-call.json           # final video → out/
```

- `engine/`: the renderer. It draws frames on a canvas in headless Chromium, ffmpeg encodes them, and the options payoff math is in `payoff.js`.
- `episodes/`: one spec per published video. `examples/` has templates.
- `queue.md`: the topic backlog that scheduled runs take from.
- `CLAUDE.md`: step-by-step instructions for Claude runs. `docs/SPEC.md` documents the spec format.
- `assets/star_white.png`: the logo used for the watermark and end card.

Educational content only, not financial advice.
