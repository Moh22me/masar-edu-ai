const puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 const p=await b.newPage();
 await p.evaluateOnNewDocument(()=>{localStorage.setItem('masar_edu_locale','ar')});
 await p.setViewport({width:1440,height:900});
 await p.goto('http://127.0.0.1:3101/',{waitUntil:'networkidle2'});
 await new Promise(r=>setTimeout(r,2500));
 const out=await p.evaluate(()=>{
   const f=document.querySelector('footer');
   return {footer:f?f.innerText.replace(/\n/g,' | ').slice(0,300):null,
     meta:[...document.querySelectorAll('p')].map(e=>e.innerText).filter(t=>/Year/.test(t)).slice(0,3),
     lang:document.documentElement.lang};
 });
 console.log(JSON.stringify(out,null,1));
 await b.close();
})();
