const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const k of fs.readFileSync('names.txt','utf8').trim().split(' ')){await p.goto('file://'+process.cwd()+'/'+k+'.html');await p.waitForSelector('body[data-ok]');await p.waitForTimeout(500);await p.screenshot({path:k+'_thumbnail.png'});}
await b.close();})();
