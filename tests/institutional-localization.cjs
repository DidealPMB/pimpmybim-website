const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 const failures=[];
 try {
 for(const path of ['docs.html','architecture.html','enterprise.html','legal.html'])
 for(const lang of ['fr','en','es','it','pt','de'])
 for(const width of [390,1440]){
 const context=await browser.newContext({viewport:{width,height:900}});
 await context.addInitScript(l=>localStorage.setItem('pmb-site-lang',l),lang);
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.text().includes('[PMB documentation] Missing translations'))errors.push(m.text())});
 try {
 await page.goto('http://127.0.0.1:8765/'+path,{waitUntil:'load'});
 await page.waitForFunction(()=>document.querySelector('meta[property="og:title"]')?.content===document.title);
 const state=await page.evaluate(()=>({lang:document.documentElement.lang,title:document.title,description:document.querySelector('meta[name="description"]').content,og:document.querySelector('meta[property="og:locale"]')?.content,overflow:document.documentElement.scrollWidth>innerWidth+2,anchors:[...document.querySelectorAll('main a[href^="#"]')].every(a=>a.hash===''||document.getElementById(a.hash.slice(1))),warning:!!document.querySelector('.resourceHero .docNote[lang]')}));
 assert.equal(state.lang,lang);
 assert.equal(state.og,({fr:'fr_FR',en:'en_GB',es:'es_ES',it:'it_IT',pt:'pt_PT',de:'de_DE'})[lang]);
 assert.ok(state.title&&state.description);
 assert.equal(state.warning,false);
 assert.equal(state.anchors,true);
 assert.deepEqual(errors,[]);
 if(state.overflow)console.error('Overflow diagnostics',await page.evaluate(()=>{const first=[...document.querySelectorAll('main *')].find(e=>e.getBoundingClientRect().right>innerWidth+2);const chain=[];for(let e=first;e&&e!==document.documentElement;e=e.parentElement){const r=e.getBoundingClientRect(),c=getComputedStyle(e);chain.push({tag:e.tagName,cls:String(e.className),id:e.id,left:Math.round(r.left*100)/100,right:Math.round(r.right*100)/100,width:Math.round(r.width*100)/100,cssWidth:c.width,display:c.display,position:c.position,transform:c.transform,marginLeft:c.marginLeft,paddingLeft:c.paddingLeft,gridColumns:c.gridTemplateColumns,overflowX:c.overflowX});}return{innerWidth,scrollWidth:document.documentElement.scrollWidth,chain}}));
 assert.equal(state.overflow,false,'Horizontal viewport overflow');
 console.log('PASS',path,lang,width);
 }catch(e){failures.push(path+' '+lang+' '+width+': '+e.message);console.error('FAIL',path,lang,width,e.message)}
 finally{await context.close()}
 }
 }finally{await browser.close()}
 assert.deepEqual(failures,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
