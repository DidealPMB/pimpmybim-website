(()=>{
  const leaf=(location.pathname.split('/').pop()||'index.html').toLowerCase();
  const path=leaf.endsWith('.html')?leaf:leaf+'.html';
  const isDoc=['docs.html','docs-app.html','architecture.html','enterprise.html'].includes(path);

  function addStyles(){
    if(document.getElementById('pmb-doc-nav-style'))return;
    const s=document.createElement('style');
    s.id='pmb-doc-nav-style';
    s.textContent=`
      .docSwitch.pmbDocSwitch{display:flex;gap:22px;align-items:flex-end;flex-wrap:wrap}
      .pmbDocGroup{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
      .pmbDocGroup>span{font-size:10px;letter-spacing:.1em;text-transform:uppercase;font-weight:900;color:var(--lime-deep);margin-right:3px}
      .pmbDocGroup a{margin:0!important}
      @media(max-width:700px){.docSwitch.pmbDocSwitch{display:grid;gap:14px}.pmbDocGroup{align-items:flex-start}.pmbDocGroup>span{flex-basis:100%}}
    `;
    document.head.appendChild(s);
  }

  function makeMegaItem(href,icon,title,subtitle,extraClass=''){
    const a=document.createElement('a');
    a.href=href;
    a.className=`megaItem ${extraClass}`.trim();
    a.innerHTML=`<i>${icon}</i><div><strong>${title}</strong><span>${subtitle}</span></div>`;
    return a;
  }

  function fixProductDocumentationLinks(){
    const revitDoc=document.querySelector('#revit .actions a[href*="docs"]');
    if(revitDoc)revitDoc.href='docs.html';
    const ifcDoc=document.querySelector('#ifc .actions a[href*="docs"]');
    if(ifcDoc)ifcDoc.href='docs-app.html';

    if(path==='downloads.html'){
      const revitCard=document.querySelector('#revit');
      const ifcCard=document.querySelector('#ifc');
      const revitLink=revitCard&&[...revitCard.querySelectorAll('a')].find(a=>/guide|documentation/i.test(a.textContent));
      const ifcLink=ifcCard&&[...ifcCard.querySelectorAll('a')].find(a=>/documentation/i.test(a.textContent));
      if(revitLink){revitLink.href='docs.html#installation';revitLink.textContent=en()?"Installation guide":"Guide d’installation";}
      if(ifcLink){ifcLink.href='docs-app.html';ifcLink.textContent=en()?'IFC documentation':'Documentation IFC';}
    }

    const ops=document.querySelector('.productOps .opsGrid');
    if(ops){
      const generic=[...ops.querySelectorAll('.opsCard')].find(a=>(a.getAttribute('href')||'').replace(/^\.\//,'')==='docs.html');
      if(generic){
        generic.classList.add('pmbOpsRevitDocs');
        const h=generic.querySelector('h3'),p=generic.querySelector('p'),b=generic.querySelector('b');
        if(h)h.textContent='Documentation Plugin Revit';
        if(p)p.textContent='Installation, modules Revit, workflows, exports et reporting.';
        if(b)b.textContent='Ouvrir la doc Revit →';
        if(!ops.querySelector('.pmbOpsIfcDocs')){
          const ifc=generic.cloneNode(true);
          ifc.href='docs-app.html';
          ifc.classList.remove('pmbOpsRevitDocs');
          ifc.classList.add('pmbOpsIfcDocs');
          const ih=ifc.querySelector('h3'),ip=ifc.querySelector('p'),ib=ifc.querySelector('b');
          if(ih)ih.textContent='Documentation Application IFC';
          if(ip)ip.textContent='Viewer, BCF, contrôles qualité, données, historique et reporting.';
          if(ib)ib.textContent='Ouvrir la doc IFC →';
          generic.insertAdjacentElement('afterend',ifc);
        }
      }
    }
  }

  function installDocSwitch(){
    if(!isDoc)return;
    const sw=document.querySelector('.docSwitch');
    if(!sw||sw.dataset.pmbSplit==='1')return;
    addStyles();
    sw.dataset.pmbSplit='1';
    sw.classList.add('pmbDocSwitch');
    const active=(file)=>path===file?' class="active"':'';
    sw.innerHTML=`
      <div class="pmbDocGroup">
        <span>${en()?'Product documentation':'Documentation produit'}</span>
        <a href="docs.html"${active('docs.html')}>${en()?'Revit plugin':'Plugin Revit'}</a>
        <a href="docs-app.html"${active('docs-app.html')}>${en()?'IFC application':'Application IFC'}</a>
      </div>
      <div class="pmbDocGroup">
        <span>${en()?'Architecture & IT':'Architecture & DSI'}</span>
        <a href="architecture.html"${active('architecture.html')}>${en()?'Technical architecture':'Architecture technique'}</a>
        <a href="enterprise.html"${active('enterprise.html')}>${en()?'Security & deployment':'Sécurité & déploiement'}</a>
      </div>`;
  }

  function addSwitchToTechnicalPages(){
    if(!['architecture.html','enterprise.html'].includes(path))return;
    if(document.querySelector('.docSwitch'))return;
    const hero=document.querySelector('.resourceHero .wrap');
    if(!hero)return;
    const sw=document.createElement('div');
    sw.className='docSwitch';
    hero.appendChild(sw);
    installDocSwitch();
  }

  const en = () => (localStorage.getItem("pmb-site-lang") || document.documentElement.lang) === "en";
  function run(){
    addSwitchToTechnicalPages();
    installDocSwitch();
    fixProductDocumentationLinks();
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();

})();