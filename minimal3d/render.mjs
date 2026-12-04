import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
import path from 'path';
const here = path.dirname(new URL(import.meta.url).pathname);
const out = path.join(here, 'frames');
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.join(here, 'src/Root.tsx')});
const chrome = '/usr/bin/google-chrome';
const lesson = [['L01_hook', 3.6], ['L02_welcome', 10.6], ['L03_defs', 17.6], ['L04_ticket', 28.9], ['L05_catch', 36.6], ['L06_curve', 47.6], ['L07_maxloss', 52.6], ['L08_science', 63.6], ['L09_recap', 71.9], ['L10_next', 76.4], ['L11_start', 80.6], ['L12_cta', 84.6]];
const comp = await selectComposition({serveUrl, id: 'Lesson3', browserExecutable: chrome});
for (const [name, t] of (process.env.ONLY ? [] : lesson)) {
  await renderStill({composition: comp, serveUrl, frame: Math.round(t * 30), output: path.join(out, name + '.png'), browserExecutable: chrome});
  console.log(name);
}
const news = [
  ['N01_hook', 'Hook', 95, 'most people are forgetting', 3],
  ['N02_seesaw', 'Seesaw', 120, 'stocks bounced right back.', 2],
  ['N03_chips', 'Chips', 50, 'chip stocks led it.', 1],
  ['N04_watching', 'Watching', 60, "what I'm watching next:", 3],
  ['N05_pce', 'Pce', 150, 'groceries, rent, gas, haircuts.', 2],
  ['N06_goal', 'Goal', 150, 'traders expect a hike.', 3],
  ['N07_savings', 'Savings', 120, 'savings pays a bit more.', 2],
  ['N08_cards', 'Cards', 130, 'credit cards can cost more.', 3],
];
for (const [name, scene, frame, cap, hi] of news.filter(n => !process.env.ONLY || n[0] === process.env.ONLY)) {
  const inputProps = {scene, cap, hi};
  const c = await selectComposition({serveUrl, id: 'News', inputProps, browserExecutable: chrome});
  await renderStill({composition: c, serveUrl, frame, inputProps, output: path.join(out, name + '.png'), browserExecutable: chrome});
  console.log(name);
}
