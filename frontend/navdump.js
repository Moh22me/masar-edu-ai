const puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 const p=await b.newPage();
 await p.evaluateOnNewDocument(()=>{localStorage.setItem('masar_theme','light');localStorage.setItem('masar_edu_locale','ar');});
 await p.setViewport({width:1440,height:1000});
 await p.goto('https://masar-dark-preview.onrender.com/',{waitUntil:'networkidle2',timeout:60000});
 await new Promise(r=>setTimeout(r,1500));
 const out=await p.evaluate(()=>{
   const links=[...document.querySelectorAll('nav a')].map(a=>({txt:a.innerText.trim(), html:a.innerHTML.slice(0,400)}));
   return links;
 });
 console.log(JSON.stringify(out,null,1));
 await b.close();
})();
