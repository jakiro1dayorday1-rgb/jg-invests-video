# jg.invests video pipeline: instructions for Claude

Each run makes one vertical short (1080×1920, 30 fps) for the jg.invests channel (Instagram Reels + YouTube Shorts) in the house style in `minimal3d/STYLE.md`.
To keep runs cheap: copy and adapt existing scenes from `minimal3d/src/Gallery.tsx` and `minimal3d/src/Minimal.tsx`; don't write new 3D from scratch unless no scene fits.

## Run steps
1. `cd minimal3d && npm install`. Read `minimal3d/STYLE.md`.
2. **Topic:** the one the user gave (or the scheduled task's Video Queue row), otherwise the first unchecked item in `queue.md`.
3. **Episode:** create `minimal3d/src/episodes/<YYYY-MM-DD>-<slug>.tsx` from the closest scenes (see STYLE.md's per-format mapping), timed to the voiceover's word timestamps, and register it in `src/Root.tsx`. Compute every number (max loss/gain, breakevens, P/L) in code and use those exact values on screen.
4. Render a still of every scene (pattern: `gallery.mjs`) and Read them. Look for clipped or overlapping text, art in the caption band, anything past x≈960 (under the IG buttons). Fix and re-check, at most 2 rounds.
5. Render the MP4 (pattern: `full.mjs`, H.264, crf 16). About 25 s of render per second of video.
5b. **Cover (Josh, 12/10/2026, every video):** write the episode's `cover.json` (style per Brand Guide "Thumbnails (covers)") and run `node thumbs/lean_cover.mjs cover.json thumbnail.png` from `minimal3d/`; Read the PNG and fix anything clipped. Send thumbnail.png with the MP4. News (style F): use `photo` only if Josh supplied one; otherwise build it with the story's prop plate as `hero` (the cover never shows a reminder), and in the run's message tell Josh in one line to add a licensed photo (safest: federalreserve.gov, whitehouse.gov, the company's own press kit) and rebuild when he uploads it. Never search for, download or insert a photo of a real person yourself.
6. Tick the item in `queue.md` with the date, then commit the episode source and the queue (never MP4s) and push.
7. Send the mp4 with SendUserFile, plus the post text as the scheduled task describes.

## House style: Minimal 3D (Josh, 12/4/2026)
The look is defined in `minimal3d/STYLE.md`; read it before building any video and follow it over anything else in this file. Build videos in Remotion from `minimal3d/` (scene library `src/Gallery.tsx`, worked example `src/Minimal.tsx`) plus finished Blender props from `props/`. The older spec engine in `engine/` (dark 2D charts, star watermark) is retired for new videos; use it only if Josh asks for the old look.
- On screen (Josh, 12/10/2026): no header; only "Not financial advice", small and faint at the bottom (see STYLE.md "On-screen text").
- Captions: one line, sentence case, upper third. They double as the voiceover script.
- Length: 45–75 s by default (shorter only for quick tips/news; 90 s+ only for worked trades).

## Writing the script
- **Shape:** hook (a number or question in the first 1–2 s) → the mechanism (chart builds) → the payoff moment (dot moves, number counts) → one-line takeaway → end card.
- **Options series:** title it "Lesson N/30" from `queue.md`. Each lesson is what I learned + one simple example + one "what confused me" line. Keep it learn-in-public and honest.
- **Options examples:** put MADE-UP EXAMPLE (or HYPOTHETICAL) on the card or chart. Use realistic strikes and premiums, not too-good-to-be-true ones.
- **Real-world figures** (returns, rates, CPI, earnings): look them up, put the source in a `note` label, and label assumptions on screen ("assumes 7%/yr, not guaranteed"). Never invent data.
- No trade recommendations, no "you should buy". Explain the mechanics only.
- **Hook, intro, close (Josh, 12/11/2026; every script):** the first 2 s land ONE number or one sharp claim, under ~12 words, with no disclaimer. Lessons: "Welcome to Lesson N of 30…" comes after the first beat (or only on screen), never right after the hook. The close keeps at most two lines (the one question + one of: next lesson or "if anything's unclear, tell me below"), then the disclaimer.

## Titles (Josh, 12/11/2026; every post, every platform title)
Search phrase first, then the hook, under 60 characters. Use the formula for the format:
| Format | Formula | Example |
|---|---|---|
| What If / Money Basics | Amount + action + outcome/age | Invest $10 a Day From Birth: How Much by 65? |
| Options lesson | Search term + plain promise + (Lesson N/30) | Strike Price & Premium Explained (Lesson 3/30) |
| Trade recap | Strategy + ticker + the one number | Covered Call on NBIS: Paid $112 to Wait |
| News | Event + number + what it means | Jobs Report -6,000: What It Means for You |
| Buy / Hold / Sell | Search phrase + tickers | Stocks I'm Buying This Week: NBIS, INTC |
| Day X | Series + topic + "explained" | Learning to Trade Day 2: VWAP Explained |
- The search phrase is what a beginner would type (invest $10 a day, strike price, covered call, jobs report, VWAP), never a made-up label.
- Hold back the payoff number when the video reveals it (the title asks, the video and cover answer); keep "could"/"?" on any projection.
- Every number in a title must match the video's math exactly (e.g. $10 a day from birth to 18, not "for 65 years").

## YouTube description (Josh, 12/11/2026; every video, replaces the 12/4 format)
One paste-ready block, blank line between the parts, no links:
```
My real trade: 2 VIX calls, 23 strike, expiring Dec 16, bought for about $0.73 each (about $146 total). VIX closed Dec 10 at 26.23, up 26.5%, and the calls were up about $441 (+302%). Covers how call options on the VIX work, why they price off VIX futures, the Wednesday-morning cash settlement, break-even (23.73) and max loss (the premium).

Tiktok/Instagram: @jg.invests

My own trade, not a recommendation. Educational only, not financial advice.

#optionstrading #calloptions #vixtrading
```
1. One short synopsis paragraph: the setup with its real numbers (trades start "My real trade:"; made-up examples say "Made-up example:"), the result if there is one, then one "Covers …" sentence listing what the video explains.
2. `Tiktok/Instagram: @jg.invests` as plain text (no link).
3. Trades: `My own trade, not a recommendation. Educational only, not financial advice.` Everything else: `Educational only, not financial advice.`
4. Exactly 3 topic hashtags, #optionstrading first for options videos; no #shorts.

## Extending
- **New scene type:** add a function to `SCENES` in `engine/frame.js`, document it in `docs/SPEC.md`, and add a template in `examples/`.
- **Manim** (after full setup), for math-heavy animation such as Greeks curves: `manim -qh --resolution 1080,1920 --fps 30 scene.py Name`, then cut the clip into the episode with ffmpeg.
- **Remotion** (after full setup) has to use Playwright's Chromium: `--browser-executable "$(node -e "console.log(require('playwright').chromium.executablePath())")"`.

## Working with Josh (Josh, 12/10/2026)
- Before suggesting a workaround or sending Josh anywhere, check whether what he already has works, and lead with that.
- If something can't be done (tool refuses, account limit), say so in one line with the exact error. Don't send him to try it elsewhere unless you know it works there.
- No circles: one clear answer, then stop.
