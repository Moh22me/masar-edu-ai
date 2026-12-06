const puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--hide-scrollbars']});
 const p=await b.newPage();
 await p.evaluateOnNewDocument(()=>{localStorage.setItem('masar_theme','dark');localStorage.setItem('masar_edu_locale','en');});
 await p.setViewport({width:1440,height:1000});
 await p.goto('https://masar-dark-preview.onrender.com/',{waitUntil:'networkidle2',timeout:60000});
 await new Promise(r=>setTimeout(r,2000));
 await p.screenshot({path:'/downloads/light/dark-home-check.png'});
 console.log('ok');
 await b.close();
})();
