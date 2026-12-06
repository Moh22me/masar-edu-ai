const puppeteer=require('puppeteer-core');
const BASE=process.env.BASE||'http://127.0.0.1:3101';
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 const p=await b.newPage();
 await p.evaluateOnNewDocument(()=>{localStorage.setItem('masar_edu_locale','ar')});
 await p.setViewport({width:1440,height:1000});
 await p.goto(BASE+'/login',{waitUntil:'networkidle2'});
 await new Promise(r=>setTimeout(r,1200));
 const clicked=await p.evaluate(()=>{
   const btns=[...document.querySelectorAll('button')];
   const t=btns.find(b=>b.innerText.includes('Mona Abdelrahman'));
   if(t){t.click();return true} return false;
 });
 await new Promise(r=>setTimeout(r,1800));
 console.log('signed in:',clicked, p.url());
 for(const r of ['/risk','/interventions','/admin','/attendance','/quizzes','/advisor']){
   await p.goto(BASE+r,{waitUntil:'networkidle2'});
   await new Promise(x=>setTimeout(x,1800));
   const out=await p.evaluate(()=>{
     const skip=/^(CS|MA|ST|IS|IT|AI|PDF|CSV|GPA|SHAP|RAG|LMS|JWT|API|Masar|EDU|FCI|ZU|QR|MCQ|Dec|Fall|Spring|Week|Level|Year|XGBoost|FastAPI|Streamlit)$/;
     const seen=new Set();
     const walk=n=>{ if(n.nodeType===3){const t=n.textContent.trim();
        if(/[A-Za-z]{2}/.test(t)&&t.length>1){const w=t.split(/\s+/).filter(x=>/[A-Za-z]{2}/.test(x)&&!skip.test(x.replace(/[^\w]/g,'')));if(w.length)seen.add(t.slice(0,90));}}
       else if(n.nodeType===1&&n.tagName!=='SCRIPT'){for(const c of n.childNodes)walk(c);}};
     walk(document.body); return [...seen];
   });
   console.log('== '+r+' ('+out.length+')'); out.slice(0,12).forEach(t=>console.log('   '+t));
 }
 await b.close();
})();
