import assert from "node:assert/strict";
import test from "node:test";
import { onRequestGet as latest } from "../functions/api/updates/latest.js";
import { onRequestGet as history } from "../functions/api/updates/history.js";
import { onRequestGet as revitLatest } from "../functions/api/updates/revit-latest.js";
import { onRequestGet as config } from "../functions/account-config.js";
import { onRequest as account } from "../functions/api/account/[[path]].js";

const origin="https://pimpmybim.fr";
const distribution="https://download.pimpmybim.fr";
const version="1.0.0-beta.3";
const release={channel:"beta",version,downloadUrl:distribution+"/beta/PMB-IFC-Platform-Setup-"+version+".exe",sha256:"AB".repeat(32),releaseNotes:"Beta",publishedAtUtc:"2026-12-03T00:00:00Z"};
const req=(path,init)=>new Request(origin+path,init);
test("Pages latest preserves the desktop update contract",async t=>{
  t.mock.method(globalThis,"fetch",async url=>{assert.equal(url,distribution+"/beta/latest.json");return Response.json(release)});
  const res=await latest({request:req("/api/updates/latest?channel=beta")});
  assert.equal(res.status,200);assert.equal(res.headers.get("cache-control"),"no-store");
  assert.deepEqual(await res.json(),{...release,sha256:release.sha256.toLowerCase(),mandatory:false});
});
test("Pages latest rejects unsupported channel without network",async t=>{
  t.mock.method(globalThis,"fetch",()=>{throw new Error("unexpected fetch")});
  assert.equal((await latest({request:req("/api/updates/latest?channel=invalid")})).status,400);
});
test("Pages latest rejects external installer URLs and invalid hashes",async t=>{
  for(const invalid of [{...release,downloadUrl:"https://example.test/a.exe"},{...release,sha256:"bad"}]){
    const mock=t.mock.method(globalThis,"fetch",async()=>Response.json(invalid));
    assert.equal((await latest({request:req("/api/updates/latest?channel=beta")})).status,502);
    mock.mock.restore();
  }
});
test("Pages latest preserves missing feed status",async t=>{
  t.mock.method(globalThis,"fetch",async()=>new Response(null,{status:404}));
  assert.equal((await latest({request:req("/api/updates/latest?channel=beta")})).status,404);
});
test("Pages exposes only the validated Revit Beta 01 manifest",async t=>{
  const revitRelease={
    channel:"beta",commercialName:"PMB Revit Plugin — Beta 01",version:"1.1.0-beta.38",compatibility:"Revit 2023–2027",
    downloadUrl:distribution+"/revit/beta/1.1.0-beta.38/PMB-Revit-Plugin-Beta-01-Setup.exe",
    sha256:"43b603dd691a5f5baadfea242c9e27872b3d31b9023aa36c7c429dee7f47add2",size:9069244,
    compiledProfiles:["Revit 2023 / net48","Revit 2027 / net10"],validatedHosts:["Revit 2023"]
  };
  t.mock.method(globalThis,"fetch",async url=>{assert.equal(url,distribution+"/revit/beta/installer/latest.json");return Response.json(revitRelease)});
  const res=await revitLatest();
  assert.equal(res.status,200);assert.equal(res.headers.get("cache-control"),"no-store");
  const body=await res.json();assert.equal(body.downloadUrl,revitRelease.downloadUrl);assert.equal(body.sha256,revitRelease.sha256);
});
test("Pages rejects an invalid Revit installer URL",async t=>{
  t.mock.method(globalThis,"fetch",async()=>Response.json({
    channel:"beta",commercialName:"PMB Revit Plugin — Beta 01",version:"1.1.0-beta.38",compatibility:"Revit 2023–2027",
    downloadUrl:"https://example.test/setup.exe",sha256:"ab".repeat(32),size:1
  }));
  assert.equal((await revitLatest()).status,502);
});
test("Pages history uses latest and lists only existing installers",async t=>{
  t.mock.method(globalThis,"fetch",async(url,options)=>{
    if(url.endsWith("/latest.json"))return Response.json(release);
    assert.equal(options.method,"HEAD");
    return url.endsWith("beta.2.exe")?new Response(null,{headers:{"content-length":"123","content-type":"application/octet-stream"}}):new Response(null,{status:404});
  });
  const res=await history({request:req("/api/updates/history")});
  assert.equal(res.status,200);
  assert.deepEqual((await res.json()).releases.map(x=>x.version),[version,"1.0.0-beta.2"]);
});
test("Pages account config only exposes public site key",async()=>{
  const res=await config({env:{TURNSTILE_SITE_KEY:" public-key ",TURNSTILE_SECRET_KEY:"private-key"}});
  const body=await res.text();
  assert.match(body,/public-key/);assert.doesNotMatch(body,/private-key/);
  assert.equal(res.headers.get("cache-control"),"no-store");
});
test("Pages account proxy preserves bearer and upstream status",async t=>{
  t.mock.method(globalThis,"fetch",async(url,init)=>{
    assert.equal(String(url),"https://license.pimpmybim.fr/api/account/me");
    assert.equal(init.headers.get("authorization"),"Bearer example");
    assert.equal(init.headers.get("X-PMB-Client-IP"),"192.0.2.10");
    assert.equal(init.headers.get("X-PMB-Proxy-Token"),"test-secret");
    return Response.json({status:"Disabled"});
  });
  const res=await account({request:req("/api/account/me",{headers:{Authorization:"Bearer example","CF-Connecting-IP":"192.0.2.10"}}),params:{path:["me"]},env:{PMB_WEBSITE_PROXY_TOKEN:"test-secret"}});
  assert.equal(res.status,200);assert.equal(res.headers.get("cache-control"),"no-store");assert.equal((await res.json()).status,"Disabled");
});
test("Pages account proxy reports upstream unavailable",async t=>{
  t.mock.method(globalThis,"fetch",async()=>{throw new Error("offline")});
  const res=await account({request:req("/api/account/me",{headers:{"CF-Connecting-IP":"192.0.2.10"}}),params:{path:["me"]},env:{PMB_WEBSITE_PROXY_TOKEN:"test-secret"}});
  assert.equal(res.status,502);assert.equal((await res.json()).code,"ACCOUNT_PROXY_UNAVAILABLE");
});
