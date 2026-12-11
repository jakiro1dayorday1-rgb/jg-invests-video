# jg.invests house style: Minimal 3D (from Dec 4, 2026)

Josh approved this look on Dec 3–4, 2026. It replaces the cartoon look (ink-star narrator, Chad & Average Joe, Greeks crew, Bull & Bear, Tipster Tony) for every new jg.invests video. Reference renders: the "Minimal 3D look (Dec 4)" page of the jg.invests Visual Storyboard canvas (https://claude.ai/artifact/CSe518CRjao2L8vpNynsdF) and the approved 15 s test, `src/Minimal.tsx`.

## The look
- Product-render minimalism: glossy 3D objects on a near-black studio floor (`#111111` → black, soft fog), soft studio lighting (RoomEnvironment env map, ACES tone mapping, soft shadows), clearcoat materials.
- Dark scenes and light scenes (`#f2f2ee` paper) alternate. The switch is an **ink-bleed transition** with the ink star at its center (`InkWipe` in `src/Gallery.tsx`). Never a white flash: that is the reference channels' move, not ours.
- Slow, constant camera moves (orbit, push-in, dolly). No hard cuts; at least one match cut per video.
- No mascot faces, no stick figures, no cartoon characters. No real people, no copyrighted characters.
- Color only for meaning: green `#22a95b` = gains, red `#e5484d` = losses. Everything else is ink/grey.

## Type and captions
- Inter Tight only.
- Captions: ONE line, sentence case, Inter Tight 500, ~50 px, upper third (top ≈ 236 px), no word pills or boxes. White on dark scenes, `#111` on light scenes. Word-synced to the voiceover, at most ~4 words/sec. Keep the caption band clear of scene art.
- Numbers use the label-over-number pattern (`LN`): small grey uppercase label, big light-weight number.
- Footer on every frame: "Educational only, not financial advice." Options examples also carry "MADE-UP EXAMPLE" (or HYPOTHETICAL) on the card or chart itself.
- Series tag at the top, e.g. "LESSON 4 / 30", "NEWS", "BUY / HOLD / SELL". Trade recaps (Josh, 12/4/2026): "Trade recap · <kind of trade>" (Covered call, Short put, Cash-secured put, Iron condor, Long call, Shares…) with "My own trade, not a recommendation" under it, for the whole video. Worked example: `src/episodes/e13/` (#13, NBIS covered call).

## jg.invests signatures (what makes it ours, not a copy)
1. Ink star as a small maker's mark: printed on every 3D card, used as the moving price marker on charts, glowing on the end card. Never a narrator or mascot.
2. Ink-bleed transitions instead of a white flash.
3. Distressed ink stamps for verdicts (MAX LOSS, BREAK-EVEN, ASSIGNED, EXPIRED WORTHLESS, BUY/HOLD/SELL).
4. Brush-ink annotation arrows (thick, matching the logo), not thin pen lines.
5. Green for gains as well as red for losses.
6. The 30-lesson system on screen: chapter card with the 30-notch progress strip, "Preview: Lesson N" teasers.
7. Options-native props (contract card, 100-share cube grid, theta day tiles, break-even flip counter) and the Blender prop library (`../props/catalog.md`).
8. Josh's own voice and the "what confused me" beat.

## Scene library (`src/Gallery.tsx`, composition "Gallery", prop `scene`)
Each scene is hard-coded with a made-up example; copy it into the episode and swap the text and numbers.
| Scene | Use for |
|---|---|
| `Chapter` | Opening chapter card: "Lesson N / 30" + 30-notch progress strip (series tag for other formats) |
| `CardScene` | The contract card hero (stock, strike, expiry; CALL/PUT); also trade cards and Buy/Hold/Sell ticker cards |
| `Cubes` | 1 contract = 100 shares; any "N of 100" idea |
| `StackScene` | Money paid / premium / cost stacking up, with an ink stamp |
| `Tiles` | Days passing, time decay, countdowns |
| `Flip` | Number reveal (break-even, price, %): split-flap counter |
| `Bars` | Comparisons (premium by expiry, rates, returns) |
| `LightChart` | Light-scene payoff or price chart with green/red zones, brush arrow, star marker |
| `InkWipe` | Dark ↔ light transition |
| `EndCard` | Glowing ink star + jg.invests + "Learning options in public · Next: <next>" (loops back to the hook) |
Full worked example with timing, camera rig and captions: `src/Minimal.tsx` (composition "Minimal").

Per-format mapping:
- Options lesson: Chapter → CardScene/Cubes/StackScene (mechanism) → InkWipe → LightChart (payoff) → Flip/stamp (the number) → EndCard.
- News Short: series tag NEWS; the key number via Flip or LN over a slow 3D prop (calendar, gauge, house, shopping bag from the prop library); Bars for comparisons; source line on screen.
- Buy / Hold / Sell: one CardScene per ticker (official logo printed on the card face only as an identifier, ticker, BUY/HOLD/SELL ink stamp in green/red/grey, price "as of <date> close"), then a Bars or LN scorecard for last week's calls.
- Trade recap: CardScene trade card (ticker, CALL/PUT, strike + expiry, entry → exit), result % via Flip in green or red, LightChart only from the numbers Josh gave.

## Hero props (Blender)
Use a finished prop from `../props/` (see `catalog.md`) as the one "wow" shot when the topic fits: drop it in with `<PropHero slug="vault" top={560} width={760} />` from `src/PropHero.tsx` (plays `props/loops/<slug>.webm` with transparency and a slow push; `still` uses the PNG), then put the labels, numbers and captions on top in Remotion (each prop's blank label area is listed in `../props/catalog.md` / the Prop Library doc). `public/props` links to `../props`, so nothing needs copying. Never render a new Blender prop inside a production run.
- Pick by topic, e.g. vault = cash-secured puts / emergency fund, hourglass = theta / time, calendar = expiration / news dates, gauge = IV / VIX, coin stacks = premium / max loss, lock on shares = covered calls / HOLD, scales = this-vs-that, umbrella = hedging, dice = probability, house = mortgages / rent vs. buy, gold bar = safe havens, shopping bag = inflation / CPI, trophy = milestones, contract card = any trade or lesson card, dial = strikes.
- Once a week max per prop: check `../props/usage.md` before choosing; after Josh approves the video, add a line there (date, video #, slug, series) and commit it with the episode.

## Rendering
- `cd minimal3d && npm install` (Remotion 4.0.545, @remotion/three, three 0.170, @react-three/fiber 8).
- Browser: `/usr/bin/google-chrome` if it exists, else Playwright's Chromium (`node -e "console.log(require('playwright').chromium.executablePath())"`). Always `chromiumOptions: {gl: 'swangle'}`, `concurrency: 2`, `timeoutInMilliseconds: 120000`. See `full.mjs` (video) and `gallery.mjs` (stills).
- Gate fonts and the star PNG with `delayRender` before mounting `ThreeCanvas`; build CanvasTextures synchronously in `useMemo`.
- Expect ~25 s of render per second of video. Length = the voiceover audio.
- Check one frame from every scene with Read before sending (text clipped, art in the caption band, past x≈960 under the IG buttons).

## Hook motion: first 3 seconds (Josh, 12/10/2026)
The hook must move on its own, not rely on the voiceover. Use `src/hook/HookKit.tsx` (worked example: `src/hook/HookDemo13.tsx`, composition "HookDemo13").
- Frame 0 is already readable: the hook number or idea is fully on screen (BigNumber punches in from 112% and glows; never fades up from nothing).
- Then something new moves in at least every ~0.5 s through 3.0 s, e.g.: sub-label (0.35 s) → chips pop in (0.45–0.8 s) → a chart draws itself with the ink star riding the tip (0.15–1.7 s) → table rows slide in one by one (from ~1.1 s, 0.3 s apart) → an ink stamp lands (~2.3 s).
- The camera never sits still: HookStage push + Depth parallax layers, plus one LightSweep.
- Charts in the hook use only real or computed numbers (payoff math from the trade, sourced prices) and say what they are in a small note; illustrative shapes are labeled "made-up example".
- Keep the caption band (y 300–420) and everything below y ≈ 1600 clear in the hook.
- Flicker rule still applies: no CSS-3D element (3D card, tilted gauge) inside HookStage or Depth (they use transforms); put a 3D card or a Blender prop (PropHero) outside them.

## On-screen text (Josh, 12/10/2026; replaces the footer and the "Trade recap · <kind>" label rules here and in the Brand Guide)
- No header or series label at the top of the video.
- The only fixed on-screen text: "Not financial advice", small and faint near the bottom (`NotAdvice` in `src/hook/MinimalHooks.tsx`: Inter Tight 22 px, white at 32% opacity, bottom 64 px). Captions and post text keep their own disclaimer lines as before.
- Hooks stay minimal: the graph, the one number, and the moving captions. No chips, tables or stamps on the first screen.
- HOOK ROTATION (Josh, 12/10/2026): every video opens with HookA2 or HookB2 from `src/hook/MinimalHooks.tsx`, alternating: read the last line of `src/hook/hook_log.md`, use the other one, and log this video there (commit it with the episode). A2 = big number above a line that draws upward; B2 = the number rides the tip of the line. Both: word-by-word captions with money/number words slightly larger and green (soft pop), and an impact beat (small camera kick + ring from the ink star + number pulse) when the line tops out. Pass props: `value` (e.g. "+$112"), `color` (green gain / red loss), `points` (real or computed data for the line, e.g. the trade's payoff at expiry or the day's price path), `words` (the voiceover's word timestamps) and `impact` (seconds when the line tops out). The hook runs about 3-4 s, then cut into the episode's first scene. Don't add a hedge-word pop (Josh, 12/10/2026).
- MONDAY BUY / HOLD / SELL OPENING (Josh, 12/11/2026; replaces A2/B2 and the single logo-and-label card for Mondays only, and is not logged in hook_log.md): `BhsBoard` in `src/hook/BhsBoard.tsx` (mock: composition "BhsBoardMock"). Three solid headers flash in left to right: TRIM (red), HOLD (grey), BUY (green); then each ticker's tile drops in under its column, with the company's logo captured from its own site (`logo` prop, a path in public/), or the ticker text if no clean logo. Pass `trim`, `hold`, `buy` (Josh's calls from the picks doc; a "Sell" call goes under TRIM, and a full exit gets "sold" in its later card), `words` and `note` ("Prices as of <date> close"). Runs about 3-4 s, then cut to the first ticker's card. Spoken hook: "Here's what I'm trimming, holding and buying this week."

## Charts (Josh, 12/10/2026): use this style for ALL graphs until Josh approves another
- The VWAP chart in `src/hook/VwapScene.tsx` (composition "VwapDemo") is the house chart: green/red candles, white VWAP line, dashed white upper/lower bands with a faint fill, slow push toward the latest pointer.
- Pointers: when the dialogue names a line or level ("VWAP", "upper band", "lower band", a price), a brush-ink arrow + short label lands on it at that word's timestamp, the line thickens while pointed at, and the previous pointer fades. Cues come from the voiceover's word timestamps.
- Data: real OHLCV only (or clearly labeled "Made-up example"). VWAP and bands are computed in code (`vwapBands`).

## "Day X of learning trading" charts (Josh, 12/10/2026)
- ALWAYS remind Josh, in the script delivery and again when asking for the recording: "Export today's 5-min chart data as a CSV from TradingView or thinkorswim and attach it with your recording." With the CSV, draw the chart with `VwapChart` (candles, VWAP, bands, pointers).
- No CSV with the recording (Josh, 12/10/2026): don't ask or wait for one; go straight to this. Fallback if no CSV (Josh prefers the animated version): pull the chart yourself as a TradingView widget screenshot (Playwright on an HTML page using https://s3.tradingview.com/tv.js, the day's symbol and interval, `studies: [{id: "VWAP@tv-basicstudies"}]`, dark theme, top toolbar hidden; wait ~15 s; deviceScaleFactor 2; Josh's own screenshot works too), then trace it: `python3 tools/trace_tv.py <png> src/hook/data/<sym>_<date>.json` (reads the price axis by OCR, candles, volume and the VWAP line; prints the bar count and $/px). Read a still and compare with the screenshot before using it. Draw it with `VwapChart` via `tracedBars()` in `src/hook/TracedScene.tsx` (composition "TracedDemo"): pass `vwapLine` (the traced VWAP), `times`, `width={850}`, and cues for arrows/labels as with CSV data. Note line: "Traced from TradingView chart · <symbol> <interval> · <date>". Traced prices are approximate (about a cent per 2 px), so never quote a traced number on screen as exact; captions say only what the chart visibly shows.
- Last resort (trace fails): show the screenshot itself with `ScreenshotCard` in `src/hook/ScreenshotScene.tsx` ("ShotDemo"): a framed card about 900 px wide, a credit line "Chart: TradingView · <symbol> · <interval> · <date>", short supporting text under the card, no arrows.
