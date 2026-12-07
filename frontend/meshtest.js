const puppeteer=require('puppeteer-core');
const fs=require('fs');
const file=process.argv[2]||'/downloads/mesh/test-a.svg';
const svg=fs.readFileSync(file,'utf8');
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 const p=await b.newPage();
 await p.setViewport({width:1440,height:1000,deviceScaleFactor:1});
 await p.setContent(`<html><body style="margin:0;background:#f1f7f9;width:1440px;height:1000px;overflow:hidden">
 <div style="position:absolute;inset:0;background-image:url('data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}');background-repeat:no-repeat;background-position:center top;background-size:cover;-webkit-mask-image:linear-gradient(180deg,#000 0%,rgba(0,0,0,0.85) 45%,rgba(0,0,0,0.35) 75%,transparent 100%)"></div>
 <div style="position:absolute;left:100px;top:100px;width:1040px;height:340px;background:#fff;border:1px solid #e1ecef;border-radius:20px"></div>
 <div style="position:absolute;left:100px;top:470px;width:240px;height:150px;background:#fff;border:1px solid #e1ecef;border-radius:16px"></div>
 <div style="position:absolute;left:370px;top:470px;width:240px;height:150px;background:#fff;border:1px solid #e1ecef;border-radius:16px"></div>
 <div style="position:absolute;left:640px;top:470px;width:240px;height:150px;background:#fff;border:1px solid #e1ecef;border-radius:16px"></div>
 <div style="position:absolute;left:910px;top:470px;width:240px;height:150px;background:#fff;border:1px solid #e1ecef;border-radius:16px"></div>
 </body></html>`,{waitUntil:'load'});
 await new Promise(r=>setTimeout(r,300));
 await p.screenshot({path:'/downloads/mesh/preview.png'});
 await b.close(); console.log('preview ok');
})();
