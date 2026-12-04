import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import path from 'path';
const here = path.dirname(new URL(import.meta.url).pathname);
const serveUrl = await bundle({entryPoint: path.join(here, 'src/Root.tsx')});
const chrome = '/usr/bin/google-chrome';
const opts = {browserExecutable: chrome, chromiumOptions: {gl: 'swangle'}};
const composition = await selectComposition({serveUrl, id: 'Minimal', ...opts});
const s = Date.now();
await renderMedia({composition, serveUrl, codec: 'h264', crf: 16, outputLocation: path.join(here, 'jg_minimal_test.mp4'), concurrency: 2, timeoutInMilliseconds: 120000, ...opts,
  onProgress: ({progress}) => { if (Math.round(progress * 100) % 10 === 0) process.stdout.write(Math.round(progress * 100) + '% '); }});
console.log('\ndone', Math.round((Date.now() - s) / 1000) + 's');
