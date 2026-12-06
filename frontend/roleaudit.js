const puppeteer=require('puppeteer-core');
const BASE=process.env.BASE||'http://127.0.0.1:3101';
const plan=[["Mona Abdelrahman",["/interventions"]],["Hisham El-Gamal",["/admin"]],["Tarek Mansour",["/quizzes","/attendance"]],["Youssef El-Sayed",["/advisor"]]];
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 for(const [who,routes] of plan){
  const p=await b.newPage();
  await p.evaluateOnNewDocument(()=>{localStorage.setItem('masar_edu_locale','ar')});
  await p.setViewport({width:1440,height:1000});
  await p.goto(BASE+'/login',{waitUntil:'networkidle2'});
  await new Promise(r=>setTimeout(r,1000));
  await p.evaluate((w)=>{const bt=[...document.querySelectorAll('button')].find(b=>b.innerText.includes(w)); if(bt)bt.click();},who);
  await new Promise(r=>setTimeout(r,1500));
  for(const r of routes){
   await p.goto(BASE+r,{waitUntil:'networkidle2'});
   await new Promise(x=>setTimeout(x,1600));
   const out=await p.evaluate(()=>{
     const seen=new Set();
     const walk=n=>{ if(n.nodeType===3){const t=n.textContent.trim();
        if(/[A-Za-z]{2}/.test(t)&&t.length>1&&!/^(Masar|EDU|CS|MA|ST|IS|IT|AI|PDF|CSV|GPA|SHAP|RAG|LMS|JWT|API|FCI|ZU|QR|MCQ|Dec|Fall|Spring|Week|Level|Year|XGBoost|FastAPI|Streamlit)$/.test(t))seen.add(t.slice(0,110));}
       else if(n.nodeType===1&&n.tagName!=='SCRIPT'){for(const c of n.childNodes)walk(c);}};
     walk(document.body); return [...seen];
   });
   console.log('== '+r+' ('+out.length+')'); out.forEach(t=>console.log('  |'+t));
  }
  await p.close();
 }
 await b.close();
})();
