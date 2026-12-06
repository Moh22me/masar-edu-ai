const puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 for(const r of ['/risk','/interventions','/advisor','/admin']){
  const p=await b.newPage();
  await p.evaluateOnNewDocument(()=>{localStorage.setItem('masar_edu_locale','ar')});
  await p.setViewport({width:1440,height:900});
  await p.goto('https://masar-dark-preview.onrender.com'+r,{waitUntil:'domcontentloaded',timeout:60000});
  await new Promise(x=>setTimeout(x,2500));
  const t=await p.evaluate(()=>{const s=document.querySelector('section[aria-label]');return {aria:s?s.getAttribute('aria-label'):null,h2s:[...document.querySelectorAll('h2')].map(h=>h.textContent.trim()).slice(0,6)}});
  console.log(r,JSON.stringify(t));
  await p.close();
 }
 await b.close();
})();
