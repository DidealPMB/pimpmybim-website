import {test} from "node:test";
import assert from "node:assert/strict";
import {onRequest} from "./functions/api/account/[[path]].js";

function context(path, method="POST", env={}, headers={}){
  return {params:{path:path.split("/")},env:{PMB_WEBSITE_PROXY_TOKEN:"test-secret",...env},request:new Request("https://pimpmybim.fr/api/account/"+path,{method,headers:{"CF-Connecting-IP":"192.0.2.10",...headers},...(method==="POST"?{body:"{}"}:{})})};
}
test("registration is blocked by default without contacting upstream",async()=>{
  for(const path of ["register","REGISTER","register/"]){
    const res=await onRequest(context(path));
    assert.equal(res.status,503);
    assert.equal((await res.json()).code,"REGISTRATION_TEMPORARILY_DISABLED");
    assert.equal(res.headers.get("Cache-Control"),"no-store");
  }
});
test("proxy preserves login and strips untrusted headers, retains Retry-After",async t=>{
  const mock=t.mock.method(globalThis,"fetch",async(url,init)=>{
    assert.equal(url.origin,"https://license.pimpmybim.fr");
    assert.equal(init.headers.get("X-Real-IP"),null);
    assert.equal(init.headers.get("X-PMB-Client-IP"),"192.0.2.10");
    assert.equal(init.headers.get("X-PMB-Proxy-Token"),"test-secret");
    assert.equal(init.headers.get("X-Forwarded-For"),null);
    assert.equal(init.headers.get("CF-Connecting-IP"),null);
    assert.equal(init.headers.get("Authorization"),"Bearer example");
    assert.equal(init.headers.get("Cookie"),null);
    return new Response("{}",{status:429,headers:{"Retry-After":"59"}});
  });
  const res=await onRequest(context("login","POST",{},{"X-Real-IP":"203.0.113.1","X-Forwarded-For":"203.0.113.2","Authorization":"Bearer example","Cookie":"test=1","X-PMB-Client-IP":"203.0.113.99","X-PMB-Proxy-Token":"forged"}));
  assert.equal(mock.mock.callCount(),1);
  assert.equal(res.status,429);
  assert.equal(res.headers.get("Retry-After"),"59");
  assert.equal(res.headers.get("Cache-Control"),"no-store");
});
test("missing or ambiguous client IP is rejected",async()=>{
  for(const ip of ["","192.0.2.10, 192.0.2.11"]){
    const res=await onRequest(context("login","POST",{},{"CF-Connecting-IP":ip}));
    assert.equal(res.status,400);
  }
});
test("explicit enable allows registration and forwards body",async t=>{
  const mock=t.mock.method(globalThis,"fetch",async(url,init)=>{
    assert.equal(url.pathname,"/api/account/register");
    assert.equal(await new Response(init.body).text(),"{}");
    return new Response("{}",{status:200});
  });
  assert.equal((await onRequest(context("register","POST",{ACCOUNT_REGISTRATION_ENABLED:"true"}))).status,200);
  assert.equal(mock.mock.callCount(),1);
});

test("missing shared secret fails closed",async t=>{
  const mock=t.mock.method(globalThis,"fetch",async()=>{throw new Error("unexpected fetch")});
  const res=await onRequest(context("login","POST",{PMB_WEBSITE_PROXY_TOKEN:""}));
  assert.equal(res.status,503);
  assert.equal(mock.mock.callCount(),0);
});
