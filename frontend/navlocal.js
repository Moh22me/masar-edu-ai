const puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 for(const [loc,name] of [['ar','nav-local-ar.png'],['en','nav-local-en.png']]){
  const p=await b.newPage();
  await p.evaluateOnNewDocument((l)=>{localStorage.setItem('masar_theme','light');localStorage.setItem('masar_edu_locale',l);},loc);
  await p.setViewport({width:1440,height:1000,deviceScaleFactor:3});
  await p.goto('http://127.0.0.1:3101/',{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,1200));
  const el=await p.$('header') || await p.$('nav');
  await el.screenshot({path:'/downloads/light/'+name});
  console.log('shot',name);
  await p.close();
 }
 await b.close();
})();
