import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source=readFileSync(new URL("../account.js",import.meta.url),"utf8");
const extract=(start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)+start.length));
const get=(obj,...keys)=>keys.map(key=>obj?.[key]).find(value=>value!==undefined)??null;

function devicesLoader(authorized){
  return vm.runInNewContext(extract("async function loadAccountDevices()","async function loadDashboard()")+"\nloadAccountDevices",{authorized,AbortController,setTimeout,clearTimeout});
}

test("devices use the authenticated read-only endpoint and preserve API compatibility",async()=>{
  const expected=[{machineName:"PC 1",isActive:true}];
  const loader=devicesLoader(async(path,options)=>{
    assert.equal(path,"/api/account/devices");
    assert.equal(options.method,undefined);
    assert.equal(options.cache,"no-store");
    return expected;
  });
  assert.equal(await loader(),expected);
  assert.equal(await devicesLoader(async()=>[])().then(result=>result.length),0);
  assert.equal(await devicesLoader(async()=>{throw Object.assign(new Error("not deployed"),{status:404})})(),null);
  assert.equal(await devicesLoader(async()=>{throw new Error("offline")})(),null);
  assert.equal(await devicesLoader(async()=>({message:"unexpected response"}))(),null);
});

function node(){
  return {children:[],textContent:"",className:"",setAttribute(){},append(...children){this.children.push(...children)},appendChild(child){this.children.push(child)},set innerHTML(value){this.children=[]}};
}
function render(devices){
  const root=node(),badge=node();
  const context={document:{createElement:node},$:id=>id==="deviceList"?root:badge,get,accountTr:s=>s,formatDate:s=>s,productNames:new Map([["PMB-PLATFORM","PMB IFC Platform"],["PMB-REVIT","PMB Revit Plugin"]])};
  vm.runInNewContext(extract("function renderDevices(devices)","function profileName(")+"\nrenderDevices(data)",{...context,data:devices});
  return {root,badge};
}
const texts=node=>[node.textContent,...node.children.flatMap(texts)].filter(Boolean);
test("empty activations are distinct from an unavailable endpoint",()=>{
  assert.ok(texts(render([]).root).includes("Aucun appareil à afficher."));
  assert.ok(texts(render(null).root).includes("Détail des appareils indisponible"));
  assert.equal(render(null).badge.textContent,"—");
});
test("IFC and Revit activations display their product, name and state as text",()=>{
  const {root,badge}=render([
    {machineName:"<PC>",productCode:"PMB-PLATFORM",planCode:"BETA",isActive:true,activatedAtUtc:"2026-12-16"},
    {MachineName:"Revit PC",ProductCode:"PMB-REVIT",PlanCode:"PRO",IsActive:false,DeactivatedAtUtc:"2026-12-15"}
  ]);
  assert.equal(root.children.length,2);
  assert.ok(texts(root).includes("<PC>"));
  assert.ok(texts(root).includes("PMB IFC Platform"));
  assert.ok(texts(root).includes("PMB Revit Plugin"));
  assert.ok(texts(root).includes("Actif"));
  assert.ok(texts(root).includes("Inactif"));
  assert.equal(badge.textContent,"1 activation active");
});

test("dashboard forwards devices for licensed, free and legacy profiles",async()=>{
  const devices=[{machineName:"PC",isActive:true}];
  for(const profile of [{licenses:[{productCode:"PMB-PLATFORM",planCode:"BETA",status:"Active"}]},{licenses:[]},{}]){
    const renders=[];
    const context={clearNotice(){},activeProfile:async()=>profile,get,loadAccountDevices:async()=>devices,renderDashboard:(...args)=>renders.push(args),accountTr:s=>s,$:()=>node(),authorized:async()=>({}),isMachineIdRequired:()=>false,showNotice(){}};
    const load=vm.runInNewContext(extract("async function loadDashboard()","async function authenticate(")+"\nloadDashboard",context);
    await load();
    assert.equal(renders.length,1);
    assert.equal(renders[0][2],devices);
  }
});
