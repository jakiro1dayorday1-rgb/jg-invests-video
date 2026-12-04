#!/usr/bin/env node
// Usage:
//   node engine/render.js episodes/<id>.json            full render → out/<id>.mp4
//   node engine/render.js episodes/<id>.json --facts    print payoff numbers + timing checks (no render)
//   node engine/render.js episodes/<id>.json --check    one contact sheet of key moments → out/<id>_check.jpg
//   node engine/render.js episodes/<id>.json --at 3.5,9 full-size stills → out/<id>_t<sec>.png
const fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const Payoff = require('./payoff.js');

const [specPath, flag, arg] = process.argv.slice(2);
if (!specPath) { console.error('usage: node engine/render.js <spec.json> [--facts|--check|--at t1,t2]'); process.exit(2); }
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
const id = spec.id || path.basename(specPath, '.json');
const FPS = 30, DUR = spec.duration;
fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });
const out = n => path.join(ROOT, 'out', n);

// ---------- facts / lint ----------
function facts() {
  const lines = [];
  for (const sc of spec.scenes.filter(s => s.type === 'payoff')) {
    const P = Payoff.make(sc.legs, sc.multiplier || 100);
    const f = v => (v === Infinity ? 'unlimited' : v === -Infinity ? '-unlimited' : '$' + Math.round(v));
    lines.push(`payoff ${sc.start}-${sc.end}s: net ${P.netDebit >= 0 ? 'debit' : 'credit'} $${Math.abs(P.netDebit)} | max loss ${f(P.maxLoss)} | max gain ${f(P.maxGain)} | breakevens ${P.breakevens.join(', ') || 'none'}`);
    for (const [t, p] of sc.dot || []) lines.push(`  dot @${t}s: price $${p} → P/L $${Math.round(P.pnl(p))}`);
  }
  const caps = spec.captions || [];
  caps.forEach(([a, b, s], i) => {
    if (b <= a) lines.push(`WARN caption ${i} ends before it starts`);
    if (i && a < caps[i - 1][1] - 1e-6) lines.push(`WARN caption ${i} overlaps previous`);
    const wps = s.split(' ').length / (b - a);
    if (wps > 4.2) lines.push(`WARN caption ${i} is fast (${wps.toFixed(1)} words/s): "${s}"`);
  });
  if (caps.length && caps.at(-1)[1] < DUR - 0.2) lines.push(`WARN last caption ends at ${caps.at(-1)[1]}s, video is ${DUR}s`);
  for (const sc of spec.scenes) if (sc.end > DUR + 0.2) lines.push(`WARN ${sc.type} scene ends after video end`);
  return lines.join('\n') || 'ok';
}
if (flag === '--facts') { console.log(facts()); process.exit(0); }

// ---------- page ----------
const font = w => fs.readFileSync(path.join(ROOT, `node_modules/@fontsource/inter-tight/files/inter-tight-latin-${w}-normal.woff2`)).toString('base64');
const faces = [500, 600, 700].map(w => `@font-face{font-family:'Inter Tight';font-weight:${w};src:url(data:font/woff2;base64,${font(w)}) format('woff2');}`).join('');
const star = fs.readFileSync(path.join(ROOT, 'assets/star_white.png')).toString('base64');
const html = `<!doctype html><html><head><style>${faces}html,body{margin:0;background:#000}</style></head><body>
<img id="star" style="display:none" src="data:image/png;base64,${star}"><canvas id="c" width="1080" height="1920"></canvas>
<script>window.SPEC=${JSON.stringify(spec)};</script>
<script>${fs.readFileSync(path.join(__dirname, 'payoff.js'), 'utf8')}</script>
<script>${fs.readFileSync(path.join(__dirname, 'frame.js'), 'utf8')}</script></body></html>`;

(async () => {
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => { console.error('page error:', e.message); process.exit(1); });
  await page.setContent(html);
  await page.evaluate(async () => { await Promise.all([500, 600, 700].map(w => document.fonts.load(`${w} 20px "Inter Tight"`))); await document.fonts.ready; await document.getElementById('star').decode(); });
  const frame = async (t, type, q) => Buffer.from((await page.evaluate(([t, type, q]) => { draw(t); return document.getElementById('c').toDataURL(type, q); }, [t, type, q])).split(',')[1], 'base64');

  if (flag === '--at') {
    for (const t of arg.split(',')) { const f = out(`${id}_t${t}.png`); fs.writeFileSync(f, await frame(+t, 'image/png')); console.log(f); }
  } else if (flag === '--check') {
    // one sheet: the last moment of every caption (when the most is on screen) + the final frame
    const times = [...new Set([...(spec.captions || []).map(([, b]) => Math.min(b, DUR) - 0.12), DUR - 0.05].map(x => +x.toFixed(2)))];
    const cols = 6, cw = 270, ch = 480, rows = Math.ceil(times.length / cols);
    const sheet = await page.evaluate(async ([times, cols, cw, ch, rows]) => {
      const s = document.createElement('canvas'); s.width = cols * cw; s.height = rows * (ch + 30);
      const x = s.getContext('2d'); x.fillStyle = '#222'; x.fillRect(0, 0, s.width, s.height);
      for (let i = 0; i < times.length; i++) {
        draw(times[i]); const cx = (i % cols) * cw, cy = Math.floor(i / cols) * (ch + 30);
        x.drawImage(document.getElementById('c'), cx, cy, cw, ch);
        x.fillStyle = '#ff0'; x.font = '600 20px "Inter Tight"'; x.fillText(times[i] + 's', cx + 8, cy + ch + 22);
      }
      return s.toDataURL('image/jpeg', 0.85);
    }, [times, cols, cw, ch, rows]);
    const f = out(`${id}_check.jpg`); fs.writeFileSync(f, Buffer.from(sheet.split(',')[1], 'base64')); console.log(f);
  } else {
    const final = out(`${id}.mp4`), tmp = out(`${id}.tmp.mp4`);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
    const N = Math.round(DUR * FPS);
    for (let f = 0; f < N; f++) { const b = await frame(f / FPS, 'image/jpeg', 0.92); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end();
    if (await new Promise(r => ff.on('close', r))) { console.error('ffmpeg failed'); process.exit(1); }
    const audio = spec.audio && path.resolve(path.dirname(specPath), spec.audio);
    if (audio && fs.existsSync(audio)) { // optional voiceover/music: mux without re-encoding video
      const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', tmp, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', String(DUR), final.replace('.mp4', '.av.mp4')], { stdio: 'inherit' });
      if (r.status) process.exit(1);
      fs.renameSync(final.replace('.mp4', '.av.mp4'), final); fs.unlinkSync(tmp);
    } else fs.renameSync(tmp, final);
    console.log(final);
  }
  await browser.close();
})();
