# jg.invests posting schedule (Josh, 12/11/2026)

Each run builds the video for the **next posting day** (the scheduled task asks for "tomorrow's script"), in the house style in `minimal3d/STYLE.md`.
To pick the format, look up the post date's weekday below. The topic comes from the Video Queue row if there is one, otherwise from `queue.md`.
Every format needs **Josh's voiceover recording**: it sets the video's length and the caption timing. The "Also ask for" column lists what else to request.

| Post day | Series | Format (STYLE.md per-format mapping) | Topic source | Also ask Josh for | Source |
|---|---|---|---|---|---|
| **Mon** | Buy / Hold / Sell | Opening `BhsOpen` → one CardScene per ticker (logo as identifier, BUY/HOLD/SELL stamp, price "as of <date> close") → Bars/LN scorecard of last week's calls | Josh's tickers | The tickers and his call on each (prices: pull the last close yourself and label the date) | Josh, 12/11 |
| **Tue** | Day X of learning trading | VWAP chart (`VwapChart`, pointers on the words that name levels) | That day's chart | Remind him once: "Export today's 5-min chart CSV from TradingView or thinkorswim and attach it with your recording." If there's no CSV, don't wait: trace a TradingView screenshot (STYLE.md) | Josh, 12/11 |
| **Wed** | Day X of learning trading **+ Trade recap (if any)** | Day X as Tue. If Josh had a trade: also a trade recap: CardScene trade card (ticker, CALL/PUT, strike + expiry, entry → exit) → result % Flip → LightChart only from his numbers. "My own trade, not a recommendation" | That day's chart; Josh's trade | As Tue, plus: "Any trade to recap this week? If yes: entry/exit prices, strike, expiry, contracts, dates (a broker screenshot works)." No trade = skip the recap, no follow-up | Josh, 12/11 |
| **Thu** | Day X of learning trading | As Tue | That day's chart | As Tue | Josh, 12/11 |
| Fri | Options 101 "Lesson N/30" (keeps the series moving) | Options lesson: Chapter → CardScene/Cubes/StackScene → InkWipe → LightChart → stamp → EndCard. MADE-UP EXAMPLE on the card | Next unchecked lesson in `queue.md` | Nothing extra | Claude's pick, confirm |
| **Sat** | What If…? / weekly news explainer | What If: compound-growth LN + Flip, assumptions on screen ("assumes 7%/yr, not guaranteed"). News: series tag NEWS, key number via Flip/LN over a prop, source line | Josh's pick; else the "Money basics" what-if items (e.g. the $10 coffee) | For news: a licensed photo if he has one (the cover works without it) | Josh, 12/11; #5 What If $10/day (Sat 12/12) |
| Sun | No post | Monday metrics check-in (compare HookA2 vs HookB2 retention from `minimal3d/src/hook/hook_log.md`) | | | hook_log.md |

## Daily news brief (every run, Josh 12/11/2026)
Every run, whatever the day, opens Josh's message with a **news brief**: the top 3–5 market stories since the last run, one line each with the key number and a source link (look them up; never invent). Then offer **one optional video on the top story** (News Short format: tag NEWS, key number via Flip/LN over a prop, source line, cover style F), and say what it would need: his voiceover, plus a licensed photo if he wants one. Build it only if Josh says yes, and on top of the day's scheduled video, never instead of it. No reply = no news video.

## Every video, whatever the day
- Hook: HookA2/HookB2, alternating per `minimal3d/src/hook/hook_log.md`.
- On screen: no header, only a faint "Not financial advice" at the bottom. Captions are one line, sentence case, upper third.
- Length 45–75 s (Sat news can be shorter; worked trades can run 90 s+).
- Cover: `thumbs/lean_cover.mjs`, sent together with the MP4.
- Post text (`post.md`): Instagram, YouTube Shorts title/description/tags, TikTok, and the first-hour pinned comment. Same layout as the 12.12 and 12.11 packages in Drive `jg.invests/2026-12/`.
- Delivered-package row (Content Packages Index): Post date, Channel, #, Title, Type, File name, Drive link, Added on, Notes.
- No trade recommendations. Never invent data. Never search for or insert a photo of a real person.

## Where to change it
Josh edits this table to change the schedule. The scheduled routine's run days and time are set in claude.ai/code → Routines (they can't be changed from inside a run): run Sun–Fri so it builds the Mon–Sat posts.
