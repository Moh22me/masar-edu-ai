const puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 for(const [w,name] of [[1440,'nav-ar-1440.png'],[1024,'nav-ar-1024.png']]){
  const p=await b.newPage();
  await p.evaluateOnNewDocument(()=>{localStorage.setItem('masar_theme','light');localStorage.setItem('masar_edu_locale','ar');});
  await p.setViewport({width:w,height:900,deviceScaleFactor:3});
  await p.goto('http://127.0.0.1:3101/',{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,1200));
  const el=await p.$('header')||await p.$('nav');
  await el.screenshot({path:'/downloads/light/'+name});
  const m=await p.evaluate(()=>({docW:document.scrollingElement.scrollWidth,winW:innerWidth}));
  console.log(name,JSON.stringify(m));
  await p.close();
 }
 await b.close();
})();
