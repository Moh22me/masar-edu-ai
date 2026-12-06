const puppeteer=require('puppeteer-core');
const BASE=process.env.BASE||'https://masar-dark-preview.onrender.com';
const plan=[["\u062f. \u0645\u0646\u0649 \u0639\u0628\u062f \u0627\u0644\u0631\u062d\u0645\u0646","/interventions","final-interventions-ar"],
            ["\u0623.\u062f. \u0647\u0634\u0627\u0645 \u0627\u0644\u062c\u0645\u0644","/admin","final-admin-ar"],
            ["\u062f. \u0637\u0627\u0631\u0642 \u0645\u0646\u0635\u0648\u0631","/quizzes","final-quizzes-ar"],
            ["\u062f. \u0637\u0627\u0631\u0642 \u0645\u0646\u0635\u0648\u0631","/attendance","final-attendance-ar"],
            [null,"/login","final-login-ar"]];
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--hide-scrollbars']});
 for(const [who,route,name] of plan){
  const p=await b.newPage();
  await p.evaluateOnNewDocument(()=>{localStorage.setItem('masar_edu_locale','ar')});
  await p.setViewport({width:1440,height:1000});
  await p.goto(BASE+'/login',{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,1200));
  if(who){ await p.evaluate((w)=>{const bt=[...document.querySelectorAll('button')].find(b=>b.innerText.includes(w)); if(bt)bt.click();},who);
           await new Promise(r=>setTimeout(r,1500)); }
  await p.goto(BASE+route,{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,2000));
  await p.screenshot({path:'/downloads/ar/'+name+'.png'});
  const m=await p.evaluate(()=>({dir:document.documentElement.dir,docW:document.scrollingElement.scrollWidth,winW:innerWidth}));
  console.log(name,JSON.stringify(m));
  await p.close();
 }
 await b.close();
})();
