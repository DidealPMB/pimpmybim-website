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

 // Audit all source articles, including those still awaiting translation.
 const inventoryPage=await browser.newPage();
 const sourceCache=new Map();
 const missingLinks=[],externalLinks=new Set(),images=[],captions=[];
 let localLinks=0;
 const readPage=async file=>{
  if(sourceCache.has(file))return sourceCache.get(file);
  const html=fs.readFileSync(join(root,file),'utf8');
  const data=await inventoryPage.evaluate(html=>{
   const d=new DOMParser().parseFromString(html,'text/html');
   return {ids:[...d.querySelectorAll('[id]')].map(e=>e.id),
    links:[...d.querySelectorAll('main a[href]')].map(e=>e.getAttribute('href')),
    images:[...d.querySelectorAll('main img')].map(e=>({src:e.getAttribute('src'),alt:e.getAttribute('alt')})),
    captions:[...d.querySelectorAll('main figcaption')].map(e=>e.textContent.trim())};
  },html);
  sourceCache.set(file,data);return data;
 };
 for(const file of ['blog/index.html',...articles]){
  const data=await readPage(file);
  for(const image of data.images)images.push({file,...image});
  for(const caption of data.captions)captions.push({file,caption});
  for(const href of data.links){
   let url;
   try{url=new URL(href,'https://pimpmybim.fr/'+file)}catch{missingLinks.push({file,href,reason:'Invalid URL'});continue}
   if(!['http:','https:'].includes(url.protocol))continue;
   if(url.hostname!=='pimpmybim.fr'){externalLinks.add(url.href);continue}
   localLinks++;
   const pathname=decodeURIComponent(url.pathname).replace(/^\//,'');
   const candidates=pathname.endsWith('/')||!pathname?[pathname+'index.html']:[pathname,pathname+'.html',pathname+'/index.html'];
   const target=candidates.find(p=>{try{return fs.statSync(join(root,p)).isFile()}catch{return false}});
   if(!target){missingLinks.push({file,href,reason:'Missing local file'});continue}
   if(url.hash&&target.endsWith('.html')&&!(await readPage(target)).ids.includes(decodeURIComponent(url.hash.slice(1))))missingLinks.push({file,href,reason:'Missing fragment'});
  }
 }
 const translated=articles.filter(file=>fs.existsSync(join(root,'blog','translations-'+file.replace(/^blog\//,'').replace(/\.html$/,'')+'.js')));
 const remaining=articles.filter(file=>!translated.includes(file));
 console.log('BLOG INVENTORY',JSON.stringify({articles:articles.length,translated:translated.length,remaining,localLinks,externalLinks:externalLinks.size,images,captions,missingLinks}));
 if(process.env.PMB_REQUIRE_FULL_BLOG==='1')assert.deepEqual(remaining,[],'Every article must have a complete localization dictionary');
 assert.deepEqual(missingLinks,[],'Internal article links and fragments');
 await inventoryPage.close();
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


 // Exercise the real language selector and same-origin navigation, rather than only seeding storage.
 const navContext=await browser.newContext({viewport:{width:1440,height:900}});
 try{
  const page=await navContext.newPage();
  const target='blog/bim-dans-le-monde-normes-strategies-nationales.html';
  for(const lang of locales){
   await page.goto('http://127.0.0.1:8765/blog/',{waitUntil:'load'});
   await page.waitForSelector('select#langToggle');
   if(await page.locator('#langToggle').inputValue()!==lang){
    await Promise.all([page.waitForNavigation({waitUntil:'load'}),page.locator('#langToggle').selectOption(lang)]);
   }
   await page.waitForFunction(l=>document.documentElement.lang===l&&document.querySelector('select#langToggle')?.value===l&&localStorage.getItem('pmb-site-lang')===l,lang);
   await Promise.all([page.waitForURL('**/'+target),page.locator('main a[href="/'+target+'"]').first().click()]);
   await page.waitForFunction(l=>document.documentElement.lang===l&&document.querySelector('select#langToggle')?.value===l&&localStorage.getItem('pmb-site-lang')===l,lang);
   await page.reload({waitUntil:'load'});
   await page.waitForFunction(l=>document.documentElement.lang===l&&document.querySelector('select#langToggle')?.value===l&&localStorage.getItem('pmb-site-lang')===l,lang);
   console.log('PASS blog navigation',lang);
  }
 }finally{await navContext.close()}
 // Test each article for which a complete dictionary has been committed and enabled.
 for(const articlePath of articles){
  const filename=articlePath.replace(/^blog\//,'').replace(/\.html$/,'');
  const catalogPath=join(root,'blog','translations-'+filename+'.js');
  if(!fs.existsSync(catalogPath))continue;
  const sourceHtml=fs.readFileSync(join(root,articlePath),'utf8');
  assert.ok(sourceHtml.includes('/blog/translations-'+filename+'.js'),articlePath+' dictionary not enabled');
  const articleSandbox={window:{}};
  vm.runInNewContext(fs.readFileSync(catalogPath,'utf8'),articleSandbox);
  const catalog=articleSandbox.window.PMBDocTranslations;
  let baseline;
  for(const lang of locales)for(const width of [390,1440]){
   const context=await browser.newContext({viewport:{width,height:900}});
   await context.addInitScript(l=>localStorage.setItem('pmb-site-lang',l),lang);
   const page=await context.newPage();
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.text().includes('[PMB documentation] Missing translations'))errors.push(m.text())});
   try{
    await page.goto('http://127.0.0.1:8765/'+articlePath,{waitUntil:'load'});
    await page.waitForFunction(()=>document.querySelector('select#langToggle')&&document.querySelector('meta[property="og:title"]')?.content===document.title);
    const state=await page.evaluate(()=>{
     const root=document.querySelector('main');
     const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
     const texts=[];
     while(walker.nextNode()){
      const n=walker.currentNode;
      if(n.parentElement.closest('script,style,code,pre,.docSwitch'))continue;
      if(n.nodeValue.trim())texts.push(n.nodeValue.trim());
     }
     return {texts,code:[...root.querySelectorAll('pre,code')].map(e=>e.textContent),title:document.title,description:document.querySelector('meta[name="description"]').content,
      articleLang:root.querySelector('article').lang,lang:document.documentElement.lang,
      attrs:[...root.querySelectorAll('[alt],[title],[aria-label]')].flatMap(e=>['alt','title','aria-label'].map(a=>e.getAttribute(a)).filter(v=>v?.trim())),
      links:[...root.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')),
      anchors:[...root.querySelectorAll('a[href^="#"]')].every(a=>a.hash===''||document.getElementById(a.hash.slice(1))),
      og:document.querySelector('meta[property="og:locale"]').content,
      schema:JSON.parse(document.head.querySelector('script[type="application/ld+json"]').textContent),
      h1:root.querySelector('h1').textContent.trim(),
      overflow:document.documentElement.scrollWidth>innerWidth+2};
    });
    if(lang==='fr'&&width===390)baseline=state;
    assert.ok(baseline,'French baseline unavailable');
    const i=locales.indexOf(lang)-1;
    const tr=s=>i<0?s:catalog[s]?.[i];
    assert.equal(state.lang,lang);assert.equal(state.articleLang,lang);
    assert.deepEqual(state.texts,baseline.texts.map(s=>tr(s)?.trim()),'Article body translation');
    assert.deepEqual(state.attrs,baseline.attrs.map(tr),'Article accessibility attributes');
    assert.deepEqual(state.code,baseline.code,'Technical code and parameter identifiers must not change');
    assert.equal(state.title,tr(baseline.title));assert.equal(state.description,tr(baseline.description));
    assert.deepEqual(state.links,baseline.links,'Article links must not change');
    assert.equal(state.anchors,true);
    assert.equal(state.og,({fr:'fr_FR',en:'en_GB',es:'es_ES',it:'it_IT',pt:'pt_PT',de:'de_DE'})[lang]);
    assert.equal(state.schema.headline,state.h1);assert.equal(state.schema.description,state.description);
    assert.equal(state.schema.inLanguage,lang);
    assert.deepEqual(errors,[]);
    if(state.overflow)console.error('Overflow',await page.evaluate(()=>[...document.querySelectorAll('main *')].map(e=>({tag:e.tagName,cls:String(e.className),right:e.getBoundingClientRect().right})).filter(e=>e.right>innerWidth+2).slice(0,20)));
    assert.equal(state.overflow,false,'Horizontal viewport overflow');
    console.log('PASS blog article',articlePath,lang,width);
   }catch(e){failures.push(articlePath+' '+lang+' '+width+': '+e.message);console.error('FAIL blog article',articlePath,lang,width,e.message)}
   finally{await context.close()}
  }
 }
 }finally{await browser.close()}
 assert.deepEqual(failures,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
