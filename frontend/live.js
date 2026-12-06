const puppeteer=require('puppeteer-core');
const BASE=process.env.BASE||'https://masar-dark-preview.onrender.com';
const jobs=JSON.parse(process.env.JOBS);
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--hide-scrollbars']});
 for(const j of jobs){
  const p=await b.newPage();
  await p.evaluateOnNewDocument((l)=>{localStorage.setItem('masar_edu_locale',l)},j.loc);
  await p.setViewport({width:j.w,height:j.h});
  try{ await p.goto(BASE+j.r,{waitUntil:'domcontentloaded',timeout:60000}); }catch(e){ console.log('NAVFAIL',j.name,e.message); await p.close(); continue; }
  await new Promise(r=>setTimeout(r,2500));
  const m=await p.evaluate(()=>({docW:document.scrollingElement.scrollWidth,winW:innerWidth,lang:document.documentElement.lang,dir:document.documentElement.dir,title:document.title,h1:(document.querySelector('h1')||{}).textContent?.slice(0,40)||null}));
  if(j.name) await p.screenshot({path:'/downloads/ar/'+j.name+'.png'});
  console.log(j.name||(j.loc+j.r+j.w), JSON.stringify(m), 'overflow='+(m.docW>m.winW));
  await p.close();
 }
 await b.close();
})();
