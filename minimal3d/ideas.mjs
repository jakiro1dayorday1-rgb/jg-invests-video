import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const here = path.dirname(new URL(import.meta.url).pathname);
const serveUrl = await bundle({entryPoint: path.join(here,'src/Root.tsx'), publicDir: path.join(here,'public')});
const o={browserExecutable:'/usr/bin/google-chrome',chromiumOptions:{gl:'swangle'},timeoutInMilliseconds:120000};
const ids = process.argv.slice(2);
for (const id of ids) {
  const c = await selectComposition({serveUrl,id,...o});
  for (const s of (process.env.S?process.env.S.split(",").map(Number):[0,0.8,1.6,2.4,3.4,4.6])) { const fr=Math.round(s*30); if (fr<c.durationInFrames) await renderStill({composition:c,serveUrl,frame:fr,output:`/tmp/id_${id}_${s}.jpg`,imageFormat:'jpeg',jpegQuality:80,...o}); }
  await renderMedia({composition:c,serveUrl,codec:'h264',crf:16,concurrency:1,outputLocation:`/tmp/${id}.mp4`,...o});
  console.log('ok',id);
}
