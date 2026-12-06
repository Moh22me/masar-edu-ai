const puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 for(const loc of ['ar','en']){
  const p=await b.newPage();
  await p.evaluateOnNewDocument((l)=>{localStorage.setItem('masar_theme','light');localStorage.setItem('masar_edu_locale',l);},loc);
  await p.setViewport({width:1440,height:900});
  await p.goto('http://127.0.0.1:3101/',{waitUntil:'networkidle2',timeout:60000});
  await new Promise(r=>setTimeout(r,1000));
  const m=await p.evaluate(()=>{
    const row=document.querySelector('header > div');
    const group=row.children[0];
    const nav=document.querySelector('header nav');
    const controls=row.children[1];
    return {rowW:row.clientWidth, rowScroll:row.scrollWidth, groupW:group.scrollWidth, groupClient:group.clientWidth, navW:nav.scrollWidth, navClient:nav.clientWidth, ctrlW:controls.scrollWidth};
  });
  console.log(loc, JSON.stringify(m));
  await p.close();
 }
 await b.close();
})();
