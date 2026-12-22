import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = f => readFileSync(new URL('../'+f, import.meta.url), 'utf8');
const dictionary = JSON.parse(read('marketing-i18n.js').match(/const copy = (\{[\s\S]*?\n\});/)[1]);
for(const page of ['index.html','ifc.html','revit.html','demo.html','ifc-it.html']) test(`${page} has localizable content and usable media`,()=>{
 const html=read(page);
 for(const [,key] of html.matchAll(/data-copy(?:-content|-aria)?="([^"]+)"/g)) { assert.ok(dictionary[key],`Missing ${key}`);assert.equal(dictionary[key].length,6);assert.ok(dictionary[key].every(x=>typeof x==='string'&&x.trim())); }
 assert.equal([...html.matchAll(/<h1(?:\s[^>]*)?>/g)].length,1);
 assert.doesNotMatch(html,/<video[^>]*autoplay/);
 for(const [,url] of html.matchAll(/href="\/(ifc\.html|revit\.html|ifc-it\.html|demo\.html|downloads\.html|docs-app\.html|docs\.html)(?:#[^"]*)?"/g)) assert.ok(read(url));
});
test('homepage retains all historic section anchors and IFC leads the portfolio',()=>{
 const html=read('index.html');for(const id of ['top','products','ifc','revit','pricing']) assert.match(html,new RegExp(`id="${id}"`));
 assert.ok(html.indexOf('id="ifc"')<html.indexOf('id="revit"'));assert.match(html,/href="\/downloads\.html#ifc"/);assert.match(html,/class="productStage mk-brand-stage"/);assert.match(html,/assets\/icons\/marketing\/logo.webp/);assert.match(read('ifc.html'),/PMB-IFC-DEMO.mp4/);
});

test('IFC module cards lead to real documentation sections and use PMB artwork',()=>{
 const docs=read('docs-app.html');
 for(const page of ['index.html','ifc.html']){
  const html=read(page);
  assert.doesNotMatch(html,/mk-step-number|mk-module-symbol/);
  const links=[...html.matchAll(/<a class="mk-module" href="\/docs-app\.html#([^"]+)">/g)];
  assert.equal(links.length,6);
  for(const [,anchor] of links) assert.match(docs,new RegExp('id="'+anchor+'"'));
  assert.equal([...html.matchAll(/class="mk-module-icon"/g)].length,6);
 }
});

test('the homepage retains the animated identity and a dedicated wide IFC demo player',()=>{
 const html=read('index.html');
 assert.match(html,/class="productStage mk-brand-stage"/);
 assert.match(html,/href="#ifc-demo"/);
 const section=html.match(/<section[^>]*id="ifc-demo"[^>]*>[\s\S]*?<\/section>/)?.[0];
 assert.ok(section);
 assert.match(section,/class="mk-media mk-media-wide"/);
 assert.match(section,/<video controls playsinline/);
 assert.match(section,/\/assets\/videos\/PMB-IFC-DEMO\.mp4/);
 assert.ok(html.indexOf('id="ifc"')<html.indexOf('id="ifc-demo"'));
 assert.ok(html.indexOf('id="ifc-demo"')<html.indexOf('id="pricing"'));
});
