(()=>{if(!window.__pmbDocsNavigationRequested){window.__pmbDocsNavigationRequested=true;const s=document.createElement('script');s.src='/docs-navigation.js?v=20261203-icons';document.head.appendChild(s)}})();
(()=>{if(!window.__pmbSeoRequested){window.__pmbSeoRequested=true;const s=document.createElement('script');s.src='/seo.js?v=20261203-audit2';document.head.appendChild(s)}})();
(()=>{if(!window.__pmbShellRequested){window.__pmbShellRequested=true;const s=document.createElement('script');s.src='/site-shell.js?v=20261203-icons';document.head.appendChild(s)}})();
(()=>{if(!window.__pmbPricingRequested){window.__pmbPricingRequested=true;const s=document.createElement('script');s.src='/pricing-v2.js?v=20261203-audit';document.head.appendChild(s)}})();
(()=>{if(!window.__pmbIfcVideoFixRequested){window.__pmbIfcVideoFixRequested=true;const s=document.createElement('script');s.src='/ifc-video-fix.js?v=20260903-1';document.head.appendChild(s)}})();
(()=>{if(!window.__pmbIfcLayoutRequested){window.__pmbIfcLayoutRequested=true;const s=document.createElement('script');s.src='/ifc-layout-fix.js?v=20260903-1';document.head.appendChild(s)}})();

(()=>{
  const ID='G-KD5YMHQ4V8';
  const KEY='pmb-analytics-consent-v2';
  const MAX=180*24*60*60*1000;

  function read(){
    try{
      const v=JSON.parse(localStorage.getItem(KEY)||'null');
      return v&&Date.now()-v.ts<MAX?v.analytics:null;
    }catch{return null}
  }

  function save(analytics){
    localStorage.setItem(KEY,JSON.stringify({analytics,necessary:true,ts:Date.now()}));
  }

  function setupGtag(){
    window.dataLayer=window.dataLayer||[];
    window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
  }

  function consentPayload(granted){
    return {
      ad_storage:'denied',
      analytics_storage:granted?'granted':'denied',
      ad_user_data:'denied',
      ad_personalization:'denied'
    };
  }

  function loadGoogleTag(){
    if(read()!==true||window.__pmbConsentGaLoaded)return;
    window.__pmbConsentGaLoaded=true;
    window.__pmbGaInstalled=true;

    setupGtag();
    const choice=read();

    // Consent Mode v2: no Analytics cookies until consent is granted.
    gtag('consent','default',consentPayload(choice===true));
    gtag('js',new Date());
    gtag('config',ID,{anonymize_ip:true});

    const s=document.createElement('script');
    s.async=true;
    s.src='https://www.googletagmanager.com/gtag/js?id='+ID;
    document.head.appendChild(s);
  }

  function updateConsent(value){
    setupGtag();
    gtag('consent','update',consentPayload(value===true));
  }

  function clearGa(){
    document.cookie.split(';').forEach(c=>{
      const n=c.split('=')[0].trim();
      if(n==='_ga'||n.startsWith('_ga_')||n==='_gid'||n==='_gat'){
        document.cookie=n+'=; Max-Age=0; path=/';
        document.cookie=n+'=; Max-Age=0; path=/; domain=.'+location.hostname.replace(/^www\./,'');
      }
    });
  }

  function style(){
    if(document.getElementById('pmb-consent-style'))return;
    const s=document.createElement('style');
    s.id='pmb-consent-style';
    s.textContent=`.pmbCookie{position:fixed;z-index:99999;left:18px;right:18px;bottom:18px;max-width:940px;margin:auto;background:#10150f;color:#f6f8f3;border:1px solid #34402f;border-radius:18px;padding:20px;box-shadow:0 24px 70px rgba(0,0,0,.35);font:14px/1.55 system-ui,sans-serif}.pmbCookie strong{display:block;font-size:17px;margin-bottom:5px}.pmbCookie p{margin:0;color:#c6cec1}.pmbCookie a{color:#c5ff2d}.pmbCookieBtns{display:flex;gap:10px;flex-wrap:wrap;margin-top:15px}.pmbCookie button{border:1px solid #65705f;border-radius:10px;padding:10px 16px;font-weight:800;cursor:pointer;background:#f5f7f2;color:#10150f}.pmbCookie .accept,.pmbCookie .necessary{min-width:165px}.pmbCookie .accept{background:#b7ff00;border-color:#b7ff00}.pmbCookie .customize{background:transparent;color:#f6f8f3}.pmbCookiePanel{margin-top:14px;padding-top:14px;border-top:1px solid #34402f}.pmbCookieRow{display:flex;justify-content:space-between;gap:20px;align-items:center;padding:10px 0}.pmbCookieRow span{color:#c6cec1;font-size:12px}.pmbCookieRow input{width:20px;height:20px}.pmbCookiePrefs{position:fixed;z-index:99998;left:16px;bottom:16px;border:1px solid var(--line,#ccc);background:var(--surface,#fff);color:var(--text,#111);border-radius:999px;padding:8px 12px;font:700 12px system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.12)}@media(max-width:650px){.pmbCookieBtns{display:grid;grid-template-columns:1fr}.pmbCookie button{width:100%}.pmbCookieRow{align-items:flex-start}}`;
    document.head.appendChild(s);
  }

  function apply(value,el){
    save(value);
    if(value){window['ga-disable-'+ID]=false;loadGoogleTag();updateConsent(true);}
    else{window['ga-disable-'+ID]=true;clearGa();if(window.__pmbConsentGaLoaded){el?.remove();location.reload();return;}}
    el?.remove();
  }

  function banner(force=false){
    if(document.querySelector('.pmbCookie'))return;
    const choice=read();
    if(!force&&choice!==null)return;

    const el=document.createElement('div');
    el.className='pmbCookie';
    el.setAttribute('role','dialog');
    el.setAttribute('aria-label','Préférences de confidentialité');
    el.innerHTML=`<strong>Vos préférences de confidentialité</strong><p>Les éléments nécessaires au fonctionnement et à la mémorisation de votre choix restent actifs. Avec votre accord, Google Analytics 4 nous aide à mesurer l’audience. <a href="/legal.html#cookies">En savoir plus</a>.</p><div class="pmbCookieBtns"><button class="necessary" type="button">Nécessaires uniquement</button><button class="accept" type="button">Accepter tout</button><button class="customize" type="button">Personnaliser</button></div>`;
    document.body.appendChild(el);

    el.querySelector('.accept').onclick=()=>apply(true,el);
    el.querySelector('.necessary').onclick=()=>apply(false,el);
    el.querySelector('.customize').onclick=()=>{
      if(el.querySelector('.pmbCookiePanel'))return;
      const panel=document.createElement('div');
      panel.className='pmbCookiePanel';
      panel.innerHTML=`<div class="pmbCookieRow"><div><b>Nécessaires</b><span>Fonctionnement du site et mémorisation de votre choix.</span></div><input type="checkbox" checked disabled aria-label="Cookies nécessaires toujours actifs"></div><div class="pmbCookieRow"><div><b>Mesure d’audience</b><span>Google Analytics 4 — statistiques de fréquentation.</span></div><input id="pmbAnalyticsChoice" type="checkbox" ${read()===true?'checked':''} aria-label="Autoriser Google Analytics"></div><button class="savePrefs" type="button">Enregistrer mes choix</button>`;
      el.appendChild(panel);
      panel.querySelector('.savePrefs').onclick=()=>apply(panel.querySelector('#pmbAnalyticsChoice').checked,el);
    };
  }

  function prefs(){
    if(document.querySelector('.pmbCookiePrefs'))return;
    const b=document.createElement('button');
    b.className='pmbCookiePrefs';
    b.type='button';
    b.textContent='Cookies';
    b.setAttribute('aria-label','Gérer mes préférences cookies');
    b.onclick=()=>banner(true);
    document.body.appendChild(b);
  }

  function init(){
    style();
    const c=read();
    window['ga-disable-'+ID]=c!==true;
    if(c===true){loadGoogleTag();updateConsent(true);}
    else if(c===null)banner();
    prefs();
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
  else init();
})();