const puppeteer=require('puppeteer-core');
const BASE='http://127.0.0.1:3101';
const routes=['/','/risk','/interventions','/advisor','/admin','/attendance','/quizzes','/login','/ai-lab'];
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--hide-scrollbars']});
 let bad=[];
 for(const loc of ['en','ar']) for(const vp of [{w:1440,h:900},{w:390,h:844}]) for(const r of routes){
  const p=await b.newPage(); const errs=[];
  p.on('pageerror',e=>errs.push(e.message.slice(0,60)));
  await p.evaluateOnNewDocument((l)=>{localStorage.setItem('masar_edu_locale',l)},loc);
  await p.setViewport({width:vp.w,height:vp.h});
  await p.goto(BASE+r,{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,900));
  const m=await p.evaluate(()=>{
    const over=[...document.querySelectorAll('header *')].map(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.right>innerWidth+1}).filter(Boolean).length;
    return {docW:document.scrollingElement.scrollWidth,winW:innerWidth,navOver:over,lang:document.documentElement.lang,dir:document.documentElement.dir};
  });
  const ov=m.docW>m.winW;
  if(ov||m.navOver||errs.length||m.dir!==(loc==='ar'?'rtl':'ltr')) bad.push({loc,w:vp.w,r,ov,navOver:m.navOver,dir:m.dir,errs:errs.slice(0,2)});
  console.log(loc,vp.w,r,'ov='+ov,'navOver='+m.navOver,'dir='+m.dir,errs.length?'ERR:'+errs[0]:'');
  await p.close();
 }
 console.log('BAD:',JSON.stringify(bad));
 await b.close();
})();
