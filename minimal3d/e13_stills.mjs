import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs'; import path from 'path';
const here = path.dirname(new URL(import.meta.url).pathname);
fs.mkdirSync(path.join(here,'out/e13'),{recursive:true});
const serveUrl = await bundle({entryPoint: path.join(here,'src/Root.tsx'), publicDir: path.join(here,'public')});
const o={browserExecutable:'/usr/bin/google-chrome',chromiumOptions:{gl:'swangle'},timeoutInMilliseconds:120000};
const c = await selectComposition({serveUrl,id:'E13',...o});
const secs = process.argv.slice(2).map(Number);
for (const s of secs){ await renderStill({composition:c,serveUrl,frame:Math.min(c.durationInFrames-1,Math.round(s*30)),output:path.join(here,'out/e13',`t${s}.jpg`),imageFormat:'jpeg',jpegQuality:80,...o}); }
console.log('ok');
