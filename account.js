(()=>{"use strict";
const accountLocales=['fr','en','es','it','pt','de'];
const accountLocale=()=>{const l=localStorage.getItem('pmb-site-lang')||(navigator.language||'fr').slice(0,2).toLowerCase();return accountLocales.includes(l)?l:'en';};
const accountTr=s=>typeof s==='string'?(window.PMBAccountTranslations?.[s]?.[accountLocales.indexOf(accountLocale())-1]||s):s;
const accountApiMessage=(message,fallback)=>{const key=typeof message==='string'?message.trim():'';return key&&Object.prototype.hasOwnProperty.call(window.PMBAccountTranslations||{},key)?accountTr(key):accountTr(fallback)};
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
// Email verification may open a new tab. Keep only the allowlisted destination.
const downloadIntentKey="pmb-download-intent";
const accountParams=new URLSearchParams(location.search);
let pendingDownload;
if(accountParams.has("verify")){
  try {
    const saved=JSON.parse(localStorage.getItem(downloadIntentKey));
    if(saved?.expires>Date.now())pendingDownload=saved;
  } catch {}
}
const returnToDownloads=accountParams.get("returnTo")==="downloads"||Boolean(pendingDownload);
const requestedDownloadVersion=accountParams.get("version")||pendingDownload?.version;
const requestedRevit=accountParams.get("product")==="revit"||pendingDownload?.revit===true;
const validVersion=requestedDownloadVersion&&/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(requestedDownloadVersion);
const downloadsReturnUrl="/downloads.html"+(validVersion?"?version="+encodeURIComponent(requestedDownloadVersion):requestedRevit?"#revit":"");
function resumeDownload(){
  try { localStorage.removeItem(downloadIntentKey); } catch {}
  location.replace(downloadsReturnUrl);
}
let currentPlanCode="";
let billingCycle="monthly";

function loadSession(){try{return JSON.parse(sessionStorage.getItem(SESSION_KEY)||"null")}catch{return null}}
function saveSession(value){session=value;if(value)sessionStorage.setItem(SESSION_KEY,JSON.stringify(value));else sessionStorage.removeItem(SESSION_KEY);window.dispatchEvent(new Event("pmb:account-session-change"))}
function token(){return session?.accessToken||session?.AccessToken||""}
function refreshToken(){return session?.refreshToken||session?.RefreshToken||""}
function get(obj,...keys){for(const k of keys){if(obj&&obj[k]!==undefined)return obj[k]}return null}
function showNotice(message,type=""){notice.textContent=accountTr(message);notice.className="accountNotice"+(type?" "+type:"");notice.hidden=false}
function clearNotice(){notice.hidden=true;notice.textContent="";notice.className="accountNotice"}
function setBusy(el,busy){el?.classList.toggle("accountBusy",busy)}
function loadTurnstile(){
  const siteKey=window.PMB_ACCOUNT_CONFIG?.turnstileSiteKey||"";
  if(!siteKey)return Promise.reject(new Error(accountTr("La protection anti-robot du site n'est pas encore configurée.")));
  if(window.turnstile)return Promise.resolve();
  if(!turnstileLoadPromise){
    turnstileLoadPromise=new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async=true;script.defer=true;
      script.onload=()=>window.turnstile?resolve():reject(new Error(accountTr("Cloudflare Turnstile n'a pas pu démarrer.")));
      script.onerror=()=>reject(new Error(accountTr("Le service anti-robot Cloudflare est inaccessible.")));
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
    ?accountTr("Confirmez que vous êtes une personne pour créer votre compte.")
    :mode==="password-reset"
      ?accountTr("Confirmez que vous êtes une personne pour recevoir un lien de réinitialisation.")
      :accountTr("Confirmez que vous êtes une personne pour demander un nouveau lien.");
  loadTurnstile().then(()=>{
    if(turnstileWidgetId!==null){window.turnstile.reset(turnstileWidgetId);return}
    turnstileWidgetId=window.turnstile.render("#turnstileWidget",{
      sitekey:window.PMB_ACCOUNT_CONFIG.turnstileSiteKey,
      language:accountLocale(),
      callback:value=>{turnstileToken=value},
      "expired-callback":()=>{turnstileToken=""},
      "error-callback":()=>{turnstileToken="";showNotice(accountTr("La vérification anti-robot a échoué. Réessayez."),"error")}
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
    saveSession(null);showGuest();throw new Error(accountTr("Compte désactivé ou adresse e-mail non vérifiée."));
  }
  return profile;
}
function formatDate(value){if(!value)return"—";const d=new Date(value);return Number.isNaN(d.getTime())?"—":new Intl.DateTimeFormat(accountLocale(),{day:"2-digit",month:"2-digit",year:"numeric"}).format(d)}
function formatDateTime(value){if(!value)return"—";const d=new Date(value);return Number.isNaN(d.getTime())?"—":new Intl.DateTimeFormat(accountLocale(),{day:"2-digit",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(d)}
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
function accountSessionsSummaryText(count){
  const key=count===1
    ? "{{count}} autre session active. Votre session actuelle est conservée."
    : "{{count}} autres sessions actives. Votre session actuelle est conservée.";
  return accountTr(key).replace("{{count}}",String(count));
}
function accountSessionsRevokedText(count){
  const key=count===1
    ? "Le jeton de renouvellement d’une autre session a été révoqué."
    : "Les jetons de renouvellement de {{count}} autres sessions ont été révoqués.";
  return accountTr(key).replace("{{count}}",String(count));
}
function accountPlanChoiceText(planLabel,cycle,isFree){
  const key=isFree
    ? "Choix enregistré : {{plan}}. Le changement de plan sera activé lorsque le système d’abonnement sera disponible."
    : "Choix enregistré : {{plan}} ({{cycle}}). Le paiement n’est pas encore disponible : votre plan actuel reste inchangé.";
  const cycleLabel=accountTr(cycle==="yearly"?"Annuel":"Mensuel").toLocaleLowerCase(accountLocale());
  return accountTr(key).replace("{{plan}}",planLabel).replace("{{cycle}}",cycleLabel);
}
function renderOtherSessions(snapshot){
  const sessions=get(snapshot,"otherSessions","OtherSessions")||[];
  const list=$("otherSessionsList");list.innerHTML="";
  $("sessionsSummary").textContent=sessions.length
    ?accountSessionsSummaryText(sessions.length)
    :accountTr("Aucune autre session active. Votre session actuelle est conservée.");
  $("revokeOtherSessionsButton").disabled=sessions.length===0;
  sessions.forEach(item=>{
    const row=document.createElement("div");row.className="accountDevice";
    const info=document.createElement("div");
    const title=document.createElement("strong");
    title.textContent=accountTr("Connexion du ")+formatDateTime(get(item,"createdAtUtc","CreatedAtUtc"));
    const meta=document.createElement("div");meta.className="accountDeviceMeta";
    const expires=document.createElement("span");expires.textContent=accountTr("Expire le ")+formatDateTime(get(item,"expiresAtUtc","ExpiresAtUtc"));
    meta.append(expires);info.append(title,meta);
    const status=document.createElement("span");status.className="accountDeviceStatus active";status.textContent=accountTr("Active");
    row.append(info,status);list.appendChild(row)
  })
}
function planLabel(code,name,product){if(product==="PMB-REVIT")return name||("Revit "+(code||"Free"));const c=String(code||"FREE").toUpperCase();if(c==="PREMIUM")return"IFC Pro";if(c==="PRO")return"IFC Control";if(c==="FREE")return"IFC Free";if(c==="TRIAL")return"IFC Trial";if(c==="OWNER"||c==="PROMAX")return"PMB Owner";return name||("PMB "+c)}
function projectLimitText(value){return value===null||value===undefined?accountTr("Non renseigné"):String(value)}
function initials(name){const parts=String(name||"P").trim().split(/\s+/).filter(Boolean);return (parts[0]?.[0]||"P")+(parts.length>1?(parts.at(-1)?.[0]||""):"")}
const featureCatalog = {
  "PMB-PLATFORM": [
    [
      "PROJECTS",
      accountTr("Projets IFC"),
      "ifc/02-Projet IFC.png"
    ],
    [
      "MODEL_MANAGEMENT",
      accountTr("Gestion des maquettes"),
      "ifc/02-Projet IFC.png"
    ],
    [
      "VIEWER",
      accountTr("Visionneuse IFC"),
      "ifc/03-Viewer.png"
    ],
    [
      "BCF_MANAGER",
      accountTr("Gestionnaire BCF"),
      "ifc/04-BCF.png"
    ],
    [
      "BIM_AUDIT",
      accountTr("Contrôles BIM"),
      "ifc/05-Contrôle.png"
    ],
    [
      "ADVANCED_COORDINATION",
      accountTr("Coordination avancée"),
      "ifc/05-Contrôle.png"
    ],
    [
      "MODEL_COMPARISON",
      accountTr("Comparaison de maquettes"),
      "ifc/03-Viewer.png"
    ],
    [
      "QUANTITIES",
      accountTr("Quantités et nomenclatures"),
      "ifc/06-Nomenclatures.png"
    ],
    [
      "PLANNING",
      accountTr("Planification"),
      "ifc/07-Planification.png"
    ],
    [
      "REPORTING",
      accountTr("Rapports"),
      "ifc/01-Tableau de bord.png"
    ],
    [
      "REPORT_CUSTOMIZATION",
      accountTr("Personnalisation des rapports")
    ],
    [
      "INTERFACE_CUSTOMIZATION",
      accountTr("Personnalisation de l’interface")
    ],
    [
      "VIEWER_CUSTOMIZATION",
      accountTr("Personnalisation de la visionneuse"),
      "ifc/03-Viewer.png"
    ],
    [
      "IFC_TOOLS",
      accountTr("Outils IFC"),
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
      accountTr("Gestionnaire BCF"),
      "PMB_PimpMyBCF_32x32.png"
    ],
    [
      "PARAM_FILL_RATE",
      accountTr("Remplissage des paramètres"),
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
      accountTr("Contraintes")
    ],
    [
      "ADVANCED_SELECTION",
      accountTr("Sélection avancée"),
      "PMB_AdvancedSelection_32x32.png"
    ],
    [
      "INFORMATION",
      accountTr("Informations"),
      "PMB_Icon_Informations_32x32.png"
    ],
    [
      "SETTINGS",
      accountTr("Paramètres"),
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
      accountTr("Livrables")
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
      accountTr("Gestionnaire de liens"),
      "PMB_LinksManager_32x32.png"
    ],
    [
      "IFC_CLASSIFICATION",
      accountTr("Classification IFC"),
      "PMB_PimpMyIFC_32x32.png"
    ],
    [
      "COORDINATES",
      accountTr("Coordonnées"),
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
      accountTr("Transfert simple"),
      "PMB_TransferSingle_32x32.png"
    ],
    [
      "PARAM_MAPPING",
      accountTr("Mapping des paramètres"),
      "PMB_ParameterMapping_32x32.png"
    ],
    [
      "PMB_LIVE",
      "PMB Live",
      "PMB_Live_32x32.png"
    ],
    [
      "BULK_FAMILY_SAVE",
      accountTr("Enregistrement des familles"),
      "PMB_Familysave_32x32.png"
    ],
    [
      "SHARED_PARAMS",
      accountTr("Paramètres partagés"),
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
      accountTr("Microimplantation"),
      "PMB_MicroImplantation_32x32.png"
    ],
    [
      "ROOM_HATCH",
      accountTr("Hachures des pièces"),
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
      item.append(accountTr(name));
      list.append(item);
    }
    section.append(heading,list);
    root.append(section);
  }

  if(!root.childElementCount){
    const message=document.createElement("p");
    message.className="accountMuted";
    message.textContent=Array.isArray(licenses)
      ? accountTr("Aucun module actif à afficher pour ce compte.")
      : accountTr("Le détail des fonctionnalités est indisponible.");
    root.append(message);
  }
}
function renderDevices(devices){
  const root=$("deviceList");root.innerHTML="";
  const available=Array.isArray(devices);
  const list=available?devices:[];
  const activeCount=list.filter(device=>get(device,"isActive","IsActive")===true).length;
  $("activationBadge").textContent=available?accountTr(activeCount===1?"{{count}} activation active":"{{count}} activations actives").replace("{{count}}",String(activeCount)):"—";
  if(!list.length){
    const empty=document.createElement("div");empty.className="accountDeviceEmpty";
    const icon=document.createElement("span");icon.className="accountDeviceEmptyIcon";icon.setAttribute("aria-hidden","true");icon.textContent="⌘";
    const title=document.createElement("strong");title.textContent=accountTr(available?"Aucun appareil à afficher.":"Détail des appareils indisponible");
    const detail=document.createElement("span");detail.textContent=accountTr(available?"Aucune activation n’est enregistrée pour votre compte.":"Le détail des appareils est temporairement indisponible. Consultez le compteur d’activations de votre licence.");
    empty.append(icon,title,detail);root.append(empty);return
  }
  list.forEach(device=>{
    const active=get(device,"isActive","IsActive")===true;
    const name=get(device,"machineName","MachineName")||accountTr("Appareil sans nom");
    const plan=get(device,"planCode","PlanCode")||"—";
    const productCode=get(device,"productCode","ProductCode")||"—";
    const product=productNames.get(productCode)||productCode;
    const activated=get(device,"activatedAtUtc","ActivatedAtUtc");
    const deactivated=get(device,"deactivatedAtUtc","DeactivatedAtUtc");
    const row=document.createElement("div");row.className="accountDevice";
    const info=document.createElement("div");
    const title=document.createElement("strong");title.textContent=name;
    const meta=document.createElement("div");meta.className="accountDeviceMeta";
    const planMeta=document.createElement("span");planMeta.textContent=accountTr("Plan ")+plan;
    const dateMeta=document.createElement("span");dateMeta.textContent=active?accountTr("Activé le ")+formatDate(activated):accountTr("Désactivé le ")+formatDate(deactivated);
    const productMeta=document.createElement("span");productMeta.textContent=product;
    meta.append(productMeta,planMeta,dateMeta);info.append(title,meta);
    const status=document.createElement("span");status.className="accountDeviceStatus "+(active?"active":"inactive");status.textContent=accountTr(active?"Actif":"Inactif");
    row.append(info,status);root.appendChild(row)
  })
}
function profileName(profile){return get(profile,"displayName","DisplayName","name","Name")||accountTr("Utilisateur PMB")}
function profileEmail(profile){return get(profile,"email","Email")||""}
function renderDashboard(profile,ent,devices){
  const code=get(ent,"planCode","PlanCode")||"";
  currentPlanCode=String(code).toUpperCase();
  const name=get(ent,"planName","PlanName");
  const limits=get(ent,"limits","Limits")||{};
  const acts=get(ent,"activations",accountTr("Activations"))||{};
  const active=get(acts,"active","Active"),max=get(acts,"max","Max");
  const expires=get(ent,"expiresAtUtc","ExpiresAtUtc");
  const licenseActive=get(ent,"licenseActive","LicenseActive");
  const licenseStatus=get(ent,"licenseStatus","LicenseStatus")||"ACTIVE";
  const display=profileName(profile),email=profileEmail(profile);
  const disabled=String(get(profile,"status","Status")||"").toLowerCase()!=="active";
  const detailsAvailable=Boolean(ent);
  const isSummary=ent?.isAccountSummary===true;
  $("welcomeTitle").textContent=accountTr("Bonjour ")+display;
  $("sidebarName").textContent=display;
  $("sidebarEmail").textContent=email;
  $("accountAvatar").textContent=initials(display).toUpperCase();
  $("profileName").textContent=display;
  $("profileFirstName").textContent=get(profile,"firstName","FirstName")||"—";
  $("profileLastName").textContent=get(profile,"lastName","LastName")||"—";
  $("profileDeclaredCompanyName").textContent=get(profile,"declaredCompanyName","DeclaredCompanyName")||"—";
  $("profileEmail").textContent=email||"—";
  $("profileStatus").textContent=disabled?accountTr("Désactivé"):accountTr("Actif");
  $("profileStatusBadge").textContent=disabled?accountTr("Désactivé"):accountTr("Compte actif");
  $("planName").textContent=detailsAvailable?planLabel(code,name,ent?.productCode):accountTr("Indisponible");
  $("licenseStatus").textContent=detailsAvailable?(licenseActive===false&&currentPlanCode!=="FREE"?accountTr("Licence inactive"):String(licenseStatus)):accountTr("Droits liés à un appareil");
  $("projectLimit").textContent=detailsAvailable&&!isSummary?projectLimitText(get(limits,"maxProjects","MaxProjects")):accountTr("Indisponible");
  $("activationCount").textContent=detailsAvailable&&active!==null&&max!==null?String(active)+" / "+String(max):accountTr("Indisponible");
  $("activationBadge").textContent=detailsAvailable&&active!==null&&max!==null?String(active)+" / "+String(max)+accountTr(" activations"):accountTr("Indisponible");
  $("expiresAt").textContent=detailsAvailable?(expires?formatDate(expires):accountTr("Aucune")):accountTr("Indisponible");
  $("expiryCaption").textContent=detailsAvailable?(expires?accountTr("date d'expiration"):accountTr("aucune expiration")):accountTr("Détails liés à l'appareil");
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
      p.textContent=Array.isArray(licenses)?accountTr("Aucune licence nominative attribuée. Le socle gratuit dépend du produit."):accountTr("Informations indisponibles.");
      section.append(p);
    }
    for(const license of rows){
      const row=document.createElement("div");row.className="accountLicenseSummary";
      const label=document.createElement("strong");
      label.textContent=license.isBetaAccess?accountTr("Bêta privée"):planLabel(license.planCode,license.planName,productCode);
      const details=document.createElement("span");
      details.textContent=({Active:"Active",Expired:accountTr("Expirée"),Revoked:accountTr("Révoquée")})[license.status]||license.status||accountTr("Statut inconnu");
      const count=document.createElement("small");
      count.textContent=accountTr("Activations : ")+(license.activeActivations??"—")+" / "+(license.maxActivations??"—")+accountTr(" · Expiration : ")+(license.expiresAtUtc?formatDate(license.expiresAtUtc):accountTr("Aucune"));
      row.append(label,details,count);section.append(row);
    }
    root.append(section);
  }
}
// The devices endpoint is optional during the API rollout. Never block account access if it fails.
async function loadAccountDevices(){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),5000);
  try{
    const devices=await authorized("/api/account/devices",{cache:"no-store",signal:controller.signal});
    return Array.isArray(devices)?devices:null;
  }catch{return null}
  finally{clearTimeout(timeout)}
}
async function loadDashboard(){
  clearNotice();
  const profile=await activeProfile();
  const devices=await loadAccountDevices();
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
      licenseStatus:({Active:accountTr("Licence active"),Expired:accountTr("Licence expirée"),Revoked:accountTr("Licence révoquée")})[license.status]||license.status,
      expiresAtUtc:license.expiresAtUtc,
      activations:{active:license.activeActivations,max:license.maxActivations}
    },devices);
    return true;
  }
  if(Array.isArray(licenses)&&!licenses.length){renderDashboard(profile,null,devices);$("planName").textContent=accountTr("Compte gratuit");$("licenseStatus").textContent=accountTr("Aucune licence nominative");return true;}
  let ent=null;
  try{ent=await authorized("/api/account/entitlements")}
  catch(error){if(!isMachineIdRequired(error))throw error}
  renderDashboard(profile,ent,devices);
  if(!ent)showNotice(accountTr("Les détails de cette licence ne sont pas disponibles sur le portail."),"info");
  return Boolean(ent)
}
async function authenticate(path,payload){
  const data=await request(path,{method:"POST",body:JSON.stringify(payload)});
  saveSession(data);
  if(returnToDownloads){await activeProfile();resumeDownload();return;}
  await loadDashboard()
}
function switchAuth(mode){
  // A cached v1 document can still load the new script. Never submit the old alias.
  if(mode==="register" && !$("registerFirstName")){
    const url=new URL(location.href);
    if(url.searchParams.get("form")!=="2"){
      url.searchParams.set("form","2");
      location.replace(url.pathname+url.search+url.hash);
    }else showNotice(accountTr("Le formulaire a changé. Rechargez la page avant de vous inscrire."),"error");
    return;
  }
  const login=mode==="login";
  $("loginForm").hidden=!login;
  $("registerForm").hidden=login;
  $("showLogin").classList.toggle("active",login);
  $("showRegister").classList.toggle("active",!login);
  $("showLogin").setAttribute("aria-selected",String(login));
  $("showRegister").setAttribute("aria-selected",String(!login));
  $("authTitle").textContent=login?accountTr("Connexion"):accountTr("Créer un compte");
  $("authSubtitle").textContent=login?accountTr("Retrouvez vos licences, appareils et droits PMB."):accountTr("Créez votre compte PMB Free en quelques secondes.");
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
    if(button){button.disabled=true;button.textContent=current?accountTr("Plan actuel"):accountTr("Offre bientôt disponible")}
  })
}
function renderBillingCycle(){
  $("billingMonthly")?.classList.toggle("active",billingCycle==="monthly");
  $("billingYearly")?.classList.toggle("active",billingCycle==="yearly");
  document.querySelectorAll(".accountPlanPrice [data-monthly][data-yearly]").forEach(el=>{el.textContent=accountTr(el.dataset[billingCycle]||el.textContent)})
}
function choosePlan(plan){
  const status=$("planChoiceStatus"),label=plan==="PRO"?"IFC Control":plan==="PREMIUM"?"IFC Pro":"IFC Free";
  localStorage.setItem("pmb-account-plan-intent-v1",JSON.stringify({plan,billingCycle,selectedAt:new Date().toISOString()}));
  status.hidden=false;status.className="planChoiceStatus success";
  status.textContent=accountPlanChoiceText(label,billingCycle,plan==="FREE")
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
    showNotice(accountTr("Complétez la vérification anti-robot avant de demander le lien."),"error");
    return
  }
  setBusy(authView,true);
  try{
    const result=await request("/api/account/password/forgot",{
      method:"POST",
      body:JSON.stringify({email:$("forgotEmail").value.trim(),turnstileToken:captchaToken})
    });
    showNotice(accountApiMessage(result.message,"Si un compte correspond à cette adresse, un lien de réinitialisation a été envoyé."),"success");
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

// During coordinated rollout, fail closed if the API cannot confirm the terms version.
async function registrationTermsVersion(){
  const current=await request("/api/account/terms/current",{cache:"no-store"});
  if(get(current,"currentVersion","CurrentVersion")!==displayedTermsVersion){
    throw new Error(accountTr("Les conditions d’utilisation ont changé. Rechargez la page ou réessayez ultérieurement."));
  }
  if(get(current,"registrationSchema","RegistrationSchema")!==2){
    throw Object.assign(new Error("Registration schema unavailable"),{data:{code:"REGISTRATION_FORM_OUTDATED"}});
  }
  return displayedTermsVersion;
}
function accountSecurityError(err){
  const code=get(err.data,"code","Code");
  if(err.status===429){
    const seconds=Number(err.retryAfter);
    const count=Math.ceil(seconds);return accountTr("Trop de tentatives de connexion.")+(Number.isFinite(seconds)&&seconds>0?" "+accountTr("Réessayez dans ")+count+accountTr(count===1?" seconde.":" secondes."):" "+accountTr("Réessayez dans quelques instants."));
  }
  if(code==="PASSWORD_TOO_COMMON"||code==="PASSWORD_COMPROMISED")return accountTr("Ce mot de passe est trop courant ou figure dans une fuite connue. Choisissez-en un autre.");
  if(code==="REGISTRATION_FORM_OUTDATED")return accountTr("Le formulaire a changé. Rechargez la page avant de vous inscrire.");
  if(code==="REGISTRATION_TEMPORARILY_DISABLED")return accountTr("Les inscriptions sont temporairement suspendues.");
  if(code==="PASSWORD_CHECK_UNAVAILABLE"||err.status===503)return accountTr("Le service de vérification est temporairement indisponible. Réessayez ultérieurement.");
  if(code==="PASSWORD_POLICY_VIOLATION")return accountTr("Le mot de passe ne respecte pas les critères indiqués.");
  const errors=get(err.data,"errors","Errors")||{};
  if(code==="TERMS_NOT_ACCEPTED"||code==="TERMS_VERSION_INVALID"||Object.keys(errors).some(key=>/^(acceptedTerms|termsVersion)$/i.test(key)))return accountTr("Les conditions d’utilisation doivent être acceptées dans leur version actuelle. Rechargez la page.");
  if(Object.keys(errors).some(key=>/^(password|newPassword)$/i.test(key)))return accountTr("Le mot de passe ne respecte pas les critères indiqués.");
  return accountTr("Une erreur inattendue est survenue. Réessayez ultérieurement.");
}

function setupPasswordGuidance(){
  const labels=[accountTr("12 caractères minimum"),accountTr("256 caractères maximum"),accountTr("Une majuscule"),accountTr("Une minuscule"),accountTr("Un chiffre"),accountTr("Un caractère spécial")];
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
    toggle.textContent=accountTr("Afficher le mot de passe");toggle.setAttribute("aria-controls",id);
    toggle.addEventListener("click",()=>{const show=input.type==="password";input.type=show?"text":"password";toggle.textContent=show?accountTr("Masquer le mot de passe"):accountTr("Afficher le mot de passe")});
    label.append(toggle);
    const update=()=>{const checks=passwordChecks(input.value);const count=checks.filter(Boolean).length;rows.forEach((row,i)=>{row.classList.toggle("valid",checks[i]);row.textContent=(checks[i]?"✓ ":"○ ")+labels[i]});bar.style.width=(100*count/checks.length)+"%";status.textContent=validateNewPassword(input.value)?accountTr("Critères respectés."):accountTr("Critères : ")+count+"/"+checks.length;};
    input.addEventListener("input",update);
    input.form?.addEventListener("reset",()=>queueMicrotask(()=>{input.type="password";toggle.textContent=accountTr("Afficher le mot de passe");update()}));
    update();
  }
}
setupPasswordGuidance();

$("resetPasswordForm")?.addEventListener("submit",async e=>{
  e.preventDefault();clearNotice();
  const password=$("resetPassword").value;
  if(!validateNewPassword(password)){showNotice(accountTr("Le mot de passe ne respecte pas les critères indiqués."),"error");return}
  if(password!==$("resetPasswordConfirm").value){
    showNotice(accountTr("Les deux mots de passe ne correspondent pas."),"error");return
  }
  if(!passwordResetToken){
    showNotice(accountTr("Ce lien de réinitialisation est absent ou a expiré. Demandez-en un nouveau."),"error");return
  }
  setBusy(authView,true);
  try{
    await request("/api/account/password/reset",{
      method:"POST",
      body:JSON.stringify({token:passwordResetToken,newPassword:password})
    });
    passwordResetToken="";saveSession(null);$("resetPasswordForm").reset();
    setAuthStage("login");
    showNotice(accountTr("Votre mot de passe a été modifié. Vous pouvez vous connecter."),"success")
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
      showNotice(accountTr("Cette adresse n'est pas encore vérifiée. Consultez votre boîte mail ou demandez un nouveau lien."),"error")
    }else showNotice(err.status===401?accountTr("Email ou mot de passe incorrect."):accountSecurityError(err),"error")
  }
  finally{setBusy(authView,false)}
});
$("registerForm")?.addEventListener("submit",async e=>{
  e.preventDefault();clearNotice();
  const password=$("registerPassword").value;
  if(!validateNewPassword(password)){showNotice(accountTr("Le mot de passe ne respecte pas les critères indiqués."),"error");return}
  if(password!==$("registerPasswordConfirm").value){showNotice(accountTr("Les deux mots de passe ne correspondent pas."),"error");return}
  if(!$("registerTerms").checked){showNotice(accountTr("Vous devez accepter les conditions générales d’utilisation."),"error");return}
  const captchaToken=currentTurnstileToken();
  if(!captchaToken){
    setTurnstileMode("register");
    showNotice(accountTr("Complétez la vérification anti-robot avant de créer votre compte."),"error");
    return
  }
  setBusy(authView,true);
  try{
    const termsVersion=await registrationTermsVersion();
    const result=await request("/api/account/register",{
      method:"POST",
      body:JSON.stringify({
        firstName:$("registerFirstName").value.trim(),
        lastName:$("registerLastName").value.trim(),
        declaredCompanyName:$("registerDeclaredCompanyName").value.trim(),
        email:$("registerEmail").value.trim(),
        password,
        turnstileToken:captchaToken,
        acceptedTerms:true,
        termsVersion
      })
    });
    if(returnToDownloads){
      try { localStorage.setItem(downloadIntentKey,JSON.stringify({
        version:validVersion?requestedDownloadVersion:null,
        revit:requestedRevit,expires:Date.now()+1800000
      })); } catch {}
    }
    $("registerForm").reset();saveSession(null);switchAuth("login");
    showNotice(accountApiMessage(result.message,"Si cette adresse peut être vérifiée, un lien vient d'être envoyé. Consultez votre boîte mail."),"success")
  }catch(err){showNotice(accountSecurityError(err),"error");resetTurnstile()}
  finally{setBusy(authView,false)}
});
$("resendVerificationButton")?.addEventListener("click",async()=>{
  clearNotice();
  const email=$("loginEmail").value.trim();
  if(!email){showNotice(accountTr("Saisissez votre adresse e-mail dans le champ de connexion."),"error");$("loginEmail").focus();return}
  if(turnstileAction!=="resend"){
    setTurnstileMode("resend");
    showNotice(accountTr("Complétez la vérification anti-robot, puis cliquez à nouveau sur « Renvoyer le lien »."),"");
    return
  }
  const captchaToken=currentTurnstileToken();
  if(!captchaToken){showNotice(accountTr("Complétez la vérification anti-robot avant de demander un nouveau lien."),"error");return}
  setBusy(authView,true);
  try{
    const result=await request("/api/account/email/resend",{
      method:"POST",
      body:JSON.stringify({email,turnstileToken:captchaToken})
    });
    showNotice(accountApiMessage(result.message,"Si cette adresse peut être vérifiée, un lien vient d'être envoyé."),"success");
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
  if(!validateNewPassword(newPassword)){showNotice(accountTr("Le mot de passe ne respecte pas les critères indiqués."),"error");return}
  if(newPassword!==$("confirmNewPassword").value){
    showNotice(accountTr("Les deux nouveaux mots de passe ne correspondent pas."),"error");return
  }
  if(newPassword===currentPassword){
    showNotice(accountTr("Choisissez un mot de passe différent de l’actuel."),"error");return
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
    showNotice(accountTr("Mot de passe modifié. Reconnectez-vous avec votre nouveau mot de passe."),"success")
  }catch(error){showNotice(accountSecurityError(error),"error")}
  finally{setBusy(dashboardView,false)}
});
$("manageSessionsButton")?.addEventListener("click",async()=>{
  $("sessionsManager").hidden=false;
  $("sessionsSummary").textContent=accountTr("Chargement des sessions…");
  $("otherSessionsList").innerHTML="";
  $("revokeOtherSessionsButton").disabled=true;
  setBusy(dashboardView,true);clearNotice();
  try{renderOtherSessions(await manageAccountSessions(false))}
  catch(error){showNotice(accountSecurityError(error),"error")}
  finally{setBusy(dashboardView,false)}
});
$("revokeOtherSessionsButton")?.addEventListener("click",async()=>{
  if(!window.confirm(accountTr("Révoquer les jetons des autres sessions ? Votre session actuelle restera active. Les sessions révoquées perdront leur accès au prochain renouvellement ; un jeton d’accès déjà délivré reste valable jusqu’à son expiration.")))return;
  setBusy(dashboardView,true);clearNotice();
  try{
    const result=await manageAccountSessions(true);
    renderOtherSessions(result);
    const count=get(result,"revokedCount","RevokedCount")||0;
    showNotice(count
      ?accountSessionsRevokedText(count)
      :accountTr("Aucune autre session active à déconnecter."),"success")
  }catch(error){showNotice(accountSecurityError(error),"error")}
  finally{setBusy(dashboardView,false)}
});
document.querySelectorAll(".accountMenuItem").forEach(btn=>btn.addEventListener("click",()=>activatePanel(btn.dataset.section)));
$("refreshAccount")?.addEventListener("click",async()=>{
  setBusy(dashboardView,true);clearNotice();
  try{if(await loadDashboard())showNotice(accountTr("Compte et droits actualisés."),"success")}
  catch(err){showNotice(accountSecurityError(err),"error")}
  finally{setBusy(dashboardView,false)}
});
$("logoutButton")?.addEventListener("click",async()=>{
  const rt=refreshToken();
  try{if(token()&&rt)await authorized("/api/account/logout",{method:"POST",body:JSON.stringify({refreshToken:rt})})}catch{}
  saveSession(null);clearNotice();switchAuth("login");showGuest();showNotice(accountTr("Vous êtes déconnecté."),"success")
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
  $("authTitle").textContent=accountTr("Confirmez votre adresse e-mail");
  $("authSubtitle").textContent=accountTr("Confirmez votre adresse pour activer votre compte Pimp My BIM.");
  const button=$("confirmVerificationButton"),back=$("backToLoginFromVerify");
  let pending=false,active=true;
  const leave=()=>{active=false;verificationToken="";setAuthStage("login")};
  back.addEventListener("click",()=>{if(!pending){leave();clearNotice()}});
  if(!verificationToken){
    button.disabled=true;
    showNotice(accountTr("Ce lien est absent ou invalide. Connectez-vous pour demander un nouveau lien."),"error");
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
      showNotice(result?.message||accountTr("Adresse vérifiée. Vous pouvez maintenant vous connecter."),"success")
    }catch(err){
      showNotice(accountTr("La vérification a échoué. Réessayez ou revenez à la connexion pour demander un nouveau lien."),"error")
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
  if(!passwordResetToken)showNotice(accountTr("Ce lien de réinitialisation est absent ou invalide. Demandez-en un nouveau."),"error");
  return true
}

(async function boot(){
  if(await handleVerificationLink())return;
  if(await handlePasswordResetLink())return;
  if(!session){showGuest();if(returnToDownloads)showNotice(accountTr("Connectez-vous ou créez un compte gratuit pour accéder aux téléchargements."),"info");return}
  try{if(returnToDownloads){await activeProfile();resumeDownload();return;}await loadDashboard()}
  catch{saveSession(null);showGuest();showNotice(accountTr("Votre session a expiré. Connectez-vous à nouveau."),"error")}
})();
})();