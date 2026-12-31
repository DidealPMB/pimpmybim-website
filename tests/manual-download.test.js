import test from "node:test";
import assert from "node:assert/strict";
import { onRequest } from "../functions/api/download.js";
import guard from "../cloudflare/distribution.js";

const origin = "https://download.pimpmybim.fr";
const version = "1.0.0-beta.0";
const active = {status:"Active",emailVerified:true};
const license = {productCode:"PMB-REVIT",status:"Active",isBetaAccess:true};
const ifc = "/beta/PMB-IFC-Platform-Setup-" + version + ".exe";
const revit = "/revit/beta/" + version + "/PMB-Revit-Plugin-Beta-01-Setup.exe";

async function download(t, profile, product = "ifc", requested = version) {
  const keys = [];
  const mock = t.mock.method(globalThis, "fetch", async (url, init) => {
    if (String(url) === "https://license.pimpmybim.fr/api/account/me") {
      assert.equal(init.headers.get("authorization"), "Bearer example");
      return Response.json(profile);
    }
    const plugin = product === "revit";
    assert.equal(url, origin + (plugin ? "/revit/beta/installer/latest.json" : "/beta/latest.json"));
    assert.equal(init.headers, undefined);
    return Response.json({channel:"beta",version,downloadUrl:origin+(plugin?revit:ifc),
      sha256:"ff".repeat(32),size:3,commercialName:"PMB Revit Plugin — Beta 01",compatibility:"Revit 2023–2027"});
  });
  const headers = {"CF-Connecting-IP":"192.0.2.1"};
  if (profile) headers.Authorization = "Bearer example";
  const request = new Request("https://pimpmybim.fr/api/download?product="+product+"&version="+requested,{headers});
  const response = await onRequest({request, env:{ PMB_WEBSITE_PROXY_TOKEN:"test",
    MANUAL_INSTALLERS:{get:async key=>{keys.push(key);return {size:3,body:"exe"}}}
  }});
  mock.mock.restore();
  assert.match(response.headers.get("cache-control"), /no-store/);
  if (!response.ok) assert.deepEqual(keys, []);
  else {
    assert.equal(await response.text(), "exe");
    assert.deepEqual(keys, [(product==="revit"?revit:ifc).slice(1)]);
  }
  return response.status;
}

test("manual route authenticates before reading any installer", async t => {
  assert.equal(await download(t,null),401);
  assert.equal(await download(t,{...active,emailVerified:false}),403);
  assert.equal(await download(t,{...active,status:"Disabled"}),403);
  assert.equal(await download(t,active,"ifc","../../private"),400);
  assert.equal(await download(t,active,"ifc","9.9.9"),404);
  assert.equal(await download(t,active),200);
});
test("Revit installer requires active product-specific beta rights", async t => {
  for (const change of [{status:"Expired"},{productCode:"PMB-PLATFORM"},{isBetaAccess:false}]) {
    assert.equal(await download(t,{...active,licenses:[{...license,...change}]},"revit"),403);
  }
  assert.equal(await download(t,active,"revit"),403);
  assert.equal(await download(t,{...active,licenses:[license]},"revit"),200);
});
test("distribution blocks direct binaries while retaining legacy updates only when configured", async t => {
  t.mock.method(globalThis,"fetch",async()=>new Response("public"));
  const get = async (path,legacy="true") => (await guard.fetch(new Request(origin+path),{LEGACY_IFC_UPDATES:legacy})).status;
  assert.equal(await get(revit+"?download=1"),403);
  assert.equal(await get(revit.replace("PMB","%50MB")),403);
  assert.equal(await get(ifc,"false"),403);
  assert.equal(await get(ifc),200);
  assert.equal(await get(ifc,""),200);
  assert.equal(await get("/beta/latest.json"),200);
  assert.equal(await get("/revit/beta/installer/latest.json"),200);
  assert.equal(await get("/revit/beta/update.zip"),200);
});
