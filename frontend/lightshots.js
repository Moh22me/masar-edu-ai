const puppeteer=require('puppeteer-core');
const BASE=process.env.BASE||'http://127.0.0.1:3101';
const plan=[
 ["en",null,"/","home-en-light"],
 ["ar",null,"/","home-ar-light"],
 ["en","Hisham El-Gamal","/admin","admin-en-light"],
 ["ar","\u0623.\u062f. \u0647\u0634\u0627\u0645 \u0627\u0644\u062c\u0645\u0644","/admin","admin-ar-light"],
];
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--hide-scrollbars']});
 for(const [loc,who,route,name] of plan){
  const p=await b.newPage();
  await p.evaluateOnNewDocument((l)=>{localStorage.setItem('masar_theme','light');localStorage.setItem('masar_edu_locale',l);},loc);
  await p.setViewport({width:1440,height:1000});
  await p.goto(BASE+'/login',{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,1200));
  if(who){ await p.evaluate((w)=>{const bt=[...document.querySelectorAll('button')].find(b=>b.innerText.includes(w)); if(bt)bt.click();},who);
           await new Promise(r=>setTimeout(r,1500)); }
  await p.goto(BASE+route,{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,2200));
  await p.screenshot({path:'/downloads/light/'+name+'.png'});
  const m=await p.evaluate(()=>({theme:document.documentElement.dataset.theme,dir:document.documentElement.dir}));
  console.log(name,JSON.stringify(m));
  await p.close();
 }
 await b.close();
})();
