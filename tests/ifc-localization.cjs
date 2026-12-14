const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 const failures=[];
 try {
 for(const lang of ['fr','en','es','it','pt','de']){
  for(const width of [390,1440]){
   const context=await browser.newContext({viewport:{width,height:900}});
   await context.addInitScript(l=>localStorage.setItem('pmb-site-lang',l),lang);
   const page=await context.newPage();
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.text().includes('[PMB documentation] Missing translations'))errors.push(m.text())});
   try{
    await page.goto('http://127.0.0.1:8765/docs-app.html',{waitUntil:'load'});
    await page.waitForSelector('.pmbDocSwitch');
    await page.waitForFunction(()=>document.querySelector('meta[property="og:title"]')?.content===document.title);
    const state=await page.evaluate(()=>{
     const article=document.querySelector('.docArticle');
     return {lang:document.documentElement.lang,article:article.lang,overflow:document.documentElement.scrollWidth>innerWidth+2,warning:[...document.querySelectorAll('.resourceHero .docNote')].some(e=>e.textContent.includes('partiellement')||e.lang),anchors:[...document.querySelectorAll('.docNav a[href^="#"]')].every(a=>document.getElementById(a.hash.slice(1))),title:document.title,description:document.querySelector('meta[name="description"]').content,og:document.querySelector('meta[property="og:locale"]')?.content};
    });
    assert.equal(state.lang,lang);assert.equal(state.article,lang);
    assert.equal(state.warning,false,'Unexpected translation warning');
    if(state.overflow)console.error('Overflow elements',await page.evaluate(()=>[...document.querySelectorAll('body *')].map(e=>({tag:e.tagName,cls:String(e.className),right:e.getBoundingClientRect().right,left:e.getBoundingClientRect().left,width:e.getBoundingClientRect().width,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,overflowX:getComputedStyle(e).overflowX})).filter(e=>e.right>innerWidth+2||e.left< -2||(e.clientWidth>0&&e.scrollWidth>e.clientWidth+2&&e.overflowX==='visible')).slice(0,30)));
    assert.equal(state.overflow,false,'Horizontal viewport overflow');
    assert.equal(state.anchors,true);assert.equal(state.og,({fr:'fr_FR',en:'en_GB',es:'es_ES',it:'it_IT',pt:'pt_PT',de:'de_DE'})[lang]);
    if(lang!=='fr')assert.notEqual(state.title,'Documentation Application IFC — Pimp My BIM');
    assert.deepEqual(errors,[]);
    console.log('PASS',lang,width);
   }catch(e){failures.push(lang+' '+width+': '+e.message);console.error('FAIL',lang,width,e.message)}
   finally{await context.close()}
  }
 }
 }finally{await browser.close()}
 assert.deepEqual(failures,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
