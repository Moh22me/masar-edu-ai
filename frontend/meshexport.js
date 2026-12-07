const puppeteer=require('puppeteer-core');
const fs=require('fs');
const svg=fs.readFileSync('/downloads/mesh/neural-mesh.svg','utf8');
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
 // transparent, 2x
 let p=await b.newPage();
 await p.setViewport({width:1600,height:900,deviceScaleFactor:2});
 await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`,{waitUntil:'load'});
 await new Promise(r=>setTimeout(r,300));
 await p.screenshot({path:'/downloads/mesh/neural-mesh-transparent-3200x1800.png',omitBackground:true});
 await p.close();
 // on near-white ground, 2x
 p=await b.newPage();
 await p.setViewport({width:1600,height:900,deviceScaleFactor:2});
 await p.setContent(`<html><body style="margin:0;background:#f1f7f9">${svg}</body></html>`,{waitUntil:'load'});
 await new Promise(r=>setTimeout(r,300));
 await p.screenshot({path:'/downloads/mesh/neural-mesh-on-light-bg-3200x1800.png'});
 await p.close();
 await b.close();
 console.log('done');
})();
