import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const source=readFileSync(new URL("./account.js",import.meta.url),"utf8");
const start=source.indexOf("async function handleVerificationLink(){");
const end=source.indexOf("async function handlePasswordResetLink(){");
const handler=source.slice(start,end);
function setup(search,request){
  const elements=new Map();
  const $=id=>{
    if(!elements.has(id))elements.set(id,{disabled:false,events:{},addEventListener(name,fn){this.events[name]=fn},focus(){}});
    return elements.get(id);
  };
  const stages=[],notices=[],urls=[];
  const context={accountTr:s=>s,URLSearchParams,location:{search,pathname:"/account",hash:""},history:{replaceState(...args){urls.push(args[2])}},saveSession(){},showGuest(){},setAuthStage:s=>stages.push(s),$,clearNotice(){},setBusy(){},authView:{},showNotice:(...args)=>notices.push(args),request};
  vm.createContext(context);
  vm.runInContext(handler,context);
  return {run:()=>context.handleVerificationLink(),$,stages,notices,urls,submit:()=>$("verifyEmailForm").events.submit({preventDefault(){}})};
}
test("loading verification URL does not send request; explicit submit sends once",async()=>{
  let calls=0,resolve;
  const h=setup("?verify=test-token",(path,options)=>{
    calls++;assert.equal(path,"/api/account/email/verify");assert.equal(options.method,"POST");assert.equal(JSON.parse(options.body).token,"test-token");
    return new Promise(r=>resolve=r);
  });
  assert.equal(await h.run(),true);
  assert.equal(calls,0);assert.deepEqual(h.urls,["/account"]);assert.deepEqual(h.stages,["verify"]);
  const first=h.submit();await h.submit();assert.equal(calls,1);
  resolve({message:"OK"});await first;await h.submit();
  assert.equal(calls,1);assert.deepEqual(h.stages,["verify","login"]);
});
test("empty or absent token cannot send",async()=>{
  const empty=setup("?verify=",()=>assert.fail("unexpected request"));
  assert.equal(await empty.run(),true);assert.equal(empty.$("confirmVerificationButton").disabled,true);
  const absent=setup("",()=>assert.fail("unexpected request"));
  assert.equal(await absent.run(),false);
});
test("failure permits retry and leaving prevents later submission",async()=>{
  let calls=0;
  const h=setup("?verify=test-token",async()=>{calls++;throw Error("expired")});
  await h.run();await h.submit();assert.equal(h.$("confirmVerificationButton").disabled,false);
  assert.equal(h.notices.at(-1)[1],"error");
  h.$("backToLoginFromVerify").events.click();await h.submit();assert.equal(calls,1);
});
