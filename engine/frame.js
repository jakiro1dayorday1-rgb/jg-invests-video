// jg.invests frame renderer (browser side). window.draw(t) paints one 1080x1920 frame of window.SPEC.
// Scene types: hook, bars, payoff, takeaway, endcard. See docs/SPEC.md.
const W = 1080, H = 1920;
const c = document.getElementById('c');
const ctx = c.getContext('2d');
const S = window.SPEC;
const FONT = '"Inter Tight"';
const F = (w, px) => `${w} ${px}px ${FONT}`;
const COL = { bright: '#ffffff', dim: '#6e6e6e', label: '#8c8c8c', faint: '#5a5a5a', grid: '#2e2e2e' };
// gain/loss colors: default white/grey; spec.theme = { gain: '#3ddc84', loss: '#ff5a5f' } for green/red
const GAIN = (S.theme && S.theme.gain) || '#ffffff', LOSS = (S.theme && S.theme.loss) || '#7a7a7a';
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const prog = (t, a, b) => ease(clamp((t - a) / (b - a)));
const win = (t, a, b, fi = 0.4, fo = 0.5) => Math.min(prog(t, a, a + fi), 1 - prog(t, b - fo, b));
const money = (v, plus = true) => (v < 0 ? '−$' : plus ? '+$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US');
const usd = v => '$' + (Number.isInteger(v) ? v.toLocaleString('en-US') : v.toFixed(2));

// ---------- primitives ----------
const grain = [];
for (let g = 0; g < 4; g++) {
  const gc = document.createElement('canvas'); gc.width = W / 2; gc.height = H / 2;
  const gx = gc.getContext('2d'); const id = gx.createImageData(gc.width, gc.height);
  for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  gx.putImageData(id, 0, 0); grain.push(gc);
}

function text(str, x, y, { font, color = '#fff', align = 'center', spacing = 0, alpha = 1, glow = 0, tab = false }) {
  if (alpha <= 0 || str == null) return;
  str = String(str);
  ctx.save();
  ctx.globalAlpha *= alpha; ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  if (glow) { ctx.shadowColor = /^#[0-9a-f]{6}$/i.test(color) ? rgba(color, 0.55) : 'rgba(255,255,255,0.55)'; ctx.shadowBlur = glow; }
  if (tab) { // fixed-width digits so counting numbers don't wobble
    ctx.letterSpacing = '0px';
    const cw = ctx.measureText('0').width, ch = [...str];
    const ws = ch.map(k => (/\d/.test(k) ? cw : ctx.measureText(k).width));
    const tot = ws.reduce((a, b) => a + b, 0) + spacing * (ws.length - 1);
    let cx = align === 'center' ? x - tot / 2 : align === 'right' ? x - tot : x; ctx.textAlign = 'left';
    ch.forEach((k, i) => { const off = /\d/.test(k) ? (cw - ctx.measureText(k).width) / 2 : 0; ctx.fillText(k, cx + off, y); cx += ws[i] + spacing; });
  } else {
    ctx.letterSpacing = spacing + 'px';
    ctx.fillText(str, align === 'center' ? x + spacing / 2 : x, y);
  }
  ctx.restore();
}
const label = (str, x, y, o = {}) => text(str, x, y, { font: F(500, o.size || 26), color: o.color || COL.label, spacing: o.spacing ?? 7, align: o.align || 'center', alpha: o.alpha ?? 1 });
function dashed(x1, y1, x2, y2, color, alpha = 1, dash = [6, 10], w = 2) {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.lineWidth = w; ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
}
function star(cx, cy, w, alpha) {
  const st = document.getElementById('star'); if (alpha <= 0) return;
  const h = w * st.height / st.width; ctx.save(); ctx.globalAlpha *= alpha; ctx.drawImage(st, cx - w / 2, cy - h / 2, w, h); ctx.restore();
}

function background(t) {
  ctx.fillStyle = '#060606'; ctx.fillRect(0, 0, W, H);
  const a = 0.15 + 0.02 * Math.sin(t * 0.9);
  let g = ctx.createRadialGradient(540, -260, 50, 540, -260, 1500);
  g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.55, `rgba(255,255,255,${a * 0.25})`); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  g = ctx.createRadialGradient(540, 960, 500, 540, 960, 1350);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.65)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function grainPass(f) {
  ctx.save(); ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = 'overlay';
  ctx.imageSmoothingEnabled = false; ctx.drawImage(grain[f % 4], 0, 0, W, H); ctx.restore();
}
function captions(t) {
  for (const [a, b, s] of S.captions || []) {
    if (t < a || t >= b) continue;
    const al = prog(t, a, a + 0.15);
    ctx.font = F(600, 54);
    const lines = []; let cur = '';
    for (const w of s.split(' ')) { const tr = cur ? cur + ' ' + w : w; if (ctx.measureText(tr).width > 940 && cur) { lines.push(cur); cur = w; } else cur = tr; }
    lines.push(cur);
    if (lines.length === 2) { // balance two-line captions so no single word dangles
      const ws = s.split(' '); let best = null;
      for (let k = 1; k < ws.length; k++) { const a = ws.slice(0, k).join(' '), b2 = ws.slice(k).join(' '), m = Math.max(ctx.measureText(a).width, ctx.measureText(b2).width); if (m <= 940 && (!best || m < best[0])) best = [m, a, b2]; }
      if (best) { lines[0] = best[1]; lines[1] = best[2]; }
    }
    lines.forEach((l, i) => text(l, 540, 300 + i * 68 + (1 - al) * 10, { font: F(600, 54), alpha: al }));
  }
}

// ---------- scene: hook (big number, optional "controls" connector, second number) ----------
function hook(sc, t) {
  const vis = 1 - prog(t, sc.end - 0.5, sc.end);
  if (t < sc.start || vis <= 0) return;
  const s0 = sc.start, b = sc.beat ?? s0 + 2.0;
  ctx.save(); ctx.globalAlpha = vis;
  const tp = sc.top, p1 = prog(t, s0 + 0.2, s0 + 1.0);
  const v1 = tp.count === false ? tp.value : Math.round(tp.value * prog(t, s0 + 0.2, s0 + 1.1));
  const y1 = sc.bottom ? 820 : 960;
  ctx.save(); ctx.translate(540, y1); const k = 0.92 + 0.08 * p1; ctx.scale(k, k);
  text((tp.prefix ?? '$') + v1.toLocaleString('en-US') + (tp.suffix ?? ''), 0, 0, { font: F(700, tp.size || 250), spacing: -10, alpha: p1, glow: 40, tab: true, color: COL[tp.tone || 'bright'] });
  ctx.restore();
  label(tp.label, 540, y1 + 65, { alpha: prog(t, s0 + 0.7, s0 + 1.2) });
  if (sc.bottom) {
    const pc = prog(t, b - 0.1, b + 0.4);
    if (sc.connector) {
      dashed(540, 935, 540, 935 + 120 * pc, '#5a5a5a', pc, [10, 10], 3);
      label(sc.connector, 570, 1010, { align: 'left', color: '#5f5f5f', spacing: 4, alpha: pc });
    }
    const bt = sc.bottom, p2 = prog(t, b + 0.2, b + 0.9);
    const v2 = bt.count === false ? bt.value : Math.round(bt.value * prog(t, b + 0.2, b + 1.2));
    ctx.save(); ctx.translate(540, 1250 + (1 - p2) * 30);
    text((bt.prefix ?? '$') + v2.toLocaleString('en-US') + (bt.suffix ?? ''), 0, 0, { font: F(700, bt.size || 180), spacing: -8, color: COL[bt.tone || 'dim'], alpha: p2, tab: true, glow: bt.tone === 'bright' ? 40 : 0 });
    ctx.restore();
    label(bt.label, 540, 1315, { color: '#5f5f5f', alpha: prog(t, b + 0.8, b + 1.3) });
  }
  ctx.restore();
}

// ---------- scene: bars (2-4 bars grow in sequence; bright = winner, dim = the rest) ----------
function bars(sc, t) {
  const vis = win(t, sc.start, sc.end, 0.3, 0.5);
  if (vis <= 0) return;
  ctx.save(); ctx.globalAlpha = vis;
  const items = sc.items, n = items.length, max = Math.max(...items.map(i => i.value));
  const bw = n <= 2 ? 240 : n === 3 ? 190 : 150, gap = n <= 2 ? 140 : 70;
  const total = n * bw + (n - 1) * gap, x0 = 540 - total / 2 + 10, base = 1300, maxH = 560;
  dashed(x0 - 40, base, x0 + total + 40, base, '#3a3a3a', prog(t, sc.start, sc.start + 0.5), [1, 0]);
  items.forEach((it, i) => {
    const a = sc.start + 0.4 + i * (sc.stagger ?? 1.2), p = prog(t, a, a + (sc.grow ?? 1.4));
    const h = Math.max(14, (it.value / max) * maxH) * p, x = x0 + i * (bw + gap), bright = it.tone === 'bright';
    if (p > 0) {
      ctx.save();
      const g = ctx.createLinearGradient(0, base - h, 0, base);
      if (bright) { g.addColorStop(0, GAIN); g.addColorStop(1, rgba(GAIN, 0.72)); ctx.shadowColor = rgba(GAIN, 0.45); ctx.shadowBlur = 40; }
      else { g.addColorStop(0, '#4a4a4a'); g.addColorStop(1, '#2a2a2a'); }
      ctx.fillStyle = g; ctx.fillRect(x, base - h, bw, h); ctx.restore();
      const shown = it.count != null ? (it.prefix ?? '') + Math.round(it.count * p).toLocaleString('en-US') + (it.suffix ?? '') : it.display;
      text(shown, x + bw / 2, base - h - 28, { font: F(700, it.size || 84), spacing: -3, color: bright ? GAIN : '#9a9a9a', alpha: prog(t, a + 0.1, a + 0.5), glow: bright ? 30 : 0, tab: true });
    }
    label(it.label, x + bw / 2, base + 55, { alpha: prog(t, sc.start + 0.3, sc.start + 0.8), size: 24, spacing: 6 });
  });
  if (sc.note) label(sc.note, 540, base + 130, { color: '#555', size: 22, alpha: prog(t, sc.note_at ?? sc.start + 2, (sc.note_at ?? sc.start + 2) + 0.5) });
  ctx.restore();
}

// ---------- scene: payoff (options P/L at expiration, drawn from legs) ----------
function niceStep(span) { const r = span / 5, p = Math.pow(10, Math.floor(Math.log10(r))); return [1, 2, 2.5, 5, 10].map(m => m * p).find(s => s >= r); }
function payoff(sc, t) {
  const vis = win(t, sc.start, sc.end, 0.5, 0.6);
  if (vis <= 0) return;
  const P = sc._p || (sc._p = window.Payoff.make(sc.legs, sc.multiplier || 100));
  const [PMIN, PMAX] = sc.range, X0 = 110, X1 = 900, TOP = 780, BOT = 1340;
  const knots = [PMIN, ...P.strikes.filter(k => k > PMIN && k < PMAX), PMAX];
  const vals = knots.map(P.pnl), vmin = Math.min(0, ...vals), vmax = Math.max(0, ...vals), pad = (vmax - vmin) * 0.12;
  const px = p => X0 + (p - PMIN) / (PMAX - PMIN) * (X1 - X0);
  const py = v => BOT - (v - (vmin - pad)) / (vmax - vmin + 2 * pad) * (BOT - TOP);
  const Y0 = py(0), s0 = sc.start;
  const tm = Object.assign({ axes: s0 + 0.1, draw: s0 + 1.3, drawEnd: s0 + 3.9 }, sc.times || {});
  ctx.save(); ctx.globalAlpha = vis;

  const dotKeys = sc.dot || [], dotOn = dotKeys.length ? dotKeys[0][0] - 0.2 : Infinity;
  label(sc.header, 505, 712, { size: 23, spacing: 6, color: '#7d7d7d', alpha: prog(t, s0 + 0.2, s0 + 0.7) * (1 - prog(t, dotOn - 0.4, dotOn)) });

  // axes + ticks
  const pa = prog(t, tm.axes, tm.axes + 0.8);
  dashed(X0, Y0, X0 + (X1 - X0) * pa, Y0, '#4a4a4a');
  dashed(X0, 1372, X0 + (X1 - X0) * pa, 1372, COL.grid, 1, [1, 0]);
  const step = niceStep(PMAX - PMIN);
  for (let p = Math.ceil(PMIN / step) * step, i = 0; p <= PMAX + 1e-9; p += step, i++) {
    const a = prog(t, tm.axes + 0.2 + i * 0.03, tm.axes + 0.8 + i * 0.03);
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#3c3c3c'; ctx.fillRect(px(p) - 1, 1366, 2, 12); ctx.restore();
    text(usd(+p.toFixed(2)), px(p), 1418, { font: F(500, 24), color: '#6a6a6a', alpha: a });
  }
  label(sc.xlabel || 'STOCK PRICE AT EXPIRATION', 505, 1478, { size: 22, color: '#555', alpha: prog(t, tm.axes + 0.6, tm.axes + 1.1) });
  text('$0', X0 - 14, Y0 + 9, { font: F(500, 22), color: '#555', align: 'right', alpha: pa });
  P.strikes.filter(k => k > PMIN && k < PMAX).forEach(k => { const ps = prog(t, tm.draw, tm.draw + 0.6); dashed(px(k), 1372, px(k), 1372 - (1372 - TOP + 20) * ps, '#333', ps, [4, 8]); });

  // payoff line drawn left → right; grey below $0, glowing white above
  const pd = prog(t, tm.draw, tm.drawEnd), pEnd = PMIN + (PMAX - PMIN) * pd;
  if (pd > 0) {
    const pts = knots.filter(k => k < pEnd).concat([pEnd]).map(p => [px(p), py(P.pnl(p))]);
    const line = () => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); };
    const area = () => { line(); ctx.lineTo(pts.at(-1)[0], Y0); ctx.lineTo(pts[0][0], Y0); ctx.closePath(); };
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, Y0); ctx.clip();
    const g = ctx.createLinearGradient(0, TOP, 0, Y0); g.addColorStop(0, rgba(GAIN, 0.16)); g.addColorStop(1, rgba(GAIN, 0));
    area(); ctx.fillStyle = g; ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(0, Y0, W, H); ctx.clip(); area(); ctx.fillStyle = LOSS === '#7a7a7a' ? 'rgba(255,255,255,0.035)' : rgba(LOSS, 0.07); ctx.fill(); ctx.restore();
    const stroke = (clipTop, col, glow) => {
      ctx.save(); ctx.beginPath(); clipTop ? ctx.rect(0, 0, W, Y0) : ctx.rect(0, Y0, W, H); ctx.clip();
      line(); ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      if (glow) { ctx.shadowColor = rgba(GAIN, 0.8); ctx.shadowBlur = 24; } ctx.stroke(); ctx.restore();
    };
    stroke(false, LOSS, false); stroke(true, GAIN, true);
  }

  // auto labels: max loss / max gain (when finite), breakevens
  const la = prog(t, tm.drawEnd - 0.3, tm.drawEnd + 0.2);
  if (isFinite(P.maxLoss) && P.maxLoss < 0) {
    const i = vals.indexOf(Math.min(...vals)), x = px(knots[i]), left = x < 540;
    label('MAX LOSS ' + money(P.maxLoss), left ? Math.max(x, X0) + 4 : Math.min(x, X1) - 4, py(P.maxLoss) - 22, { align: left ? 'left' : 'right', color: '#9a9a9a', spacing: 5, alpha: la });
  }
  if (isFinite(P.maxGain) && P.maxGain > 0) {
    const i = vals.indexOf(Math.max(...vals)), x = px(knots[i]), left = x < 540;
    label('MAX GAIN ' + money(P.maxGain), left ? Math.max(x, X0) + 4 : Math.min(x, X1) - 4, py(P.maxGain) - 22, { align: left ? 'left' : 'right', color: '#cfcfcf', spacing: 5, alpha: la });
  }
  const priceAt = tt => {
    if (!dotKeys.length) return null;
    if (tt <= dotKeys[0][0]) return dotKeys[0][1];
    for (let i = 0; i < dotKeys.length - 1; i++) { const [ta, pa_] = dotKeys[i], [tb, pb] = dotKeys[i + 1]; if (tt <= tb) return pa_ + (pb - pa_) * prog(tt, ta, tb); }
    return dotKeys.at(-1)[1];
  };
  const bes = P.breakevens.filter(b => b > PMIN && b < PMAX);
  bes.forEach((be, bi) => {
    let at = tm.drawEnd; // reveal when the dot first reaches it, if there is a dot
    if (dotKeys.length) for (let tt = dotKeys[0][0]; tt <= dotKeys.at(-1)[0]; tt += 1 / 30) { const p = priceAt(tt), q = priceAt(tt + 1 / 30); if ((p - be) * (q - be) <= 0) { at = tt; break; } }
    // put the label on the side of the breakeven that stays clear of the curve
    // one breakeven: label on the inner side; several: label each on its outer side, short form
    const multi = bes.length > 1, right = multi ? bi > 0 : px(be) < 600, side = P.pnl(right ? be + 0.01 : be - 0.01);
    const a = prog(t, at - 0.1, at + 0.3);
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px(be), Y0, 10, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    label((multi ? 'BE ' : 'BREAKEVEN ') + usd(be), right ? px(be) + 24 : px(be) - 24, side > 0 ? Y0 + 52 : Y0 - 26, { align: right ? 'left' : 'right', color: '#cfcfcf', spacing: 5, alpha: a });
  });

  // moving price dot + big P/L readout
  const pdot = prog(t, dotOn, dotOn + 0.4);
  if (pdot > 0) {
    const p = priceAt(t), v = P.pnl(p), x = px(p), y = py(v), pos = v >= 0;
    dashed(x, y, x, 1372, 'rgba(255,255,255,0.25)', pdot, [4, 8]);
    ctx.save(); ctx.globalAlpha *= pdot; ctx.fillStyle = pos ? GAIN : LOSS; ctx.shadowColor = rgba(pos ? GAIN : LOSS, 0.9); ctx.shadowBlur = pos ? 30 : 8;
    ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    text('$' + p.toFixed(2), x, pos ? y - 34 : y + 52, { font: F(500, 26), color: pos ? GAIN : LOSS, alpha: pdot });
    const bigA = pdot * (1 - prog(t, sc.end - 0.6, sc.end - 0.1));
    text(Math.abs(v) < 0.5 ? '$0' : money(v), 540, 610, { font: F(700, 190), spacing: -8, color: pos ? GAIN : LOSS, glow: pos ? 45 : 0, alpha: bigA, tab: true });
    const fl = sc.finalLabel;
    label(fl && t >= fl.at ? fl.text : 'PROFIT / LOSS AT EXPIRATION', 540, 660, { size: 23, spacing: 6, alpha: bigA });
  }
  ctx.restore();
}

// ---------- scene: takeaway (stacked lines; dim then bright) ----------
function takeaway(sc, t) {
  if (t < sc.start) return;
  const vis = sc.end ? 1 - prog(t, sc.end - 0.4, sc.end) : 1;
  sc.lines.forEach((ln, i) => {
    const a = prog(t, ln.at, ln.at + 0.5) * vis, bright = ln.tone !== 'dim';
    ctx.save(); ctx.translate(540, (sc.y ?? 850) + i * 160 + (1 - a) * 20); const k = bright ? 0.94 + 0.06 * a : 1; ctx.scale(k, k);
    text(ln.text, 0, 0, { font: F(600, ln.size || 112), spacing: -4, color: bright ? '#fff' : COL.dim, alpha: a, glow: bright ? 50 : 0 });
    ctx.restore();
  });
}

// ---------- scene: endcard ----------
function endcard(sc, t) {
  const a = prog(t, sc.start, sc.start + 0.6);
  if (a <= 0) return;
  const y = sc.y ?? 1150;
  star(540, y + (1 - a) * 12, 104, a);
  text(S.handle || 'jg.invests', 540, y + 110, { font: F(600, 46), alpha: a, spacing: 1 });
  label(sc.disclaimer || 'NOT FINANCIAL ADVICE · FOR EDUCATION ONLY', 540, y + 160, { size: 20, color: '#5a5a5a', spacing: 5, alpha: a });
}

const SCENES = { hook, bars, payoff, takeaway, endcard };
window.draw = function (t) {
  const f = Math.round(t * 30);
  background(t);
  for (const sc of S.scenes) SCENES[sc.type](sc, t);
  const end = S.scenes.find(s => s.type === 'endcard');
  if (S.watermark !== false) { const st = document.getElementById('star'); const w = 84; ctx.save(); ctx.globalAlpha = 0.9 * (end ? 1 - prog(t, end.start - 0.2, end.start + 0.3) : 1); ctx.drawImage(st, 70, 120, w, w * st.height / st.width); ctx.restore(); }
  captions(t);
  grainPass(f);
};
