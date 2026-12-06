const puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 const p=await b.newPage();
 await p.evaluateOnNewDocument(()=>{localStorage.setItem('masar_edu_locale','ar')});
 await p.setViewport({width:1440,height:1000});
 await p.goto('https://masar-dark-preview.onrender.com/risk',{waitUntil:'networkidle2',timeout:60000});
 await new Promise(r=>setTimeout(r,2500));
 const o=await p.evaluate(()=>({footer:document.querySelector('footer')?.innerText.replace(/\n/g,' | ').slice(0,220),
   eyebrow:document.querySelector('span.chip')?.innerText||'', h2:[...document.querySelectorAll('h2')].map(h=>h.innerText).slice(0,4)}));
 console.log(JSON.stringify(o,null,1));
 await b.close();
})();
