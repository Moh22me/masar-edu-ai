const puppeteer=require('puppeteer-core');
(async()=>{const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:600,height:300});
await p.setContent(`<body style="margin:0">
<div style="width:600px;height:100px;background:#eee;background-image:linear-gradient(#c00,#c00);background-repeat:no-repeat;background-size:100px 100px;background-position:right -10% top 0"></div>
<div dir="rtl" style="width:600px;height:100px;background:#eee;background-image:linear-gradient(#00c,#00c);background-repeat:no-repeat;background-size:100px 100px;background-position:right -10% top 0"></div>
</body>`);
await new Promise(r=>setTimeout(r,200));
await p.screenshot({path:'/downloads/mesh/rtlpos.png'});
const box=await p.evaluate(()=>[...document.querySelectorAll('div')].map(d=>d.dir||'ltr'));
console.log('dirs',box); await b.close();})();
