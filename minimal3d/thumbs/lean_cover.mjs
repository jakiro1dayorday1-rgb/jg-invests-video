// Lean cover builder (Josh, 12/10/2026). The production way to make every video's cover.
// Rules: Brand Guide "Thumbnails (covers)". 1-3 headline words, one boxed word, small star,
// at most one tiny grey line. One base on every cover: light paper (Josh, 12/10/2026; "fade" still available).
//
// Usage:  node thumbs/lean_cover.mjs cover.json [out.png]
// cover.json fields (all optional except style):
//   style:  "A" | "B" | "D" | "S4" | "F"
//   tag:    tiny grey caps line (A: "LESSON 4/30"; D trade recaps: "TRADE RECAP · COVERED CALL"; B: "PREMIUM")
//   words:  headline before the box, e.g. "Covered"   (A, B, D)
//   box:    the boxed word, e.g. "calls."             (A, B, D, F)
//   question: S4 question text; "\n" splits the 2 lines, e.g. "Calls or\nputs?"
//   number: B big number, e.g. "$112"
//   source: B tiny grey line under the headline: real figures "NBIS · DEC", hypotheticals "MADE-UP EXAMPLE"
//   stamp:  D stamp word ("BUY", "SELL", "HOLD", "ASSIGNED"…); stampColor: "green" | "red" | "grey"
//   hero:   path to a 3D plate PNG (gallery.mjs --clean) for A / D / F-without-photo; centered in the middle band
//   base:   "light" (DEFAULT, Josh 12/10/2026: light paper all the way down, black star) | "fade" (the older grey paper fading to black)
//   photo:  F only: path to a photo Josh supplies (licensed, grayscale cut-out on transparent bg). If absent, the cover gets a
//           big "ADD PHOTO HERE" slot with the safest sources, as a reminder for Josh (never post that version).
//   who:    F only: who/what the photo should show, printed in the reminder slot, e.g. "Fed Chair at the podium"
// Fallback (Josh, 12/10/2026): A and D without a hero plate center their text block instead of leaving the middle empty.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require('playwright'); // repo dep or the preinstalled global
const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = process.argv[3] || 'thumbnail.png';
const b64 = (p) => fs.readFileSync(p).toString('base64');
const STAR = 'data:image/png;base64,' + b64(path.join(here, '..', '..', 'assets', 'star_white.png'));
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const img = (p) => (p && fs.existsSync(p) ? 'data:image/png;base64,' + b64(p) : null);
const STAMP = { green: '#1f9d55', red: '#d33b3b', grey: '#3a3a39' };
const DIST = `<filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="8" xChannelSelector="R" yChannelSelector="G" result="r"/><feTurbulence type="fractalNoise" baseFrequency="0.8" seed="9" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 14 0 0 0 -4.4" result="m"/><feComposite in="r" in2="m" operator="in"/></filter>`;

const headline = (top, size) =>
  `<div class="z" style="top:${top}px"><span class="h" style="font-size:${size}px">${spec.words ? esc(spec.words) + ' ' : ''}<span class="box">${esc(spec.box)}</span></span></div>`;
const tag = (top) => (spec.tag ? `<div class="z" style="top:${top}px"><span class="tag">${esc(spec.tag)}</span></div>` : '');
const heroImg = (src, top, h) => (src ? `<img src="${src}" style="position:absolute;left:50%;transform:translateX(-50%);top:${top}px;height:${h}px;max-width:960px;object-fit:contain;z-index:1">` : '');

let body = '';
switch (spec.style) {
  case 'A': {
    const hero = img(spec.hero);
    const size = spec.words && (spec.words + spec.box).length > 12 ? 118 : 140;
    body = hero ? tag(330) + headline(410, size) + heroImg(hero, 700, 760) : tag(720) + headline(800, size);
    break;
  }
  case 'B':
    body = tag(430) +
      `<div class="z" style="top:520px"><span style="font-size:400px;font-weight:300;letter-spacing:-16px;line-height:1">${esc(spec.number)}</span></div>` +
      `<div class="z" style="top:960px"><span class="h" style="font-size:64px;letter-spacing:-1px">${spec.words ? esc(spec.words) + ' ' : ''}<span class="box">${esc(spec.box)}</span></span></div>` +
      (spec.source ? `<div class="z" style="top:1080px"><span class="tag" style="font-size:28px;color:#2e2e2d">${esc(spec.source)}</span></div>` : '');
    break;
  case 'D': {
    const c = STAMP[spec.stampColor || 'green'];
    const hero = img(spec.hero);
    const y = hero ? 0 : 140; // no plate: shift the headline + stamp group down to sit centered
    body = headline(430 + y, 130) + heroImg(hero, 620, 700) +
      `<svg style="position:absolute;left:0;top:${760 + y}px;z-index:3" width="1080" height="500">${DIST}<g filter="url(#ink)"><rect x="230" y="110" width="620" height="250" rx="16" fill="none" stroke="${c}" stroke-width="22"/><text x="540" y="290" text-anchor="middle" fill="${c}" font-family="Inter Tight" font-weight="800" font-size="${(spec.stamp || '').length > 5 ? 120 : 170}" letter-spacing="10">${esc(spec.stamp)}</text></g></svg>` +
      (spec.tag ? `<div class="z" style="top:1380px"><span class="tag" style="color:#9a9a97">${esc(spec.tag)}</span></div>` : '');
    break;
  }
  case 'S4': {
    const lines = String(spec.question || '').split('\n').map((l) => `<span class="h" style="font-size:150px;font-weight:700;letter-spacing:-5px;line-height:1.05">${esc(l)}</span>`).join('');
    body = `<div class="z" style="top:560px;flex-direction:column">${lines}</div>` +
      `<svg style="position:absolute;left:0;top:${560 + 160 * String(spec.question || '').split('\n').length}px;z-index:3" width="1080" height="80">${DIST}<path filter="url(#ink)" d="M370 40 C470 28 620 30 720 42" stroke="#111" stroke-width="30" fill="none" stroke-linecap="round"/></svg>`;
    break;
  }
  case 'F': {
    const photo = img(spec.photo);
    body = `<div class="z" style="top:400px"><span class="h" style="font-size:170px"><span class="box">${esc(spec.box)}</span></span></div>` +
      (photo ? heroImg(photo, 640, 1000) :
        `<div style="position:absolute;left:130px;right:130px;top:660px;height:820px;z-index:3;box-sizing:border-box;border:8px dashed #111;background:rgba(242,242,240,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;text-align:center;padding:40px">
<span style="font-size:96px;font-weight:800;letter-spacing:-3px;line-height:1">ADD PHOTO<br>HERE</span>
<span style="font-size:34px;font-weight:600;line-height:1.3">${esc(spec.who || 'the person in this story')}<br>licensed · grayscale cut-out</span>
<span style="font-size:26px;font-weight:700;letter-spacing:5px;color:#3a3a39">SAFEST SOURCES</span>
<span style="font-size:30px;font-weight:500;line-height:1.45">federalreserve.gov<br>whitehouse.gov<br>the company&#39;s own press kit</span>
<span style="font-size:24px;font-weight:600;letter-spacing:3px;color:#d33b3b">NOT FOR POSTING · REMINDER COPY</span></div>`);
    if (!photo) console.log('REMINDER: news cover has no photo. Tell Josh to add one (safest: federalreserve.gov, whitehouse.gov, company press kit).');
    break;
  }
  default:
    throw new Error('style must be A, B, D, S4 or F');
}

const light = spec.base !== 'fade';
const STAR_INK = light ? 'filter:invert(1);' : '';
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;500;600;700;800&display=swap" rel="stylesheet">
<style>body{margin:0}
.t{width:1080px;height:1920px;position:relative;overflow:hidden;font-family:'Inter Tight',sans-serif;color:#111;
background:radial-gradient(120% 70% at 50% 18%,#d9d9d6 0%,#a9a9a6 45%,#5e5e5c 75%,#1a1a1a 100%)}
.t.light{background:radial-gradient(130% 80% at 50% 20%,#efefec 0%,#dcdcd8 55%,#c4c4c0 100%)}
.fade{position:absolute;left:0;right:0;bottom:0;height:820px;background:linear-gradient(to bottom,rgba(10,10,10,0) 0%,rgba(10,10,10,.6) 35%,#0a0a0a 58%);z-index:2}
.z{position:absolute;left:0;right:0;z-index:3;display:flex;justify-content:center;align-items:center}
.h{font-weight:800;letter-spacing:-4px;white-space:nowrap}
.star{position:absolute;left:50%;transform:translateX(-50%);bottom:300px;width:72px;z-index:3}
.grain{position:absolute;inset:0;z-index:4;pointer-events:none;opacity:.5;mix-blend-mode:overlay}
.tag{font-size:30px;font-weight:600;letter-spacing:7px;color:#3a3a39}
.box{background:#111;color:#f2f2f2;padding:6px 30px 16px}
</style></head><body><div class="t${light ? ' light' : ''}">${body}${light ? '' : '<div class="fade"></div>'}<img class="star" style="${STAR_INK}" src="${STAR}">
<svg class="grain" width="1080" height="1920"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix type="saturate" values="0"/></filter><rect width="1080" height="1920" filter="url(#g)"/></svg>
</div></body></html>`;

const tmp = path.resolve(out.replace(/\.png$/, '') + '.cover.html');
fs.writeFileSync(tmp, html);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.goto(pathToFileURL(tmp).href);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(600);
await page.screenshot({ path: out });
await browser.close();
fs.unlinkSync(tmp);
console.log('cover written:', out);
