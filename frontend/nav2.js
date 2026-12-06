const puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 const p=await b.newPage();
 await p.evaluateOnNewDocument(()=>{localStorage.setItem('masar_edu_locale','ar')});
 await p.setViewport({width:1440,height:900});
 await p.goto('http://127.0.0.1:3101/',{waitUntil:'networkidle2'});
 await new Promise(r=>setTimeout(r,800));
 const out=await p.evaluate(()=>{
  const h=document.querySelector('header');
  const row=h.firstElementChild;
  const dump=(e,d)=>{const r=e.getBoundingClientRect();return {tag:e.tagName,cls:(e.className||'').toString().slice(0,70),l:Math.round(r.left),r:Math.round(r.right),w:Math.round(r.width)}};
  return {row:dump(row), kids:[...row.children].map(dump), groupKids:row.firstElementChild?[...row.firstElementChild.children].map(dump):[]};
 });
 console.log(JSON.stringify(out,null,1));
 await b.close();
})();
