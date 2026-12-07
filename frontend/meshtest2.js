const puppeteer=require('puppeteer-core');
const fs=require('fs');
const [brainF, fieldF]=process.argv.slice(2);
const b64=p=>'data:image/svg+xml;base64,'+fs.readFileSync(p).toString('base64');
const C=(x,y,w,h,r=18)=>`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:#fff;border:1px solid #e3edf0;border-radius:${r}px"></div>`;
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 const p=await b.newPage();
 await p.setViewport({width:1440,height:1972,deviceScaleFactor:1});
 const bg=`background-image:url('${b64(fieldF)}'),url('${b64(brainF)}');background-repeat:no-repeat,no-repeat;background-position:center top,${process.env.BPOS||'right -4% top -4%'};background-size:cover,${process.env.BSIZE||'clamp(640px,54vw,800px)'};`;
 const cards=[
  C(140,170,760,300,24), C(920,170,380,300,24),
  C(140,500,275,140), C(432,500,275,140), C(724,500,275,140), C(1016,500,275,140),
  C(140,720,570,190,22), C(740,720,570,190,22),
  C(140,930,570,190,22), C(740,930,570,190,22),
  C(140,1290,370,150,20), C(540,1290,370,150,20), C(940,1290,370,150,20),
 ].join('');
 await p.setContent(`<html><body style="margin:0;background:#f1f7f9;width:1440px;height:1972px;overflow:hidden">
 <div style="position:fixed;inset:0;z-index:0;${bg}"></div>
 <div style="position:relative;z-index:1">${cards}</div>
 </body></html>`,{waitUntil:'load'});
 await new Promise(r=>setTimeout(r,350));
 await p.screenshot({path:process.env.OUT||'/downloads/mesh/preview2.png'});
 await b.close(); console.log('preview ok');
})();
