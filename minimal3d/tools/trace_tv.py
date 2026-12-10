#!/usr/bin/env python3
"""Trace a TradingView candlestick screenshot (dark theme) into bar data for VwapChart.

Usage: python3 tools/trace_tv.py <screenshot.png> <out.json> [--agg N]

Reads: price axis labels (tesseract OCR on the right-hand strip) -> pixel-to-price map,
bright green/red candles -> open/high/low/close, muted volume bars -> relative volume,
the blue VWAP line -> traced VWAP value per bar. --agg N merges N bars into one (e.g. 1-min -> 5-min).
The output is approximate (pixel precision, roughly +/- 1 cent per 2 px); label it on screen as
"Traced from TradingView chart". Real CSV data always beats this.
"""
import json, re, subprocess, sys, tempfile
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
agg = int(sys.argv[sys.argv.index('--agg') + 1]) if '--agg' in sys.argv else 1
im = Image.open(src).convert('RGB')
W, H = im.size
px = im.load()

# ---- 1. price axis: OCR the right strip, fit y -> price linearly ----
axis_x = int(W * 0.94)
strip = im.crop((axis_x, 0, W, H)).convert('L').point(lambda v: 255 - v)  # dark text on white
strip = strip.resize((strip.width * 2, strip.height * 2))
with tempfile.NamedTemporaryFile(suffix='.png') as f:
    strip.save(f.name)
    tsv = subprocess.run(['tesseract', f.name, '-', '--psm', '11', 'tsv'], capture_output=True, text=True).stdout
pts = []
for row in tsv.splitlines()[1:]:
    c = row.split('\t')
    if len(c) < 12 or not re.fullmatch(r'\d{1,5}\.\d{2}', c[11].strip()):
        continue
    y = (int(c[7]) + int(c[9]) / 2) / 2
    pts.append((y, float(c[11])))
# keep labels on the dominant grid spacing (drops the last-price / VWAP tags)
pts.sort()
best = None
for i in range(len(pts)):
    for j in range(i + 1, len(pts)):
        (y1, p1), (y2, p2) = pts[i], pts[j]
        if p1 == p2:
            continue
        a = (p2 - p1) / (y2 - y1)
        fits = [(y, p) for y, p in pts if abs(p1 + a * (y - y1) - p) < 0.02]
        if best is None or len(fits) > len(best):
            best = fits
if not best or len(best) < 3:
    sys.exit('could not read the price axis (need 3+ labels)')
n = len(best)
my = sum(y for y, _ in best) / n
mp = sum(p for _, p in best) / n
a = sum((y - my) * (p - mp) for y, p in best) / sum((y - my) ** 2 for y, _ in best)
price = lambda y: mp + a * (y - my)

# ---- 2. pixel classes ----
def cls(r, g, b):
    if r >= 170 and g < 90 and b < 110: return 'R'          # bright red candle
    if g >= 105 and r < 60 and b >= 70: return 'G'          # bright green candle
    if b >= 90 and b > r + 40 and b > g + 20: return 'B'    # VWAP blue
    if 95 <= r <= 150 and g < 60 and b < 60: return 'r'     # muted red volume
    if r < 40 and 60 <= g < 100 and 45 <= b < 90: return 'g'  # muted green volume
    return None

top, bot = int(H * 0.08), int(H * 0.965)
right = axis_x - 10
grid = [[cls(*px[x, y]) for x in range(right)] for y in range(top, bot)]
# drop horizontal price lines (a class covering > 40% of a row)
for row in grid:
    for k in 'RGB':
        if sum(1 for v in row if v == k) > 0.4 * right and k != 'B':
            for i, v in enumerate(row):
                if v == k: row[i] = None

# ---- 3. candles: runs of columns holding candle pixels ----
cols = []
for x in range(right):
    ys = [y for y in range(len(grid)) if grid[y][x] in ('R', 'G')]
    cols.append(ys)
groups, cur = [], []
for x, ys in enumerate(cols):
    if ys: cur.append(x)
    elif cur: groups.append(cur); cur = []
if cur: groups.append(cur)
groups = [g for g in groups if len(g) >= 3]

bars = []
for g in groups:
    x0, x1 = g[0], g[-1]
    wid = x1 - x0 + 1
    allys = sorted(set(y for x in g for y in cols[x]))
    nR = sum(1 for x in g for y in cols[x] if grid[y][x] == 'R')
    nG = sum(1 for x in g for y in cols[x] if grid[y][x] == 'G')
    up = nG >= nR
    # body rows: candle pixels across most of the group width
    body = [y for y in allys if sum(1 for x in g if grid[y][x] in ('R', 'G')) >= 0.6 * wid]
    if not body: body = [allys[len(allys) // 2]]
    hi, lo = price(allys[0] + top), price(allys[-1] + top)
    bt, bb = price(body[0] + top), price(body[-1] + top)
    o, c = (bb, bt) if up else (bt, bb)
    xc = (x0 + x1) / 2
    # VWAP: blue pixels in this column band (+/- 2 px)
    bl = [y for x in range(max(0, x0 - 2), min(right, x1 + 3)) for y in range(len(grid)) if grid[y][x] == 'B']
    vw = price(sum(bl) / len(bl) + top) if bl else None
    # volume: topmost muted pixel in the centre column, measured up from the bottom edge
    # walk up from the bottom edge while the pixel is a muted volume colour (stops at the bar top)
    vol = 0
    for x in range(x0, x1 + 1):
        # gaps up to 6% of the height are skipped (the TradingView logo sits over the first bars)
        y, topy, gap = len(grid) - 1, len(grid) - 1, 0
        while y > 0 and gap < 0.06 * H:
            if grid[y][x] in ('r', 'g'): topy, gap = y, 0
            else: gap += 1
            y -= 1
        vol = max(vol, len(grid) - 1 - topy)
    bars.append({'o': round(o, 2), 'h': round(hi, 2), 'l': round(lo, 2), 'c': round(c, 2), 'v': vol, 'vwap': None if vw is None else round(vw, 2), 'x': round(xc / W, 4)})

# fill VWAP gaps where a candle body hid the line
for i, b in enumerate(bars):
    if b['vwap'] is None:
        near = [bars[j]['vwap'] for j in (i - 1, i + 1) if 0 <= j < len(bars) and bars[j]['vwap'] is not None]
        b['vwap'] = round(sum(near) / len(near), 2) if near else None

if agg > 1:
    merged = []
    for i in range(0, len(bars), agg):
        ch = bars[i:i + agg]
        vws = [b['vwap'] for b in ch if b['vwap'] is not None]
        merged.append({'o': ch[0]['o'], 'h': max(b['h'] for b in ch), 'l': min(b['l'] for b in ch), 'c': ch[-1]['c'],
                       'v': sum(b['v'] for b in ch), 'vwap': vws[-1] if vws else None, 'x': ch[-1]['x']})
    bars = merged

json.dump({'source': src, 'axis_labels': len(best), 'per_px': round(-a, 5), 'bars': bars}, open(out, 'w'), indent=1)
print(f'{len(bars)} bars, axis from {len(best)} labels ({-a:.4f} $/px), first {bars[0]}, last {bars[-1]}')
