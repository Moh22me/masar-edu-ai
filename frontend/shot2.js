const puppeteer=require('puppeteer-core');
const BASE='http://127.0.0.1:3101';
const jobs=[
 {loc:'ar',w:1440,h:900,r:'/',name:'v2-home-ar-desktop'},
 {loc:'ar',w:1440,h:900,r:'/risk',name:'v2-risk-ar-desktop'},
 {loc:'ar',w:390,h:844,r:'/',name:'v2-home-ar-phone'},
 {loc:'ar',w:390,h:844,r:'/risk',name:'v2-risk-ar-phone'},
 {loc:'en',w:1440,h:900,r:'/',name:'v2-home-en-desktop'},
 {loc:'ar',w:2100,h:1000,r:'/',name:'v2-home-ar-wide'},
 {loc:'ar',w:2100,h:1000,r:'/risk',name:'v2-risk-ar-wide'},
];
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--hide-scrollbars']});
 for(const j of jobs){
  const p=await b.newPage();
  await p.evaluateOnNewDocument((l)=>{localStorage.setItem('masar_edu_locale',l)},j.loc);
  await p.setViewport({width:j.w,height:j.h});
  await p.goto(BASE+j.r,{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,1400));
  await p.screenshot({path:'/downloads/ar/'+j.name+'.png'});
  const m=await p.evaluate(()=>{
    const h=document.querySelector('header');
    const over=[...h.querySelectorAll('*')].map(e=>{const r=e.getBoundingClientRect();return {t:(e.textContent||'').trim().slice(0,12),l:Math.round(r.left),r:Math.round(r.right)}}).filter(k=>k.l<0||k.r>innerWidth);
    const main=document.querySelector('main');const mr=main.getBoundingClientRect();
    return {docW:document.scrollingElement.scrollWidth,winW:innerWidth,over:over.slice(0,3),mainW:Math.round(mr.width),mainL:Math.round(mr.left)};
  });
  console.log(j.name,JSON.stringify(m));
  await p.close();
 }
 // nav fit probe
 for(const loc of ['en','ar']) for(const w of [1024,1100,1280]){
  const p=await b.newPage();
  await p.evaluateOnNewDocument((l)=>{localStorage.setItem('masar_edu_locale',l)},loc);
  await p.setViewport({width:w,height:800});
  await p.goto(BASE+'/',{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,500));
  const m=await p.evaluate(()=>({docW:document.scrollingElement.scrollWidth,winW:innerWidth}));
  console.log('navfit',loc,w,JSON.stringify(m));
  await p.close();
 }
 await b.close();
})();
