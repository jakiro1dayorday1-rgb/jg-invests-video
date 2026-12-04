import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const here = path.dirname(new URL(import.meta.url).pathname);
const serveUrl = await bundle({entryPoint: path.join(here, 'src/Root.tsx')});
const chrome = '/usr/bin/google-chrome';
const comp = await selectComposition({serveUrl, id: 'Minimal', browserExecutable: chrome, chromiumOptions: {gl: 'swangle'}});
for (const t of process.argv.slice(2)) {
  const s = Date.now();
  await renderStill({composition: comp, serveUrl, frame: Math.round(+t * 30), output: path.join(here, `m_${t}.png`), browserExecutable: chrome, chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 120000});
  console.log(t, (Date.now() - s) + 'ms');
}
