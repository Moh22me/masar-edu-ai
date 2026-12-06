const puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 const p=await b.newPage();
 await p.evaluateOnNewDocument(()=>{localStorage.setItem('masar_theme','light');localStorage.setItem('masar_edu_locale','ar');});
 await p.setViewport({width:1440,height:1000});
 await p.goto('https://masar-dark-preview.onrender.com/',{waitUntil:'networkidle2',timeout:60000});
 await new Promise(r=>setTimeout(r,1200));
 const out=await p.evaluate(()=>{
   const a=[...document.querySelectorAll('nav a')].find(x=>x.innerText.trim().includes('معمل'));
   const kids=[...a.children].map(c=>({tag:c.tagName,cls:c.getAttribute('class'),txt:c.textContent.trim().slice(0,40),rect:c.getBoundingClientRect()}));
   return {html:a.innerHTML.replace(/<svg[\s\S]*?<\/svg>/g,'[SVG]'), kids};
 });
 console.log(JSON.stringify(out,null,1));
 await b.close();
})();
