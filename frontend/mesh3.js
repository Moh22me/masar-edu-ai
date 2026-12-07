const puppeteer=require('puppeteer-core'); const fs=require('fs');
const b64=p=>'data:image/svg+xml;base64,'+fs.readFileSync(p).toString('base64');
const F=b64('public/brand/neural-mesh-field.svg'), B=b64('public/brand/neural-mesh-brain.svg');
const C=(x,y,w,h,r=18)=>`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:#fff;border:1px solid #e3edf0;border-radius:${r}px"></div>`;
// real page geometry from the 1440-wide light screenshot
const cards=[C(140,95,1040,533,24),C(100,680,255,205),C(370,680,255,205),C(640,680,255,205),C(910,680,255,205)].join('');
const variants=[
 ['right -26% top -8%','clamp(800px,80vw,1150px)'],
 ['right -32% top -2%','clamp(700px,70vw,1000px)'],
 ['right -18% top -14%','clamp(820px,84vw,1200px)'],
];
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--hide-scrollbars']});
 for(let i=0;i<variants.length;i++){
  const [pos,size]=variants[i];
  const p=await b.newPage(); await p.setViewport({width:1440,height:1000,deviceScaleFactor:1});
  await p.setContent(`<html><body style="margin:0;background:#f1f7f9;width:1440px;height:1000px;overflow:hidden">
  <div style="position:fixed;inset:0;z-index:0;background-image:url('${F}'),url('${B}');background-repeat:no-repeat,no-repeat;background-position:center top,${pos};background-size:cover,${size}"></div>
  <div style="position:relative;z-index:1">${cards}</div></body></html>`,{waitUntil:'load'});
  await new Promise(r=>setTimeout(r,300));
  await p.screenshot({path:`/downloads/mesh/opt-${i+1}.png`});
  await p.close();
 }
 await b.close(); console.log('ok');
})();
