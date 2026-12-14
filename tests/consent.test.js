import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import {readFileSync} from "node:fs";
const source=readFileSync(new URL("../consent.js",import.meta.url),"utf8");
const translationsSource=readFileSync(new URL("../translations-ui.js",import.meta.url),"utf8");
const translationsContext=vm.createContext({window:{}});
vm.runInContext(translationsSource,translationsContext);
const translations=translationsContext.window.PMBTranslations;
function setup(choice,locale="fr"){
 const nodes=[],scripts=[],storage=new Map();let reloads=0;
 if(choice!==undefined)storage.set("pmb-analytics-consent-v2",JSON.stringify({analytics:choice,ts:Date.now()}));
 storage.set("pmb-site-lang",locale);
 function element(tag){return {tag,children:[],attributes:{},appendChild(n){this.children.push(n);return n},setAttribute(name,value){this.attributes[name]=value},querySelector(s){return this.children.find(x=>x.className===s.slice(1))||this.controls?.[s]||null},remove(){const i=nodes.indexOf(this);if(i>=0)nodes.splice(i,1)},set innerHTML(value){this._innerHTML=value;this.controls={".accept":{},".necessary":{},".customize":{},".savePrefs":{},"#pmbAnalyticsChoice":{checked:false}}},get innerHTML(){return this._innerHTML||""}}}
 const window={PMBTranslations:translations};const document={readyState:"complete",documentElement:{lang:locale},cookie:"",createElement:element,getElementById:()=>null,querySelector:s=>nodes.find(x=>x.className===s.slice(1))||null,head:{appendChild(n){if(n.src)scripts.push(n.src)}},body:{appendChild:n=>nodes.push(n)}};
 const c=vm.createContext({window,document,navigator:{language:'fr-FR'},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},location:{hostname:"pimpmybim.fr",reload(){reloads++}}});
 Object.defineProperty(c,"gtag",{get:()=>window.gtag});
 vm.runInContext(source,c);
 const count=()=>scripts.filter(s=>s.includes("googletagmanager.com")).length;
 const click=s=>document.querySelector(".pmbCookie").querySelector(s).onclick();
 return {count,click,window,document,reloads:()=>reloads};
}
test("no Analytics script before consent",()=>{const h=setup();assert.equal(h.count(),0);assert.ok(h.document.querySelector(".pmbCookie"))});
test("rejecting Analytics never loads Google tag",()=>{const h=setup();h.click(".necessary");assert.equal(h.count(),0);assert.equal(h.reloads(),0)});
test("accepting Analytics loads Google tag exactly once",()=>{const h=setup();h.click(".accept");assert.equal(h.count(),1);h.document.querySelector(".pmbCookiePrefs").onclick();h.click(".accept");assert.equal(h.count(),1)});
test("stored rejection prevents loading",()=>{assert.equal(setup(false).count(),0)});
test("withdrawing consent disables Analytics and reloads",()=>{const h=setup(true);assert.equal(h.count(),1);h.document.querySelector(".pmbCookiePrefs").onclick();h.click(".necessary");assert.equal(h.window["ga-disable-G-KD5YMHQ4V8"],true);assert.equal(h.reloads(),1)});


test("cookie banner and preference panel are localized in all six languages",()=>{
 const locales=["fr","en","es","it","pt","de"];
 const values={
  fr:{privacy:"Préférences de confidentialité",title:"Vos préférences de confidentialité",essentialOnly:"Nécessaires uniquement",accept:"Accepter tout",customize:"Personnaliser",manage:"Gérer mes préférences cookies"},
  en:{privacy:"Privacy preferences",title:"Your privacy preferences",essentialOnly:"Essential only",accept:"Accept all",customize:"Customize",manage:"Manage cookie preferences"}
 };
 const target=(key,locale)=>locale==="fr"?({"Essential":"Nécessaires","Analytics":"Mesure d’audience","Website operation and saved preferences.":"Fonctionnement du site et mémorisation de votre choix.","Google Analytics 4 — website traffic statistics.":"Google Analytics 4 — statistiques de fréquentation.","Save preferences":"Enregistrer mes choix"})[key]:locale==="en"?key:translations[key][["es","it","pt","de"].indexOf(locale)];
 for(const locale of locales){
  const h=setup(undefined,locale),cookie=h.document.querySelector(".pmbCookie"),prefs=h.document.querySelector(".pmbCookiePrefs");
  const expected=values[locale]||{
   privacy:translations["Privacy preferences"][["es","it","pt","de"].indexOf(locale)],
   title:translations["Your privacy preferences"][["es","it","pt","de"].indexOf(locale)],
   essentialOnly:translations["Essential only"][["es","it","pt","de"].indexOf(locale)],
   accept:translations["Accept all"][["es","it","pt","de"].indexOf(locale)],
   customize:translations["Customize"][["es","it","pt","de"].indexOf(locale)],
   manage:translations["Manage cookie preferences"][["es","it","pt","de"].indexOf(locale)]
  };
  assert.equal(cookie.attributes["aria-label"],expected.privacy,locale+" dialog accessible name");
  for(const label of [expected.title,expected.essentialOnly,expected.accept,expected.customize])assert.ok(cookie.innerHTML.includes(label),locale+" banner label: "+label);
  assert.equal(prefs.attributes["aria-label"],expected.manage,locale+" preferences button accessible name");
  h.click(".customize");
  const panel=cookie.children.find(node=>node.className==="pmbCookiePanel");
  assert.ok(panel,locale+" preferences panel exists");
  for(const key of ["Essential","Analytics","Website operation and saved preferences.","Google Analytics 4 — website traffic statistics.","Save preferences"])assert.ok(panel.innerHTML.includes(target(key,locale)),locale+" panel translation: "+key);
 }
});
