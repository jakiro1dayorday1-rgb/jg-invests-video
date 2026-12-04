# Episode spec (episodes/*.json)

All times are in seconds from the start of the video. Scenes may overlap; each one fades itself in and out.

```jsonc
{
  "id": "2026-11-15-long-put",         // output name: out/<id>.mp4
  "topic": "Lesson 13/30: buying puts",
  "duration": 55,
  "theme": { "gain": "#ffffff", "loss": "#7a7a7a" },  // optional; green/red = "#3ddc84" / "#ff5a5f"
  "handle": "jg.invests",               // optional
  "watermark": true,                    // corner star; optional
  "audio": "2026-11-15-long-put.m4a",   // optional voiceover/music, path relative to the spec
  "captions": [[0.2, 2.0, "what if $200"], ...],   // [start, end, text], upper third, ≤2 lines
  "post": { "youtube_title": "...", "ig_caption": "...", "hashtags": ["#optionstrading", "..."] },
  "scenes": [ ... ]
}
```

## Scene types

**hook**: a big number, plus an optional connector and a second number.
```json
{ "type": "hook", "start": 0, "end": 4.4, "beat": 2.0,
  "top":    { "value": 200,   "prefix": "$", "suffix": "", "label": "PREMIUM · 1 CALL CONTRACT", "tone": "bright", "count": true },
  "connector": "CONTROLS",
  "bottom": { "value": 10000, "prefix": "$", "label": "100 SHARES × $100", "tone": "dim" } }
```
`beat` is when the bottom number arrives. Leave out `bottom` to show a single centered number. `"count": false` turns off the count-up.

**bars**: 2–4 bars that grow one after another. `bright` is the hero bar (gain color) and `dim` is the rest.
```json
{ "type": "bars", "start": 0, "end": 9, "stagger": 0.9, "grow": 1.4,
  "items": [ { "label": "NEEDS · 50%", "value": 2000, "count": 2000, "prefix": "$", "tone": "dim" },
             { "label": "SAVINGS · 20%", "value": 800, "display": "$800", "tone": "bright" } ],
  "note": "SOURCE / ASSUMPTION LINE", "note_at": 3.0 }
```
`value` sets the bar height. `count` counts up to that number, or use `display` for fixed text.

**payoff**: an options P/L-at-expiration chart, computed from the legs.
```json
{ "type": "payoff", "start": 4.3, "end": 15.4,
  "header": "HYPOTHETICAL · STRIKE $100 · PREMIUM $2",
  "legs": [ { "type": "call", "side": "long", "strike": 100, "premium": 2, "qty": 1 } ],
  "range": [90, 115],
  "dot": [[9.6, 96], [10.9, 102], [11.4, 102], [13.6, 110]],
  "finalLabel": { "at": 13.4, "text": "PROFIT · OPTION NOW WORTH $1,000" },
  "times": { "axes": 4.4, "draw": 5.6, "drawEnd": 8.2 },
  "multiplier": 100 }
```
- Leg `type`: `call`, `put` or `stock`. A stock leg uses `entry` instead of `strike`/`premium`. `side` is `long` or `short`.
- `dot` lists `[time, price]` keyframes. The dot eases between them and the big P/L readout follows it.
- Max loss, max gain and breakevens are labeled automatically. A breakeven appears when the dot first reaches it.
- `times` is optional. By default the chart draws from start+1.3 to start+3.9.
- Pick a `range` that puts every strike and breakeven well inside the chart.

**takeaway**: stacked headline lines.
```json
{ "type": "takeaway", "start": 15.1, "y": 850,
  "lines": [ { "text": "Risk: $200.", "at": 15.1, "tone": "dim" }, { "text": "Upside: uncapped.", "at": 17.0 } ] }
```

**endcard**: star, handle and disclaimer: `{ "type": "endcard", "start": 18.2 }`. Give it the last ~1.8 s.

## Commands
`--facts` prints numbers and lint warnings · `--check` writes a contact sheet · `--at 3.5,9` writes full-size stills · no flag does the full render.
