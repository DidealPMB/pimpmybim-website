import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const source=readFileSync(new URL("./account.js",import.meta.url),"utf8");
const html=readFileSync(new URL("./account.html",import.meta.url),"utf8");
const context=vm.createContext({});
vm.runInContext(source.slice(source.indexOf("function passwordChecks"),source.indexOf("// During coordinated rollout")),context);
test("new passwords satisfy each required criterion",()=>{
  for(const value of ["Short1!","abcdefghijkl1!","ABCDEFGHIJK1!","Abcdefghijkl!","Abcdefghijkl1","Abcdefghijk1 ","A1!"+"a".repeat(254)])assert.equal(context.validateNewPassword(value),false,value);
  assert.equal(context.validateNewPassword("Abcdefghij1!"),true);
  assert.equal(context.validateNewPassword("Éléphantbleu1!"),true);
  assert.equal(context.validateNewPassword("A1!"+"a".repeat(253)),true);
});
test("all three new password flows enforce policy",()=>{
  assert.equal((source.match(/!validateNewPassword\(/g)||[]).length,3);
  assert.match(html,/id="registerPasswordConfirm"/);
  assert.match(html,/id="registerTerms" type="checkbox" required/);
  assert.doesNotMatch(html.match(/<input id="loginPassword"[^>]+>/)[0],/minlength/);
});

test("registration sends explicit consent and exact terms version",()=>{
  assert.match(source,/acceptedTerms:true,\s*termsVersion/);
  assert.match(source,/\/api\/account\/terms\/current/);
  assert.match(html,/CGU-2026-12-06/);
});

 test("registration fails closed if terms API is unavailable or mismatched",async()=>{
  const fragment=source.slice(source.indexOf("const displayedTermsVersion="),source.indexOf("function accountSecurityError"));
  const ctx=vm.createContext({accountTr:s=>s,request:async()=>{throw Object.assign(new Error("not found"),{status:404})},get:(obj,key)=>obj[key]});
  vm.runInContext(fragment,ctx);
  await assert.rejects(ctx.registrationTermsVersion(),/not found/);
  ctx.request=async()=>({currentVersion:"other"});
  await assert.rejects(ctx.registrationTermsVersion(),/changé/);
  ctx.request=async()=>({currentVersion:"CGU-2026-12-06"});
  await assert.rejects(ctx.registrationTermsVersion(),err=>err.data.code==="REGISTRATION_FORM_OUTDATED");
  ctx.request=async()=>({currentVersion:"CGU-2026-12-06",registrationSchema:2});
  assert.equal(await ctx.registrationTermsVersion(),"CGU-2026-12-06");
});

test("cached v1 document reloads once without losing the download destination",()=>{
  const fragment=source.slice(source.indexOf("function switchAuth("),source.indexOf("function setAuthStage("));
  const redirects=[],notices=[];
  const location={href:"https://pimpmybim.fr/account?returnTo=downloads&product=revit",replace:path=>redirects.push(path)};
  const ctx=vm.createContext({URL,location,$:()=>null,showNotice:s=>notices.push(s),accountTr:s=>s});
  vm.runInContext(fragment,ctx);
  ctx.switchAuth("register");
  assert.deepEqual(redirects,["/account?returnTo=downloads&product=revit&form=2"]);
  location.href=new URL(redirects[0],location.href).href;
  ctx.switchAuth("register");
  assert.equal(redirects.length,1);
  assert.match(notices[0],/Rechargez/);
});
