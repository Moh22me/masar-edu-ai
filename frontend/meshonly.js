const puppeteer=require('puppeteer-core'); const fs=require('fs');
const f=process.argv[2], out=process.argv[3], w=+(process.argv[4]||1200), h=+(process.argv[5]||900);
const b64='data:image/svg+xml;base64,'+fs.readFileSync(f).toString('base64');
(async()=>{const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:1});
await p.setContent(`<html><body style="margin:0;background:#f1f7f9;width:${w}px;height:${h}px"><img src="${b64}" style="width:100%;height:100%;object-fit:contain"></body></html>`,{waitUntil:'load'});
await new Promise(r=>setTimeout(r,250)); await p.screenshot({path:out}); await b.close(); console.log('ok');})();
