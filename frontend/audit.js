const puppeteer=require('puppeteer-core');
const BASE=process.env.BASE||'http://127.0.0.1:3101';
const routes=['/','/risk','/interventions','/advisor','/admin','/attendance','/quizzes','/login','/ai-lab'];
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 for(const r of routes){
  const p=await b.newPage();
  await p.evaluateOnNewDocument(()=>{localStorage.setItem('masar_edu_locale','ar')});
  await p.setViewport({width:1440,height:1000});
  await p.goto(BASE+r,{waitUntil:'domcontentloaded'});
  await new Promise(x=>setTimeout(x,1600));
  const out=await p.evaluate(()=>{
    const skip=/^(CS|MA|ST|IS|IT|AI|PDF|CSV|GPA|SHAP|RAG|LMS|JWT|API|Masar|EDU|FCI|ZU|QR|MCQ|Dec|Fall|Spring|Week|Level|Year)$/;
    const seen=new Set();
    const walk=(n)=>{
      if(n.nodeType===3){
        const t=n.textContent.trim();
        if(/[A-Za-z]{2}/.test(t) && t.length>1){
          const words=t.split(/\s+/).filter(w=>/[A-Za-z]{2}/.test(w)&&!skip.test(w.replace(/[^\w]/g,'')));
          if(words.length) seen.add(t.slice(0,120));
        }
      } else if(n.nodeType===1){ for(const c of n.childNodes) walk(c); }
    };
    walk(document.body);
    return [...seen];
  });
  console.log('== '+r+' ('+out.length+')');
  for(const t of out.slice(0,14)) console.log('   '+t);
  await p.close();
 }
 await b.close();
})();
