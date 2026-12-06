const puppeteer=require('puppeteer-core');
const BASE='http://127.0.0.1:3101';
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 for (const vp of [{w:1440,h:900},{w:390,h:844}]) {
  const p=await b.newPage();
  await p.evaluateOnNewDocument(()=>{localStorage.setItem('masar_edu_locale','ar')});
  await p.setViewport({width:vp.w,height:vp.h});
  await p.goto(BASE+'/risk',{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,1200));
  const out=await p.evaluate(()=>{
    const res={winW:innerWidth};
    const header=document.querySelector('header');
    const kids=[...header.querySelectorAll('a,button,nav,div[class*="rounded"]')].slice(0,25).map(e=>{const r=e.getBoundingClientRect();return {t:(e.tagName+':'+(e.textContent||'').trim().slice(0,18)),l:Math.round(r.left),r:Math.round(r.right),w:Math.round(r.width)}});
    res.headerKids=kids.filter(k=>k.l<0||k.r>innerWidth);
    const main=document.querySelector('main');
    res.main=(({left,right,width})=>({left:Math.round(left),right:Math.round(right),width:Math.round(width)}))(main.getBoundingClientRect());
    const sections=[...main.children].slice(0,4).map(e=>{const r=e.getBoundingClientRect();return {cls:e.className.slice(0,50),l:Math.round(r.left),w:Math.round(r.width),top:Math.round(r.top)}});
    res.sections=sections;
    const h1=main.querySelector('h1');
    if(h1){const r=h1.getBoundingClientRect();res.h1={l:Math.round(r.left),w:Math.round(r.width),top:Math.round(r.top),text:h1.textContent.slice(0,40)}}
    res.headerH=Math.round(document.querySelector('header').getBoundingClientRect().height);
    return res;
  });
  console.log('=== '+vp.w, JSON.stringify(out,null,1));
  await p.close();
 }
 await b.close();
})();
