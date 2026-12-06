const puppeteer=require('puppeteer-core');
const BASE='http://127.0.0.1:3101';
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 for (const loc of ['en','ar']) for (const w of [1024,1100,1200,1280,1366,1536]) {
  const p=await b.newPage();
  await p.evaluateOnNewDocument((l)=>{localStorage.setItem('masar_edu_locale',l)},loc);
  await p.setViewport({width:w,height:900});
  await p.goto(BASE+'/',{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,600));
  const out=await p.evaluate(()=>{
    const h=document.querySelector('header');
    const bad=[...h.querySelectorAll('*')].map(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,t:(e.textContent||'').trim().slice(0,14),l:Math.round(r.left),r:Math.round(r.right)}}).filter(k=>k.l<0||k.r>innerWidth);
    const pill=h.querySelector('nav')||h.querySelector('div.hidden, div[class*="hidden"]');
    return {docW:document.scrollingElement.scrollWidth,winW:innerWidth,over:bad.slice(0,4)};
  });
  console.log(loc,w,JSON.stringify(out));
  await p.close();
 }
 await b.close();
})();
