import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import {readFileSync} from "node:fs";
const source=readFileSync(new URL("../consent.js",import.meta.url),"utf8");
function setup(choice){
 const nodes=[],scripts=[],storage=new Map();let reloads=0;
 if(choice!==undefined)storage.set("pmb-analytics-consent-v2",JSON.stringify({analytics:choice,ts:Date.now()}));
 function element(tag){return {tag,children:[],appendChild(n){this.children.push(n);return n},setAttribute(){},querySelector(s){return this.children.find(x=>x.className===s.slice(1))||this.controls?.[s]||null},remove(){const i=nodes.indexOf(this);if(i>=0)nodes.splice(i,1)},set innerHTML(value){this.controls={".accept":{},".necessary":{},".customize":{}}}}}
 const window={};const document={readyState:"complete",cookie:"",createElement:element,getElementById:()=>null,querySelector:s=>nodes.find(x=>x.className===s.slice(1))||null,head:{appendChild(n){if(n.src)scripts.push(n.src)}},body:{appendChild:n=>nodes.push(n)}};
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
