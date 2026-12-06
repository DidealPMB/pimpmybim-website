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
