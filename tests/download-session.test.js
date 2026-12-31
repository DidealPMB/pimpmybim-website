import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import {readFileSync} from "node:fs";
const source=readFileSync(new URL("../ifc-downloads.js",import.meta.url),"utf8");
function setup(session,fetch,search="",hash=""){
 const storage=new Map(session?[["pmb-account-web-session-v1",JSON.stringify(session)]]:[]);
 const redirects=[],downloads=[],elements=new Map();
 function element(id){if(!elements.has(id))elements.set(id,{style:{},hidden:false,attrs:{},textContent:"",removeAttribute(k){delete this.attrs[k];if(k==="href")delete this.href},setAttribute(k,v){this.attrs[k]=v},querySelector(){return this.anchor??={}}});return elements.get(id)}
 const c=vm.createContext({URLSearchParams,URL,setTimeout:fn=>fn(),fetch,Event,localStorage:{getItem:k=>k==='pmb-site-lang'?'fr':null},location:{search,hash,replace:x=>redirects.push(x),assign:x=>downloads.push(x)},sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},window:{addEventListener(){},dispatchEvent(){}},document:{createElement:()=>({click(){downloads.push(this.download)}}),getElementById:element}});
 vm.runInContext(source,c);
 return {c,redirects,downloads,element,storage};
}
const token={accessToken:"example",refreshToken:"refresh"};
const active={status:"Active",emailVerified:true};
const revitBeta={...active,licenses:[{productCode:"PMB-REVIT",status:"Active",isBetaAccess:true}]};
const revitRelease={commercialName:"PMB Revit Plugin — Beta 01",version:"1.1.0-beta.38",compatibility:"Revit 2023–2027",downloadUrl:"https://download.pimpmybim.fr/revit/beta/1.1.0-beta.38/PMB-Revit-Plugin-Beta-01-Setup.exe",sha256:"43b603dd691a5f5baadfea242c9e27872b3d31b9023aa36c7c429dee7f47add2"};
test("anonymous visitor redirected with requested version preserved",async()=>{
 const h=setup(null,()=>assert.fail("anonymous fetch"),"?version=1.0.0-beta.2");
 await h.c.bootDownloads();assert.deepEqual(h.redirects,["/account.html?returnTo=downloads&version=1.0.0-beta.2"]);assert.equal(h.element("downloadContent").hidden,true);
});
test("Revit selection survives the login redirect",async()=>{
 const h=setup(null,()=>assert.fail("anonymous fetch"),"","#revit");
 await h.c.bootDownloads();
 assert.deepEqual(h.redirects,["/account.html?returnTo=downloads&product=revit"]);
});
test("disabled or unverified profiles cannot download",async()=>{
 for(const profile of [{status:"Disabled",emailVerified:true},{status:"Active",emailVerified:false},null,{}]){
  const h=setup(token,async()=>Response.json(profile));assert.equal(await h.c.requireSession(),false);assert.equal(h.storage.size,0);
 }
});
test("verified active profile accepted",async()=>{
 const h=setup(token,async()=>Response.json(active));assert.equal(await h.c.requireSession(),true);assert.equal(h.redirects.length,0);
});
test("expired access token refreshes and revalidates profile",async()=>{
 let n=0;const h=setup(token,async(url,opts)=>{
  n++;if(n===1)return new Response(null,{status:401});
  if(n===2){assert.equal(url,"/api/account/token/refresh");return Response.json({accessToken:"new",refreshToken:"new-refresh"})}
  assert.equal(opts.headers.Authorization,"Bearer new");return Response.json(active);
 });
 assert.equal(await h.c.checkSession(),true);assert.equal(n,3);
});
test("unavailable account service does not reveal downloads",async()=>{
 const h=setup(token,async()=>new Response(null,{status:503}));await h.c.bootDownloads();assert.equal(h.element("downloadContent").hidden,true);assert.equal(h.redirects.length,0);
});
test("release click rechecks account before redirecting to approved installer",async()=>{
 const version="1.0.0-beta.3",url="https://download.pimpmybim.fr/beta/PMB-IFC-Platform-Setup-"+version+".exe";
 let profiles=0;const h=setup(token,async(path)=>path==="/api/account/me"?Response.json(++profiles===1?active:{status:"Disabled",emailVerified:true}):Response.json({channel:"beta",version,downloadUrl:url}));
 await h.c.bootDownloads();assert.equal(h.element("downloadContent").hidden,false);
 await h.element("ifcReleaseLink").onclick({preventDefault(){}});assert.equal(h.downloads.length,0);assert.equal(h.redirects.length,1);
});
test("invalid installer URL is never enabled",async()=>{
 const h=setup(token,async(path)=>path==="/api/account/me"?Response.json(active):Response.json({channel:"beta",version:"1.0.0-beta.3",downloadUrl:"https://example.test/a.exe"}));
 await h.c.bootDownloads();assert.equal(h.element("ifcReleaseLink").attrs["aria-disabled"],"true");assert.equal(h.element("ifcReleaseLink").href,undefined);
});
test("active PMB Revit beta account can download the validated universal installer",async()=>{
 const h=setup(token,async(path)=>{
  if(path==="/api/download?product=revit&version="+revitRelease.version)return new Response(new Uint8Array([1]),{headers:{"Content-Type":"application/octet-stream"}});
  if(path==="/api/account/me")return Response.json(revitBeta);
  if(path==="/api/updates/revit-latest")return Response.json(revitRelease);
  return Response.json({channel:"beta",version:"1.0.0-beta.3",downloadUrl:"https://download.pimpmybim.fr/beta/PMB-IFC-Platform-Setup-1.0.0-beta.3.exe"});
 });
 await h.c.bootDownloads();
 assert.equal(h.element("revitReleaseLink").attrs["aria-disabled"],undefined);
 assert.equal(h.element("revitReleaseSha").textContent,revitRelease.sha256);
 await h.element("revitReleaseLink").onclick({preventDefault(){}});
 assert.deepEqual(h.downloads,["PMB-Revit-Plugin-Beta-01-Setup.exe"]);
});
test("verified Free account cannot download the Revit beta installer",async()=>{
 const free={...active,licenses:[]};
 const h=setup(token,async(path)=>path==="/api/account/me"?Response.json(free):path==="/api/updates/revit-latest"?Response.json(revitRelease):Response.json({channel:"beta",version:"1.0.0-beta.3",downloadUrl:"https://download.pimpmybim.fr/beta/PMB-IFC-Platform-Setup-1.0.0-beta.3.exe"}));
 await h.c.bootDownloads();
 assert.equal(h.element("revitReleaseLink").attrs["aria-disabled"],"true");
 assert.equal(h.downloads.length,0);
});
