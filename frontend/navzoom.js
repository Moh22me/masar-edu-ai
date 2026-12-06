const puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 for(const [loc,match,name] of [['ar','معمل الذكاء','nav-ar-ailab.png'],['en','AI Lab','nav-en-ailab.png']]){
   const p=await b.newPage();
   await p.evaluateOnNewDocument((l)=>{localStorage.setItem('masar_theme','light');localStorage.setItem('masar_edu_locale',l);},loc);
   await p.setViewport({width:1440,height:1000,deviceScaleFactor:4});
   await p.goto('https://masar-dark-preview.onrender.com/',{waitUntil:'networkidle2',timeout:60000});
   await new Promise(r=>setTimeout(r,1200));
   const el=await p.evaluateHandle((m)=>[...document.querySelectorAll('nav a')].find(a=>a.innerText.trim().includes(m)),match);
   if(el.asElement()){ await el.asElement().screenshot({path:'/downloads/light/'+name}); console.log('shot',name); }
   else console.log('missing',name);
   await p.close();
 }
 await b.close();
})();
