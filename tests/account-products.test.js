import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import {readFileSync} from "node:fs";
const s=readFileSync(new URL("../account.js",import.meta.url),"utf8");
const part=s.slice(s.indexOf("function renderLicenseSummaries("),s.indexOf("async function authenticate("));
function setup(licenses){
 const nodes=new Map();const rendered=[];
 function el(){return {children:[],textContent:"",append(...x){this.children.push(...x)},replaceChildren(){this.children=[]}}}
 const $=id=>{if(!nodes.has(id))nodes.set(id,el());return nodes.get(id)};
 const c=vm.createContext({accountTr:s=>s,$,document:{createElement:el},productNames:new Map([["PMB-PLATFORM","IFC"],["PMB-REVIT","Revit"]]),get:(o,...keys)=>keys.map(k=>o?.[k]).find(v=>v!==undefined)??null,planLabel:(code,name,product)=>product+" "+code,formatDate:x=>x,clearNotice(){},activeProfile:async()=>({licenses}),renderDashboard:(...a)=>rendered.push(a),AbortController,setTimeout,clearTimeout,authorized:async path=>{assert.equal(path,"/api/account/devices");return []}});
 vm.runInContext(part,c);
 return {c,$,rendered};
}
const license=(productCode,planCode,status="Active")=>({productCode,planCode,status,activeActivations:1,maxActivations:2});
test("multiproduct summary lists every returned license",()=>{const h=setup([]);h.c.renderLicenseSummaries({licenses:[license("PMB-PLATFORM","PRO"),license("PMB-REVIT","PREMIUM"),license("PMB-REVIT","PRO","Expired")]});const groups=h.$("productLicenseList").children;assert.equal(groups.length,2);assert.equal(groups[0].children.length,2);assert.equal(groups[1].children.length,3);assert.equal(groups[1].children[2].children[1].textContent,"Expirée")});
test("highest active plan selected rather than expired plan",async()=>{const h=setup([license("PMB-PLATFORM","PRO"),license("PMB-PLATFORM","OWNER","Expired"),license("PMB-PLATFORM","PREMIUM")]);await h.c.loadDashboard();assert.equal(h.rendered[0][1].planCode,"PREMIUM")});
test("Revit-only account retains product identity",async()=>{const h=setup([license("PMB-REVIT","PRO")]);await h.c.loadDashboard();assert.equal(h.rendered[0][1].productCode,"PMB-REVIT")});
test("account without assigned licenses receives explicit free account display",async()=>{const h=setup([]);await h.c.loadDashboard();assert.equal(h.$("planName").textContent,"Compte gratuit");assert.equal(h.rendered[0][1],null)});
