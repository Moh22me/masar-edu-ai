const puppeteer=require('puppeteer-core');
const BASE=process.env.BASE||'http://127.0.0.1:3101';
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--hide-scrollbars']});
 for(const [loc,name] of [["en","home-en-light-full"],["ar","home-ar-light-full"]]){
  const p=await b.newPage();
  await p.evaluateOnNewDocument((l)=>{localStorage.setItem('masar_theme','light');localStorage.setItem('masar_edu_locale',l);},loc);
  await p.setViewport({width:1440,height:1000});
  await p.goto(BASE+'/',{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,2200));
  await p.screenshot({path:'/downloads/light/'+name+'.png',fullPage:true});
  console.log(name,'ok');
  await p.close();
 }
 await b.close();
})();
