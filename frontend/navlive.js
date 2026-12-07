const puppeteer=require('puppeteer-core');
const BASE='https://masar-dark-preview.onrender.com';
const plan=[['light','ar','nav-live-ar-light.png'],['dark','ar','nav-live-ar-dark.png'],['light','en','nav-live-en-light.png']];
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 for(const [theme,loc,name] of plan){
  const p=await b.newPage();
  await p.evaluateOnNewDocument((t,l)=>{localStorage.setItem('masar_theme',t);localStorage.setItem('masar_edu_locale',l);},theme,loc);
  await p.setViewport({width:1440,height:900,deviceScaleFactor:3});
  await p.goto(BASE+'/',{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,1500));
  const el=await p.$('header')||await p.$('nav');
  await el.screenshot({path:'/downloads/light/'+name});
  const m=await p.evaluate(()=>({docW:document.scrollingElement.scrollWidth,winW:innerWidth,theme:document.documentElement.dataset.theme}));
  console.log(name,JSON.stringify(m));
  await p.close();
 }
 await b.close();
})();
