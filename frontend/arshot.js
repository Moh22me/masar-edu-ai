const puppeteer=require('puppeteer-core');
const BASE=process.env.BASE||'http://127.0.0.1:3101';
const LOC=process.env.LOC||'ar';
const routes=(process.env.ROUTES||'/,risk').split(',');
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--hide-scrollbars','--force-color-profile=srgb']});
 for (const vp of [{w:1440,h:900,tag:'desktop'},{w:390,h:844,tag:'phone'}]) {
  const p=await b.newPage();
  await p.evaluateOnNewDocument((loc)=>{try{localStorage.setItem('masar_edu_locale',loc);}catch(e){}}, LOC);
  await p.setViewport({width:vp.w,height:vp.h,deviceScaleFactor:1});
  for (const r of routes){
   const path=r.startsWith('/')?r:'/'+r;
   await p.goto(BASE+path,{waitUntil:'networkidle2'});
   await new Promise(res=>setTimeout(res,1500));
   const m=await p.evaluate(()=>{
     const nav=document.querySelector('header')||document.querySelector('nav');
     const main=document.querySelector('main');
     const r1=nav?nav.getBoundingClientRect():null, r2=main?main.getBoundingClientRect():null;
     const scroller=document.scrollingElement;
     return {dir:document.documentElement.dir, lang:document.documentElement.lang,
       navW:r1?Math.round(r1.width):null, navLeft:r1?Math.round(r1.left):null,
       mainLeft:r2?Math.round(r2.left):null, mainW:r2?Math.round(r2.width):null,
       docW:scroller?scroller.scrollWidth:null, winW:innerWidth,
       overflowX: scroller? scroller.scrollWidth>innerWidth : null};
   });
   const name=(path==='/'?'home':path.replace(/\//g,''))+'-'+LOC+'-'+vp.tag+'.png';
   await p.screenshot({path:'/downloads/ar/'+name});
   console.log(name, JSON.stringify(m));
  }
  await p.close();
 }
 await b.close();
})();
