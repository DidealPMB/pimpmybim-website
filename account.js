(()=>{"use strict";
const API="";
const SESSION_KEY="pmb-account-web-session-v1";
let turnstileWidgetId=null;
let turnstileToken="";
let turnstileAction="";
let turnstileLoadPromise=null;
let passwordResetToken="";
const $=id=>document.getElementById(id);
const authView=$("authView"),dashboardView=$("dashboardView"),guestHero=$("guestHero"),notice=$("accountNotice");
let session=loadSession();
const returnToDownloads=new URLSearchParams(location.search).get("returnTo")==="downloads";
const requestedDownloadVersion=new URLSearchParams(location.search).get("version");
const downloadsReturnUrl="/downloads.html"+(requestedDownloadVersion&&/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(requestedDownloadVersion)?"?version="+encodeURIComponent(requestedDownloadVersion):"");
let currentPlanCode="";
let billingCycle="monthly";

function loadSession(){try{return JSON.parse(sessionStorage.getItem(SESSION_KEY)||"null")}catch{return null}}
function saveSession(value){session=value;if(value)sessionStorage.setItem(SESSION_KEY,JSON.stringify(value));else sessionStorage.removeItem(SESSION_KEY);window.dispatchEvent(new Event("pmb:account-session-change"))}
function token(){return session?.accessToken||session?.AccessToken||""}
function refreshToken(){return session?.refreshToken||session?.RefreshToken||""}
function get(obj,...keys){for(const k of keys){if(obj&&obj[k]!==undefined)return obj[k]}return null}
function showNotice(message,type=""){notice.textContent=message;notice.className="accountNotice"+(type?" "+type:"");notice.hidden=false}
function clearNotice(){notice.hidden=true;notice.textContent="";notice.className="accountNotice"}
function setBusy(el,busy){el?.classList.toggle("accountBusy",busy)}
function loadTurnstile(){
  const siteKey=window.PMB_ACCOUNT_CONFIG?.turnstileSiteKey||"";
  if(!siteKey)return Promise.reject(new Error("La protection anti-robot du site n'est pas encore configurée."));
  if(window.turnstile)return Promise.resolve();
  if(!turnstileLoadPromise){
    turnstileLoadPromise=new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async=true;script.defer=true;
      script.onload=()=>window.turnstile?resolve():reject(new Error("Cloudflare Turnstile n'a pas pu démarrer."));
      script.onerror=()=>reject(new Error("Le service anti-robot Cloudflare est inaccessible."));
      document.head.appendChild(script)
    })
  }
  return turnstileLoadPromise
}
function setTurnstileMode(mode){
  turnstileAction=mode;turnstileToken="";
  const section=$("turnstileSection");
  if(!section)return;
  section.hidden=!mode;
  if(!mode){
    if(window.turnstile&&turnstileWidgetId!==null)window.turnstile.reset(turnstileWidgetId);
    return
  }
  $("turnstileHelp").textContent=mode==="register"
    ?"Confirmez que vous êtes une personne pour créer votre compte."
    :mode==="password-reset"
      ?"Confirmez que vous êtes une personne pour recevoir un lien de réinitialisation."
      :"Confirmez que vous êtes une personne pour demander un nouveau lien.";
  loadTurnstile().then(()=>{
    if(turnstileWidgetId!==null){window.turnstile.reset(turnstileWidgetId);return}
    turnstileWidgetId=window.turnstile.render("#turnstileWidget",{
      sitekey:window.PMB_ACCOUNT_CONFIG.turnstileSiteKey,
      callback:value=>{turnstileToken=value},
      "expired-callback":()=>{turnstileToken=""},
      "error-callback":()=>{turnstileToken="";showNotice("La vérification anti-robot a échoué. Réessayez.","error")}
    })
  }).catch(error=>showNotice(accountSecurityError(error),"error"))
}
function currentTurnstileToken(){
  return window.turnstile&&turnstileWidgetId!==null
    ?window.turnstile.getResponse(turnstileWidgetId)
    :turnstileToken
}
function resetTurnstile(){
  turnstileToken="";
  if(window.turnstile&&turnstileWidgetId!==null)window.turnstile.reset(turnstileWidgetId)
}
function showGuest(){guestHero.hidden=false;authView.hidden=false;dashboardView.hidden=true}
function showAccount(){guestHero.hidden=true;authView.hidden=true;dashboardView.hidden=false}
async function parseResponse(res){const text=await res.text();if(!text)return null;try{return JSON.parse(text)}catch{return {message:text}}}
async function request(path,options={}){
  const headers={"Accept":"application/json",...(options.body?{"Content-Type":"application/json"}:{}),...(options.headers||{})};
  const res=await fetch(API+path,{...options,headers});
  const data=await parseResponse(res);
  if(!res.ok){const err=new Error(get(data,"message","Message","title","Title")||("Erreur HTTP "+res.status));err.status=res.status;err.data=data;err.retryAfter=res.headers.get("Retry-After");throw err}
  return data;
}
async function authorized(path,options={}){
  const run=()=>request(path,{...options,headers:{...(options.headers||{}),"Authorization":"Bearer "+token()}});
  try{return await run()}catch(err){
    if(err.status!==401||!refreshToken())throw err;
    const fresh=await request("/api/account/token/refresh",{method:"POST",body:JSON.stringify({refreshToken:refreshToken()})});
    saveSession(fresh);
    return run();
  }
}
async function activeProfile(){
  const profile=await authorized("/api/account/me");
  if(String(get(profile,"status","Status")||"").toLowerCase()!=="active" || get(profile,"emailVerified","EmailVerified")!==true){
    saveSession(null);showGuest();throw new Error("Compte désactivé ou adresse e-mail non vérifiée.");
  }
  return profile;
}
function formatDate(value){if(!value)return"—";const d=new Date(value);return Number.isNaN(d.getTime())?"—":new Intl.DateTimeFormat("fr-FR",{day:"2-digit",month:"2-digit",year:"numeric"}).format(d)}
function formatDateTime(value){if(!value)return"—";const d=new Date(value);return Number.isNaN(d.getTime())?"—":new Intl.DateTimeFormat("fr-FR",{day:"2-digit",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(d)}
async function manageAccountSessions(revokeOthers=false){
  const run=()=>request("/api/account/sessions/manage",{
    method:"POST",
    headers:{"Authorization":"Bearer "+token()},
    body:JSON.stringify({refreshToken:refreshToken(),revokeOthers})
  });
  try{return await run()}catch(err){
    if(err.status!==401||!refreshToken())throw err;
    const fresh=await request("/api/account/token/refresh",{method:"POST",body:JSON.stringify({refreshToken:refreshToken()})});
    saveSession(fresh);
    return run()
  }
}
function renderOtherSessions(snapshot){
  const sessions=get(snapshot,"otherSessions","OtherSessions")||[];
  const list=$("otherSessionsList");list.innerHTML="";
  $("sessionsSummary").textContent=sessions.length
    ?sessions.length+" autre"+(sessions.length>1?"s":"")+" session"+(sessions.length>1?"s":"")+" active"+(sessions.length>1?"s":"")+". Votre session actuelle est conservée."
    :"Aucune autre session active. Votre session actuelle est conservée.";
  $("revokeOtherSessionsButton").disabled=sessions.length===0;
  sessions.forEach(item=>{
    const row=document.createElement("div");row.className="accountDevice";
    const info=document.createElement("div");
    const title=document.createElement("strong");
    title.textContent="Connexion du "+formatDateTime(get(item,"createdAtUtc","CreatedAtUtc"));
    const meta=document.createElement("div");meta.className="accountDeviceMeta";
    const expires=document.createElement("span");expires.textContent="Expire le "+formatDateTime(get(item,"expiresAtUtc","ExpiresAtUtc"));
    meta.append(expires);info.append(title,meta);
    const status=document.createElement("span");status.className="accountDeviceStatus active";status.textContent="Active";
    row.append(info,status);list.appendChild(row)
  })
}
function planLabel(code,name,product){if(product==="PMB-REVIT")return name||("Revit "+(code||"Free"));const c=String(code||"FREE").toUpperCase();if(c==="PREMIUM")return"IFC Pro";if(c==="PRO")return"IFC Control";if(c==="FREE")return"IFC Viewer";if(c==="TRIAL")return"IFC Trial";if(c==="OWNER"||c==="PROMAX")return"PMB Owner";return name||("PMB "+c)}
function projectLimitText(value){return value===null||value===undefined?"Non renseigné":String(value)}
function initials(name){const parts=String(name||"P").trim().split(/\s+/).filter(Boolean);return (parts[0]?.[0]||"P")+(parts.length>1?(parts.at(-1)?.[0]||""):"")}
const featureCatalog = {
  "PMB-PLATFORM": [
    [
      "PROJECTS",
      "Projets IFC",
      "ifc/02-Projet IFC.png"
    ],
    [
      "MODEL_MANAGEMENT",
      "Gestion des maquettes",
      "ifc/02-Projet IFC.png"
    ],
    [
      "VIEWER",
      "Visionneuse IFC",
      "ifc/03-Viewer.png"
    ],
    [
      "BCF_MANAGER",
      "Gestionnaire BCF",
      "ifc/04-BCF.png"
    ],
    [
      "BIM_AUDIT",
      "Contrôles BIM",
      "ifc/05-Contrôle.png"
    ],
    [
      "ADVANCED_COORDINATION",
      "Coordination avancée",
      "ifc/05-Contrôle.png"
    ],
    [
      "MODEL_COMPARISON",
      "Comparaison de maquettes",
      "ifc/03-Viewer.png"
    ],
    [
      "QUANTITIES",
      "Quantités et nomenclatures",
      "ifc/06-Nomenclatures.png"
    ],
    [
      "PLANNING",
      "Planification",
      "ifc/07-Planification.png"
    ],
    [
      "REPORTING",
      "Rapports",
      "ifc/01-Tableau de bord.png"
    ],
    [
      "REPORT_CUSTOMIZATION",
      "Personnalisation des rapports"
    ],
    [
      "INTERFACE_CUSTOMIZATION",
      "Personnalisation de l’interface"
    ],
    [
      "VIEWER_CUSTOMIZATION",
      "Personnalisation de la visionneuse",
      "ifc/03-Viewer.png"
    ],
    [
      "IFC_TOOLS",
      "Outils IFC",
      "ifc/optimizer.svg"
    ],
    [
      "DATA_MANAGER_IFC",
      "Data Manager IFC",
      "ifc/data-manager.svg"
    ],
    [
      "ADMINISTRATION",
      "Administration"
    ]
  ],
  "PMB-REVIT": [
    [
      "BCF_MANAGER",
      "Gestionnaire BCF",
      "PMB_PimpMyBCF_32x32.png"
    ],
    [
      "PARAM_FILL_RATE",
      "Remplissage des paramètres",
      "PMB_ParameterFillRate_32x32_v2.png"
    ],
    [
      "ACTIVITY_TRACKER",
      "Activity Tracker",
      "PMB_ActivityTracker_32x32.png"
    ],
    [
      "LEVELS_MANAGER",
      "Level Manager",
      "PMB_LevelsManager_32x32.png"
    ],
    [
      "CONSTRAINTS",
      "Contraintes"
    ],
    [
      "ADVANCED_SELECTION",
      "Sélection avancée",
      "PMB_AdvancedSelection_32x32.png"
    ],
    [
      "INFORMATION",
      "Informations",
      "PMB_Icon_Informations_32x32.png"
    ],
    [
      "SETTINGS",
      "Paramètres",
      "PMB_Icon_Settings_32x32.png"
    ],
    [
      "BIM_HEALTH",
      "BIM Health",
      "PMB_BimHealth_32x32.png"
    ],
    [
      "MODEL_INSIGHTS",
      "Model Insight",
      "PMB_ModelInsight_32x32.png"
    ],
    [
      "DELIVERABLES",
      "Livrables"
    ],
    [
      "FAMILY_CLEANER",
      "Family Cleaner",
      "PMB_FamilyCleaner_32x32.png"
    ],
    [
      "FAMILY_RENAMER",
      "Family Renamer",
      "PMB_FamilyRenamer_32x32.png"
    ],
    [
      "LINKS_MANAGER",
      "Gestionnaire de liens",
      "PMB_LinksManager_32x32.png"
    ],
    [
      "IFC_CLASSIFICATION",
      "Classification IFC",
      "PMB_PimpMyIFC_32x32.png"
    ],
    [
      "COORDINATES",
      "Coordonnées",
      "PMB_Coordinates_32x32.png"
    ],
    [
      "ROOMS_MANAGER",
      "Room Manager",
      "PMB_RoomsManager_32x32.png"
    ],
    [
      "VIEWS_MANAGER",
      "View Manager",
      "PMB_ViewManager_32x32.png"
    ],
    [
      "SHEETS_MANAGER",
      "Sheet Manager",
      "PMB_SheetsManager_32x32.png"
    ],
    [
      "WORKSET_MANAGER",
      "Workset Manager",
      "PMB_WorksetManager_32x32.png"
    ],
    [
      "TRANSFER_SINGLE",
      "Transfert simple",
      "PMB_TransferSingle_32x32.png"
    ],
    [
      "PARAM_MAPPING",
      "Mapping des paramètres",
      "PMB_ParameterMapping_32x32.png"
    ],
    [
      "PMB_LIVE",
      "PMB Live",
      "PMB_Live_32x32.png"
    ],
    [
      "BULK_FAMILY_SAVE",
      "Enregistrement des familles",
      "PMB_Familysave_32x32.png"
    ],
    [
      "SHARED_PARAMS",
      "Paramètres partagés",
      "PMB_SharedParams_32x32.png"
    ],
    [
      "PARAM_MANAGER",
      "Parameter Manager",
      "PMB_ParameterManager_32x32.png"
    ],
    [
      "DATA_MANAGER",
      "Data Manager Excel",
      "PMB_DataManager_32x32.png"
    ],
    [
      "MICRO_IMPLANTATION",
      "Microimplantation",
      "PMB_MicroImplantation_32x32.png"
    ],
    [
      "ROOM_HATCH",
      "Hachures des pièces",
      "PMB_RoomHatchPro_32x32.png"
    ],
    [
      "CODIFICATION",
      "Codification Manager",
      "PMB_CodificationManager_32x32.png"
    ],
    [
      "PUBLISHER",
      "Publisher"
    ]
  ]
};
const productNames = new Map([
  ["PMB-PLATFORM", "PMB IFC Platform"],
  ["PMB-REVIT", "PMB Revit Plugin"],
]);

function renderFeatures(profile, entitlement){
  const root=$("featureList");
  root.replaceChildren();
  const licenses=get(profile,"licenses","Licenses");
  const products=new Map();
  const sources=Array.isArray(licenses)&&licenses.length
    ? licenses.filter(license=>license.status==="Active")
    : entitlement?.licenseActive&&entitlement.productCode ? [entitlement] : [];

  for(const {productCode,features} of sources){
    if(!productNames.has(productCode)||!Array.isArray(features))continue;
    if(!products.has(productCode))products.set(productCode,new Set());
    for(const code of features)products.get(productCode).add(code);
  }

  for(const [productCode,features] of products){
    const modules=featureCatalog[productCode].filter(([code])=>features.has(code));
    if(!modules.length)continue;
    const section=document.createElement("section");
    section.className="accountProduct";
    const heading=document.createElement("h4");
    const logo=document.createElement("img");
    logo.src="/assets/Logo_avec%20transparence.png";
    logo.alt="";
    heading.append(logo,productNames.get(productCode));
    const list=document.createElement("ul");
    for(const [,name,icon] of modules){
      const item=document.createElement("li");
      if(icon){
        const image=document.createElement("img");
        image.src="/assets/icons/"+icon.split("/").map(encodeURIComponent).join("/");
        image.alt="";
        image.loading="lazy";
        item.append(image);
      }
      item.append(name);
      list.append(item);
    }
    section.append(heading,list);
    root.append(section);
  }

  if(!root.childElementCount){
    const message=document.createElement("p");
    message.className="accountMuted";
    message.textContent=Array.isArray(licenses)
      ? "Aucun module actif à afficher pour ce compte."
      : "Le détail des fonctionnalités est indisponible.";
    root.append(message);
  }
}
function renderDevices(devices){
  const root=$("deviceList");root.innerHTML="";
  const list=Array.isArray(devices)?devices:[];
  if(!list.length){root.innerHTML='<div class="accountDeviceEmpty"><span class="accountDeviceEmptyIcon" aria-hidden="true">⌘</span><strong>Détail des appareils indisponible</strong><span>Le détail des appareils n’est pas encore accessible dans le portail. Consultez le compteur d’activations de votre licence.</span></div>';return}
  list.forEach(device=>{
    const active=Boolean(get(device,"isActive","IsActive"));
    const name=get(device,"machineName","MachineName")||"Appareil sans nom";
    const plan=get(device,"planCode","PlanCode")||"—";
    const activated=get(device,"activatedAtUtc","ActivatedAtUtc");
    const deactivated=get(device,"deactivatedAtUtc","DeactivatedAtUtc");
    const row=document.createElement("div");row.className="accountDevice";
    const info=document.createElement("div");
    const title=document.createElement("strong");title.textContent=name;
    const meta=document.createElement("div");meta.className="accountDeviceMeta";
    const planMeta=document.createElement("span");planMeta.textContent="Plan "+plan;
    const dateMeta=document.createElement("span");dateMeta.textContent=active?"Activé le "+formatDate(activated):"Désactivé le "+formatDate(deactivated);
    meta.append(planMeta,dateMeta);info.append(title,meta);
    const status=document.createElement("span");status.className="accountDeviceStatus "+(active?"active":"inactive");status.textContent=active?"Actif":"Inactif";
    row.append(info,status);root.appendChild(row)
  })
}
function profileName(profile){return get(profile,"displayName","DisplayName","name","Name")||"Utilisateur PMB"}
function profileEmail(profile){return get(profile,"email","Email")||""}
function renderDashboard(profile,ent,devices){
  const code=get(ent,"planCode","PlanCode")||"";
  currentPlanCode=String(code).toUpperCase();
  const name=get(ent,"planName","PlanName");
  const limits=get(ent,"limits","Limits")||{};
  const acts=get(ent,"activations","Activations")||{};
  const active=get(acts,"active","Active"),max=get(acts,"max","Max");
  const expires=get(ent,"expiresAtUtc","ExpiresAtUtc");
  const licenseActive=get(ent,"licenseActive","LicenseActive");
  const licenseStatus=get(ent,"licenseStatus","LicenseStatus")||"ACTIVE";
  const display=profileName(profile),email=profileEmail(profile);
  const disabled=String(get(profile,"status","Status")||"").toLowerCase()!=="active";
  const detailsAvailable=Boolean(ent);
  const isSummary=ent?.isAccountSummary===true;
  $("welcomeTitle").textContent="Bonjour "+display;
  $("sidebarName").textContent=display;
  $("sidebarEmail").textContent=email;
  $("accountAvatar").textContent=initials(display).toUpperCase();
  $("profileName").textContent=display;
  $("profileEmail").textContent=email||"—";
  $("profileStatus").textContent=disabled?"Désactivé":"Actif";
  $("profileStatusBadge").textContent=disabled?"Désactivé":"Compte actif";
  $("planName").textContent=detailsAvailable?planLabel(code,name,ent?.productCode):"Indisponible";
  $("licenseStatus").textContent=detailsAvailable?(licenseActive===false&&currentPlanCode!=="FREE"?"Licence inactive":String(licenseStatus)):"Droits liés à un appareil";
  $("projectLimit").textContent=detailsAvailable&&!isSummary?projectLimitText(get(limits,"maxProjects","MaxProjects")):"Indisponible";
  $("activationCount").textContent=detailsAvailable&&active!==null&&max!==null?String(active)+" / "+String(max):"Indisponible";
  $("activationBadge").textContent=detailsAvailable&&active!==null&&max!==null?String(active)+" / "+String(max)+" activations":"Indisponible";
  $("expiresAt").textContent=detailsAvailable?(expires?formatDate(expires):"Aucune"):"Indisponible";
  $("expiryCaption").textContent=detailsAvailable?(expires?"date d'expiration":"aucune expiration"):"Détails liés à l'appareil";
  document.querySelectorAll(".accountStat").forEach(card=>card.classList.toggle("isUnavailable",!detailsAvailable));
  renderLicenseSummaries(profile);
  renderFeatures(profile,ent);
  renderDevices(devices);
  renderPlanState();
  showAccount()
}
function isMachineIdRequired(error){
  const errors=get(error?.data,"errors","Errors")||{};
  return Object.keys(errors).some(key=>key.toLowerCase()==="machineid")
}
function renderLicenseSummaries(profile){
  const root=$("productLicenseList");if(!root)return;
  root.replaceChildren();
  const licenses=get(profile,"licenses","Licenses");
  for(const [productCode,name] of productNames){
    const section=document.createElement("section");section.className="accountProduct";
    const title=document.createElement("h4");title.textContent=name;section.append(title);
    const rows=Array.isArray(licenses)?licenses.filter(item=>item.productCode===productCode):[];
    if(!rows.length){
      const p=document.createElement("p");p.className="accountMuted";
      p.textContent=Array.isArray(licenses)?"Aucune licence nominative attribuée. Le socle gratuit dépend du produit.":"Informations indisponibles.";
      section.append(p);
    }
    for(const license of rows){
      const row=document.createElement("div");row.className="accountLicenseSummary";
      const label=document.createElement("strong");
      label.textContent=license.isBetaAccess?"Bêta privée":planLabel(license.planCode,license.planName,productCode);
      const details=document.createElement("span");
      details.textContent=({Active:"Active",Expired:"Expirée",Revoked:"Révoquée"})[license.status]||license.status||"Statut inconnu";
      const count=document.createElement("small");
      count.textContent="Activations : "+(license.activeActivations??"—")+" / "+(license.maxActivations??"—")+" · Expiration : "+(license.expiresAtUtc?formatDate(license.expiresAtUtc):"Aucune");
      row.append(label,details,count);section.append(row);
    }
    root.append(section);
  }
}
async function loadDashboard(){
  clearNotice();
  const profile=await activeProfile();
  const licenses=get(profile,"licenses","Licenses");
  if(Array.isArray(licenses)&&licenses.length){
    const platform=licenses.filter(item=>item.productCode==="PMB-PLATFORM");
    const candidates=platform.length?platform:licenses;
    const ranks={FREE:0,PRO:1,PREMIUM:2,TRIAL_3D:2,BETA:3,OWNER:4,PROMAX:4};
    const active=candidates.filter(item=>item.status==="Active");
    const license=(active.length?active:candidates).slice().sort((a,b)=>(ranks[b.planCode]??-1)-(ranks[a.planCode]??-1))[0];
    renderDashboard(profile,{
      isAccountSummary:true,
      planCode:license.planCode,
      productCode:license.productCode,
      planName:license.isBetaAccess?"PMB Bêta":license.planName,
      licenseStatus:({Active:"Licence active",Expired:"Licence expirée",Revoked:"Licence révoquée"})[license.status]||license.status,
      expiresAtUtc:license.expiresAtUtc,
      activations:{active:license.activeActivations,max:license.maxActivations}
    },[]);
    return true;
  }
  if(Array.isArray(licenses)&&!licenses.length){renderDashboard(profile,null,[]);$("planName").textContent="Compte gratuit";$("licenseStatus").textContent="Aucune licence nominative";return true;}
  let ent=null;
  try{ent=await authorized("/api/account/entitlements")}
  catch(error){if(!isMachineIdRequired(error))throw error}
  renderDashboard(profile,ent,[]);
  if(!ent)showNotice("Les détails de cette licence ne sont pas disponibles sur le portail.","info");
  return Boolean(ent)
}
async function authenticate(path,payload){
  const data=await request(path,{method:"POST",body:JSON.stringify(payload)});
  saveSession(data);
  if(returnToDownloads){await activeProfile();location.replace(downloadsReturnUrl);return;}
  await loadDashboard()
}
function switchAuth(mode){
  const login=mode==="login";
  $("loginForm").hidden=!login;
  $("registerForm").hidden=login;
  $("showLogin").classList.toggle("active",login);
  $("showRegister").classList.toggle("active",!login);
  $("showLogin").setAttribute("aria-selected",String(login));
  $("showRegister").setAttribute("aria-selected",String(!login));
  $("authTitle").textContent=login?"Connexion":"Créer un compte";
  $("authSubtitle").textContent=login?"Retrouvez vos licences, appareils et droits PMB.":"Créez votre compte PMB Free en quelques secondes.";
  if(login)$("resendVerificationButton").hidden=true;
  setTurnstileMode(login?"":"register")
}
function setAuthStage(stage){
  const modes=["login","register","forgot","reset","verify"];
  modes.forEach(mode=>{const form=$(mode==="login"?"loginForm":mode==="register"?"registerForm":mode==="forgot"?"forgotPasswordForm":mode==="verify"?"verifyEmailForm":"resetPasswordForm");if(form)form.hidden=mode!==stage});
  $("authTabs").hidden=stage==="forgot"||stage==="reset"||stage==="verify";
  if(stage==="login"||stage==="register")switchAuth(stage);
  else setTurnstileMode(stage==="forgot"?"password-reset":"")
}
function activatePanel(name){
  document.querySelectorAll(".accountMenuItem").forEach(btn=>btn.classList.toggle("active",btn.dataset.section===name));
  document.querySelectorAll(".accountPanel").forEach(panel=>panel.classList.toggle("active",panel.dataset.panel===name));
  if(innerWidth<1000)document.querySelector(".accountContent")?.scrollIntoView({behavior:"smooth",block:"start"})
}
function renderPlanState(){
  document.querySelectorAll(".accountPlan").forEach(card=>{
    const code=card.dataset.plan,current=code===currentPlanCode;
    card.classList.toggle("current",current);
    const badge=card.querySelector(".accountPlanCurrent");if(badge)badge.hidden=!current;
    const button=card.querySelector(".choosePlanButton");
    if(button){button.disabled=true;button.textContent=current?"Plan actuel":"Offre bientôt disponible"}
  })
}
function renderBillingCycle(){
  $("billingMonthly")?.classList.toggle("active",billingCycle==="monthly");
  $("billingYearly")?.classList.toggle("active",billingCycle==="yearly");
  document.querySelectorAll(".accountPlanPrice [data-monthly][data-yearly]").forEach(el=>{el.textContent=el.dataset[billingCycle]||el.textContent})
}
function choosePlan(plan){
  const status=$("planChoiceStatus"),label=plan==="PRO"?"IFC Control":plan==="PREMIUM"?"IFC Pro":"IFC Viewer",cycle=billingCycle==="yearly"?"annuel":"mensuel";
  localStorage.setItem("pmb-account-plan-intent-v1",JSON.stringify({plan,billingCycle,selectedAt:new Date().toISOString()}));
  status.hidden=false;status.className="planChoiceStatus success";
  status.textContent=plan==="FREE"
    ?"Choix enregistré : "+label+". Le changement réel sera connecté au système d'abonnement."
    :"Choix enregistré : "+label+" ("+cycle+"). Le paiement n'est pas encore branché : votre plan actuel reste inchangé."
}
$("showLogin")?.addEventListener("click",()=>switchAuth("login"));
$("showRegister")?.addEventListener("click",()=>switchAuth("register"));
$("forgotPasswordButton")?.addEventListener("click",()=>{
  $("forgotEmail").value=$("loginEmail").value.trim();
  clearNotice();setAuthStage("forgot");$("forgotEmail").focus()
});
$("forgotPasswordForm")?.addEventListener("submit",async e=>{
  e.preventDefault();clearNotice();
  const captchaToken=currentTurnstileToken();
  if(!captchaToken){
    setTurnstileMode("password-reset");
    showNotice("Complétez la vérification anti-robot avant de demander le lien.","error");
    return
  }
  setBusy(authView,true);
  try{
    const result=await request("/api/account/password/forgot",{
      method:"POST",
      body:JSON.stringify({email:$("forgotEmail").value.trim(),turnstileToken:captchaToken})
    });
    showNotice(result.message||"Si un compte correspond à cette adresse, un lien de réinitialisation a été envoyé.","success");
    resetTurnstile()
  }catch(err){showNotice(accountSecurityError(err),"error");resetTurnstile()}
  finally{setBusy(authView,false)}
});

// Client-side guidance only: the API must enforce the same policy.
const displayedTermsVersion="CGU-2026-12-06";
function passwordChecks(value){
  return [value.length>=12,value.length<=256,/\p{Lu}/u.test(value),/\p{Ll}/u.test(value),/\p{Nd}/u.test(value),value.split("").some(character=>!/[\p{L}\p{Nd}\p{White_Space}]/u.test(character))];
}
function validateNewPassword(value){
  return passwordChecks(value).every(Boolean);
}

// During coordinated rollout only, the old API does not expose this endpoint.
// Fall back solely on 404 and only to the exact document displayed by the site.
async function registrationTermsVersion(){
  let current;
  try{current=await request("/api/account/terms/current",{cache:"no-store"})}
  catch(err){if(err.status===404)return displayedTermsVersion;throw err}
  if(get(current,"currentVersion","CurrentVersion")!==displayedTermsVersion){
    throw new Error("Les conditions d’utilisation ont changé. Rechargez la page ou réessayez ultérieurement.");
  }
  return displayedTermsVersion;
}
function accountSecurityError(err){
  const code=get(err.data,"code","Code");
  if(err.status===429){
    const seconds=Number(err.retryAfter);
    return "Trop de tentatives de connexion. "+(Number.isFinite(seconds)&&seconds>0?"Réessayez dans "+Math.ceil(seconds)+" seconde(s).":"Réessayez dans quelques instants.");
  }
  if(code==="PASSWORD_TOO_COMMON"||code==="PASSWORD_COMPROMISED")return "Ce mot de passe est trop courant ou figure dans une fuite connue. Choisissez-en un autre.";
  if(code==="PASSWORD_CHECK_UNAVAILABLE"||err.status===503)return "Le service de vérification est temporairement indisponible. Réessayez ultérieurement.";
  if(code==="PASSWORD_POLICY_VIOLATION")return "Le mot de passe ne respecte pas les critères indiqués.";
  const errors=get(err.data,"errors","Errors")||{};
  if(code==="TERMS_NOT_ACCEPTED"||code==="TERMS_VERSION_INVALID"||Object.keys(errors).some(key=>/^(acceptedTerms|termsVersion)$/i.test(key)))return "Les conditions d’utilisation doivent être acceptées dans leur version actuelle. Rechargez la page.";
  if(Object.keys(errors).some(key=>/^(password|newPassword)$/i.test(key)))return "Le mot de passe ne respecte pas les critères indiqués.";
  return err.message;
}

function setupPasswordGuidance(){
  const labels=["12 caractères minimum","256 caractères maximum","Une majuscule","Une minuscule","Un chiffre","Un caractère spécial"];
  for(const id of ["registerPassword","resetPassword","newPassword"]){
    const input=$(id);
    if(!input)continue;
    const label=input.parentElement;
    const panel=document.createElement("div");
    panel.className="passwordGuidance";
    panel.id=id+"Rules";
    const meter=document.createElement("div");
    meter.className="passwordMeter";
    meter.setAttribute("aria-hidden","true");
    const bar=document.createElement("span");
    meter.append(bar);
    panel.append(meter);
    const list=document.createElement("ul");
    const rows=labels.map(text=>{const li=document.createElement("li");li.textContent=text;list.append(li);return li});
    panel.append(list);
    const status=document.createElement("p");
    status.className="authHint";
    status.setAttribute("aria-live","polite");
    panel.append(status);
    input.setAttribute("aria-describedby",panel.id);
    label.after(panel);
    const toggle=document.createElement("button");
    toggle.type="button";toggle.className="authTextButton passwordToggle";
    toggle.textContent="Afficher le mot de passe";toggle.setAttribute("aria-controls",id);
    toggle.addEventListener("click",()=>{const show=input.type==="password";input.type=show?"text":"password";toggle.textContent=show?"Masquer le mot de passe":"Afficher le mot de passe"});
    label.append(toggle);
    const update=()=>{const checks=passwordChecks(input.value);const count=checks.filter(Boolean).length;rows.forEach((row,i)=>{row.classList.toggle("valid",checks[i]);row.textContent=(checks[i]?"✓ ":"○ ")+labels[i]});bar.style.width=(100*count/checks.length)+"%";status.textContent=validateNewPassword(input.value)?"Critères respectés.":"Critères : "+count+"/"+checks.length;};
    input.addEventListener("input",update);
    input.form?.addEventListener("reset",()=>queueMicrotask(()=>{input.type="password";toggle.textContent="Afficher le mot de passe";update()}));
    update();
  }
}
setupPasswordGuidance();

$("resetPasswordForm")?.addEventListener("submit",async e=>{
  e.preventDefault();clearNotice();
  const password=$("resetPassword").value;
  if(!validateNewPassword(password)){showNotice("Le mot de passe ne respecte pas les critères indiqués.","error");return}
  if(password!==$("resetPasswordConfirm").value){
    showNotice("Les deux mots de passe ne correspondent pas.","error");return
  }
  if(!passwordResetToken){
    showNotice("Ce lien de réinitialisation est absent ou a expiré. Demandez-en un nouveau.","error");return
  }
  setBusy(authView,true);
  try{
    await request("/api/account/password/reset",{
      method:"POST",
      body:JSON.stringify({token:passwordResetToken,newPassword:password})
    });
    passwordResetToken="";saveSession(null);$("resetPasswordForm").reset();
    setAuthStage("login");
    showNotice("Votre mot de passe a été modifié. Vous pouvez vous connecter.","success")
  }catch(err){showNotice(accountSecurityError(err),"error")}
  finally{setBusy(authView,false)}
});
$("backToLoginFromForgot")?.addEventListener("click",()=>{clearNotice();switchAuth("login")});
$("backToLoginFromReset")?.addEventListener("click",()=>{passwordResetToken="";history.replaceState(null,"",location.pathname+location.hash);clearNotice();switchAuth("login")});
$("loginForm")?.addEventListener("submit",async e=>{
  e.preventDefault();clearNotice();setBusy(authView,true);
  try{await authenticate("/api/account/login",{email:$("loginEmail").value.trim(),password:$("loginPassword").value})}
  catch(err){
    const code=get(err.data,"code","Code");
    if(err.status===403&&code==="EMAIL_NOT_VERIFIED"){
      $("resendVerificationButton").hidden=false;
      showNotice("Cette adresse n'est pas encore vérifiée. Consultez votre boîte mail ou demandez un nouveau lien.","error")
    }else showNotice(err.status===401?"Email ou mot de passe incorrect.":accountSecurityError(err),"error")
  }
  finally{setBusy(authView,false)}
});
$("registerForm")?.addEventListener("submit",async e=>{
  e.preventDefault();clearNotice();
  const password=$("registerPassword").value;
  if(!validateNewPassword(password)){showNotice("Le mot de passe ne respecte pas les critères indiqués.","error");return}
  if(password!==$("registerPasswordConfirm").value){showNotice("Les deux mots de passe ne correspondent pas.","error");return}
  if(!$("registerTerms").checked){showNotice("Vous devez accepter les conditions générales d’utilisation.","error");return}
  const captchaToken=currentTurnstileToken();
  if(!captchaToken){
    setTurnstileMode("register");
    showNotice("Complétez la vérification anti-robot avant de créer votre compte.","error");
    return
  }
  setBusy(authView,true);
  try{
    const termsVersion=await registrationTermsVersion();
    const result=await request("/api/account/register",{
      method:"POST",
      body:JSON.stringify({
        displayName:$("registerName").value.trim(),
        email:$("registerEmail").value.trim(),
        password,
        turnstileToken:captchaToken,
        acceptedTerms:true,
        termsVersion
      })
    });
    $("registerForm").reset();saveSession(null);switchAuth("login");
    showNotice(result.message||"Si cette adresse peut être vérifiée, un lien vient d'être envoyé. Consultez votre boîte mail.","success")
  }catch(err){showNotice(accountSecurityError(err),"error");resetTurnstile()}
  finally{setBusy(authView,false)}
});
$("resendVerificationButton")?.addEventListener("click",async()=>{
  clearNotice();
  const email=$("loginEmail").value.trim();
  if(!email){showNotice("Saisissez votre adresse e-mail dans le champ de connexion.","error");$("loginEmail").focus();return}
  if(turnstileAction!=="resend"){
    setTurnstileMode("resend");
    showNotice("Complétez la vérification anti-robot, puis cliquez à nouveau sur « Renvoyer le lien ».","");
    return
  }
  const captchaToken=currentTurnstileToken();
  if(!captchaToken){showNotice("Complétez la vérification anti-robot avant de demander un nouveau lien.","error");return}
  setBusy(authView,true);
  try{
    const result=await request("/api/account/email/resend",{
      method:"POST",
      body:JSON.stringify({email,turnstileToken:captchaToken})
    });
    showNotice(result.message||"Si cette adresse peut être vérifiée, un lien vient d'être envoyé.","success");
    resetTurnstile()
  }catch(err){showNotice(accountSecurityError(err),"error");resetTurnstile()}
  finally{setBusy(authView,false)}
});
$("showChangePasswordForm")?.addEventListener("click",()=>{
  clearNotice();
  $("changePasswordForm").hidden=false;
  $("currentPassword").focus()
});
$("cancelChangePassword")?.addEventListener("click",()=>{
  $("changePasswordForm").reset();
  $("changePasswordForm").hidden=true;
  clearNotice()
});
$("changePasswordForm")?.addEventListener("submit",async e=>{
  e.preventDefault();clearNotice();
  const currentPassword=$("currentPassword").value;
  const newPassword=$("newPassword").value;
  if(!validateNewPassword(newPassword)){showNotice("Le mot de passe ne respecte pas les critères indiqués.","error");return}
  if(newPassword!==$("confirmNewPassword").value){
    showNotice("Les deux nouveaux mots de passe ne correspondent pas.","error");return
  }
  if(newPassword===currentPassword){
    showNotice("Choisissez un mot de passe différent de l’actuel.","error");return
  }
  setBusy(dashboardView,true);
  try{
    await authorized("/api/account/password/change",{
      method:"POST",
      body:JSON.stringify({currentPassword,newPassword})
    });
    const email=$("sidebarEmail").textContent.trim();
    $("changePasswordForm").reset();
    $("changePasswordForm").hidden=true;
    saveSession(null);showGuest();switchAuth("login");
    $("loginEmail").value=email;
    $("loginPassword").value="";
    showNotice("Mot de passe modifié. Reconnectez-vous avec votre nouveau mot de passe.","success")
  }catch(error){showNotice(accountSecurityError(error),"error")}
  finally{setBusy(dashboardView,false)}
});
$("manageSessionsButton")?.addEventListener("click",async()=>{
  $("sessionsManager").hidden=false;
  $("sessionsSummary").textContent="Chargement des sessions…";
  $("otherSessionsList").innerHTML="";
  $("revokeOtherSessionsButton").disabled=true;
  setBusy(dashboardView,true);clearNotice();
  try{renderOtherSessions(await manageAccountSessions(false))}
  catch(error){showNotice(accountSecurityError(error),"error")}
  finally{setBusy(dashboardView,false)}
});
$("revokeOtherSessionsButton")?.addEventListener("click",async()=>{
  if(!window.confirm("Révoquer les jetons des autres sessions ? Votre session actuelle restera active. Les sessions révoquées perdront leur accès au prochain renouvellement ; un jeton d’accès déjà délivré reste valable jusqu’à son expiration."))return;
  setBusy(dashboardView,true);clearNotice();
  try{
    const result=await manageAccountSessions(true);
    renderOtherSessions(result);
    const count=get(result,"revokedCount","RevokedCount")||0;
    showNotice(count
      ?"Les jetons de renouvellement de "+count+" autre"+(count>1?"s":"")+" session"+(count>1?"s":"")+" ont été révoqués."
      :"Aucune autre session active à déconnecter.","success")
  }catch(error){showNotice(accountSecurityError(error),"error")}
  finally{setBusy(dashboardView,false)}
});
document.querySelectorAll(".accountMenuItem").forEach(btn=>btn.addEventListener("click",()=>activatePanel(btn.dataset.section)));
$("refreshAccount")?.addEventListener("click",async()=>{
  setBusy(dashboardView,true);clearNotice();
  try{if(await loadDashboard())showNotice("Compte et droits actualisés.","success")}
  catch(err){showNotice(accountSecurityError(err),"error")}
  finally{setBusy(dashboardView,false)}
});
$("logoutButton")?.addEventListener("click",async()=>{
  const rt=refreshToken();
  try{if(token()&&rt)await authorized("/api/account/logout",{method:"POST",body:JSON.stringify({refreshToken:rt})})}catch{}
  saveSession(null);clearNotice();switchAuth("login");showGuest();showNotice("Vous êtes déconnecté.","success")
});
$("billingMonthly")?.addEventListener("click",()=>{billingCycle="monthly";renderBillingCycle()});
$("billingYearly")?.addEventListener("click",()=>{billingCycle="yearly";renderBillingCycle()});

renderBillingCycle();switchAuth("login");

async function handleVerificationLink(){
  const params=new URLSearchParams(location.search);
  let verificationToken=params.get("verify");
  if(verificationToken===null)return false;
  history.replaceState(null,"",location.pathname+location.hash);
  saveSession(null);showGuest();setAuthStage("verify");
  $("authTitle").textContent="Confirmez votre adresse e-mail";
  $("authSubtitle").textContent="Confirmez votre adresse pour activer votre compte Pimp My BIM.";
  const button=$("confirmVerificationButton"),back=$("backToLoginFromVerify");
  let pending=false,active=true;
  const leave=()=>{active=false;verificationToken="";setAuthStage("login")};
  back.addEventListener("click",()=>{if(!pending){leave();clearNotice()}});
  if(!verificationToken){
    button.disabled=true;
    showNotice("Ce lien est absent ou invalide. Connectez-vous pour demander un nouveau lien.","error");
    return true
  }
  $("verifyEmailForm").addEventListener("submit",async e=>{
    e.preventDefault();
    if(!active||pending)return;
    pending=true;button.disabled=true;back.disabled=true;clearNotice();setBusy(authView,true);
    try{
      const result=await request("/api/account/email/verify",{
        method:"POST",body:JSON.stringify({token:verificationToken})
      });
      leave();
      showNotice(result?.message||"Adresse vérifiée. Vous pouvez maintenant vous connecter.","success")
    }catch(err){
      showNotice("La vérification a échoué. Réessayez ou revenez à la connexion pour demander un nouveau lien.","error")
    }finally{
      pending=false;button.disabled=!active;back.disabled=false;setBusy(authView,false)
    }
  });
  button.focus();
  return true
}

async function handlePasswordResetLink(){
  const params=new URLSearchParams(location.search);
  const resetToken=params.get("reset");
  if(resetToken===null)return false;
  history.replaceState(null,"",location.pathname+location.hash);
  passwordResetToken=resetToken;
  saveSession(null);showGuest();setAuthStage("reset");
  if(!passwordResetToken)showNotice("Ce lien de réinitialisation est absent ou invalide. Demandez-en un nouveau.","error");
  return true
}

(async function boot(){
  if(await handleVerificationLink())return;
  if(await handlePasswordResetLink())return;
  if(!session){showGuest();if(returnToDownloads)showNotice("Connectez-vous ou créez un compte gratuit pour accéder aux téléchargements.","info");return}
  try{if(returnToDownloads){await activeProfile();location.replace(downloadsReturnUrl);return;}await loadDashboard()}
  catch{saveSession(null);showGuest();showNotice("Votre session a expiré. Connectez-vous à nouveau.","error")}
})();
})();