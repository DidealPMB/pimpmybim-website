const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {join} = require('node:path');
const root=join(__dirname,'..');
const index=fs.readFileSync(join(root,'blog/index.html'),'utf8');
const sitemap=fs.readFileSync(join(root,'sitemap.xml'),'utf8');
const articles=fs.readdirSync(join(root,'blog')).filter(f=>f.endsWith('.html')&&f!=='index.html').map(f=>'blog/'+f).sort();
const cards=[...index.matchAll(/class="articleCard[^"]*" href="\/(blog\/[^"]+\.html)"/g)].map(m=>m[1]).sort();
const urls=[...sitemap.matchAll(/<loc>https:\/\/pimpmybim\.fr\/(blog\/[^<]+)<\/loc>/g)].map(m=>m[1]+'.html').sort();
assert.ok(articles.length>0);
assert.deepEqual(cards,articles,'Every article must be indexed exactly once');
assert.deepEqual(urls,articles,'Every article must be listed in sitemap');
const sandbox={window:{}};
vm.runInNewContext(fs.readFileSync(join(root,'blog/translations-index.js'),'utf8'),sandbox);
const dict=sandbox.window.PMBDocTranslations;
const locales=['fr','en','es','it','pt','de'];
(async()=>{
 const browser=await chromium.launch();
 const failures=[];
 try{
 for(const lang of locales)for(const width of [390,1440]){
  const context=await browser.newContext({viewport:{width,height:900}});
  await context.addInitScript(l=>localStorage.setItem('pmb-site-lang',l),lang);
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.text().includes('[PMB documentation] Missing translations'))errors.push(m.text())});
  try{
   await page.goto('http://127.0.0.1:8765/blog/',{waitUntil:'load'});
   await page.waitForFunction(()=>document.querySelector('select#langToggle')&&document.querySelector('meta[property="og:title"]')?.content===document.title);
   const state=await page.evaluate(()=>({
    lang:document.documentElement.lang,selected:document.querySelector('#langToggle').value,
    h1:document.querySelector('main h1').textContent.trim(),title:document.title,
    description:document.querySelector('meta[name="description"]').content,
    og:document.querySelector('meta[property="og:locale"]').content,
    cards:[...document.querySelectorAll('main .articleCard')].map(a=>({href:a.getAttribute('href').slice(1),title:a.querySelector('h3').textContent.trim(),summary:a.querySelector('p').textContent.trim()})),
    anchors:[...document.querySelectorAll('main a[href^="#"]')].every(a=>document.getElementById(a.hash.slice(1))),
    overflow:document.documentElement.scrollWidth>innerWidth+2
   }));
   const i=locales.indexOf(lang)-1;
   const tr=s=>i<0?s:dict[s]?.[i];
   assert.equal(state.lang,lang);assert.equal(state.selected,lang);
   assert.equal(state.og,({fr:'fr_FR',en:'en_GB',es:'es_ES',it:'it_IT',pt:'pt_PT',de:'de_DE'})[lang]);
   assert.equal(state.h1,tr('Le BIM expliqué depuis le terrain.'));
   assert.equal(state.title,tr('Blog BIM technique — Pimp My BIM'));
   assert.equal(state.description,tr("Le blog technique de Pimp My BIM : BIM, Revit, IFC, openBIM, coordination, management de l'information, automatisation et contrôle qualité."));
   const source=[...index.matchAll(/class="articleCard[^"]*" href="\/(blog\/[^"]+\.html)"[^>]*>\s*<span[^>]*>[^<]*<\/span><h3>([^<]+)<\/h3><p>([^<]+)<\/p>/g)];
   assert.equal(source.length,articles.length);
   for(const [_,href,title,summary] of source){
    const card=state.cards.find(c=>c.href===href);
    assert.ok(card,href);assert.equal(card.title,tr(title),href+' title');assert.equal(card.summary,tr(summary),href+' summary');
   }
   assert.equal(state.cards.length,articles.length);assert.equal(state.anchors,true);
   assert.deepEqual(errors,[]);assert.equal(state.overflow,false,'Horizontal viewport overflow');
   console.log('PASS blog index',lang,width);
  }catch(e){failures.push(lang+' '+width+': '+e.message);console.error('FAIL blog index',lang,width,e.message)}
  finally{await context.close()}
 }
 }finally{await browser.close()}
 assert.deepEqual(failures,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
