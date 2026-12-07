const puppeteer=require('puppeteer-core');
const BASE=process.env.BASE||'http://127.0.0.1:3101';
const plan=[["en","home-en-light-phone-full"],["ar","home-ar-light-phone-full"]];
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--hide-scrollbars']});
 for(const [loc,name] of plan){
  const p=await b.newPage();
  await p.evaluateOnNewDocument((l)=>{localStorage.setItem('masar_theme','light');localStorage.setItem('masar_edu_locale',l);},loc);
  await p.setViewport({width:390,height:844,deviceScaleFactor:1});
  await p.goto(BASE+'/',{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,2200));
  await p.screenshot({path:'/downloads/light/'+name+'.png',fullPage:true});
  const m=await p.evaluate(()=>({h:document.scrollingElement.scrollHeight,w:document.scrollingElement.scrollWidth,winW:innerWidth}));
  console.log(name,JSON.stringify(m));
  await p.close();
 }
 await b.close();
})();
