const puppeteer=require('puppeteer-core');
const BASE=process.env.BASE||'http://127.0.0.1:3101';
const plan=[["\u062f. \u0645\u0646\u0649 \u0639\u0628\u062f \u0627\u0644\u0631\u062d\u0645\u0646","/interventions"],["\u0623.\u062f. \u0647\u0634\u0627\u0645 \u0627\u0644\u062c\u0645\u0644","/admin"],["\u062f. \u0637\u0627\u0631\u0642 \u0645\u0646\u0635\u0648\u0631","/quizzes"],["\u062f. \u0637\u0627\u0631\u0642 \u0645\u0646\u0635\u0648\u0631","/attendance"],["\u064a\u0648\u0633\u0641 \u0627\u0644\u0633\u064a\u062f","/advisor"],[null,"/login"],[null,"/risk"],[null,"/"]];
const OK=/^(SHAP|LMS|GPA|RAG|XGBoost|FastAPI|Streamlit|PDF|CSV|QR|API|JWT|Masar|EDU|FCI|ZU|AI|ML|CS\s?\d+|MA\s?\d+|STU-[\w-]+|HE|TM|HA|YN|LWT|[A-Z]{2,3})$/;
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 for(const [who,route] of plan){
  const p=await b.newPage();
  await p.evaluateOnNewDocument(()=>{localStorage.setItem('masar_edu_locale','ar')});
  await p.setViewport({width:1440,height:1000});
  await p.goto(BASE+'/login',{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,900));
  if(who){await p.evaluate((w)=>{const bt=[...document.querySelectorAll('button')].find(b=>b.innerText.includes(w)); if(bt)bt.click();},who); await new Promise(r=>setTimeout(r,1200));}
  await p.goto(BASE+route,{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,1600));
  const out=await p.evaluate((OKSRC)=>{
    const OK=new RegExp(OKSRC);
    const bad=new Set();
    const check=t=>{t=t.trim(); if(!t||!/[A-Za-z]{2}/.test(t))return;
      const words=t.split(/\s+/).filter(w=>/[A-Za-z]{2}/.test(w)&&!OK.test(w.replace(/[^\w\-]/g,'')));
      if(words.length) bad.add(t.slice(0,100));};
    const walk=n=>{ if(n.nodeType===3){check(n.textContent);}
      else if(n.nodeType===1){ if(n.tagName==='SCRIPT'||n.tagName==='STYLE')return;
        for(const a of ['placeholder','title','aria-label']){const v=n.getAttribute&&n.getAttribute(a); if(v)check(v);}
        for(const c of n.childNodes)walk(c);}};
    walk(document.body); return [...bad];
  }, OK.source);
  console.log('== '+route+' ('+out.length+')'); out.slice(0,18).forEach(t=>console.log('   '+t));
  await p.close();
 }
 await b.close();
})();
