import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
import path from 'path';
const here = path.dirname(new URL(import.meta.url).pathname);
fs.mkdirSync(path.join(here, 'gal'), {recursive: true});
const serveUrl = await bundle({entryPoint: path.join(here, 'src/Root.tsx'), publicDir: path.join(here, 'public')});
const o = {browserExecutable: '/usr/bin/google-chrome', chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 120000};
const scenes = process.argv.slice(2).length ? process.argv.slice(2) : ['Chapter', 'CardScene', 'Cubes', 'StackScene', 'Tiles', 'Flip', 'Bars', 'LightChart', 'InkWipe', 'EndCard'];
for (const scene of scenes) {
  const inputProps = {scene};
  const c = await selectComposition({serveUrl, id: 'Gallery', inputProps, ...o});
  await renderStill({composition: c, serveUrl, frame: 0, inputProps, output: path.join(here, 'gal', scene + '.png'), ...o});
  console.log('ok', scene);
}
