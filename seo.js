(()=>{
  if(window.__pmbSeoLoaded)return;
  window.__pmbSeoLoaded=true;
  const ORIGIN='https://pimpmybim.fr';
  const path=location.pathname||'/';
  const cleanPath=path.replace(/\/index\.html$/,'/').replace(/\.html$/,'').replace(/^\/blog$/,'/blog/');
  const canonical=ORIGIN+cleanPath;
  const localeMap={fr:'fr_FR',en:'en_GB',es:'es_ES',it:'it_IT',pt:'pt_PT',de:'de_DE'};
  const title=(document.title||'Pimp My BIM').trim();
  const description=(document.querySelector('meta[name="description"]')?.content||'Pimp My BIM — plugin Revit et plateforme IFC pour automatiser la production BIM, contrôler les données et fiabiliser les livrables IFC.').trim();
  const isBlogArticle=cleanPath.startsWith('/blog/')&&cleanPath!='/blog/'&&!cleanPath.endsWith('/');
  function meta(selector,attrs){let el=document.head.querySelector(selector);if(!el){el=document.createElement('meta');Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));document.head.appendChild(el)}return el}
  function link(selector,attrs){let el=document.head.querySelector(selector);if(!el){el=document.createElement('link');Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));document.head.appendChild(el)}return el}
  link('link[rel="canonical"]',{rel:'canonical',href:canonical}).setAttribute('href',canonical);
  meta('meta[name="robots"]',{name:'robots',content:/^\/(account|demo)(\.html)?\/?$/.test(cleanPath)?'noindex,nofollow':'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'});
  const ogType=isBlogArticle?'article':'website';
  meta('meta[property="og:type"]',{property:'og:type',content:ogType}).setAttribute('content',ogType);
  meta('meta[property="og:site_name"]',{property:'og:site_name',content:'Pimp My BIM'});
  meta('meta[property="og:title"]',{property:'og:title',content:title}).setAttribute('content',title);
  meta('meta[property="og:description"]',{property:'og:description',content:description}).setAttribute('content',description);
  meta('meta[property="og:url"]',{property:'og:url',content:canonical}).setAttribute('content',canonical);
  meta('meta[property="og:image"]',{property:'og:image',content:ORIGIN+'/assets/Logo_avec%20transparence.png'});
  meta('meta[property="og:locale"]',{property:'og:locale',content:localeMap[document.documentElement.lang]||'fr_FR'});
  meta('meta[name="twitter:card"]',{name:'twitter:card',content:'summary_large_image'});
  meta('meta[name="twitter:title"]',{name:'twitter:title',content:title}).setAttribute('content',title);
  meta('meta[name="twitter:description"]',{name:'twitter:description',content:description}).setAttribute('content',description);
  meta('meta[name="twitter:image"]',{name:'twitter:image',content:ORIGIN+'/assets/Logo_avec%20transparence.png'});
  if(!document.head.querySelector('script[type="application/ld+json"]')){
    const data=isBlogArticle?{
      '@context':'https://schema.org','@type':'Article',headline:(document.querySelector('h1')?.textContent||title).trim(),description,mainEntityOfPage:canonical,
      author:{'@type':'Person',name:'Virgile Prezeau'},publisher:{'@type':'Organization',name:'Pimp My BIM',url:ORIGIN}
    }:cleanPath==='/'?{
      '@context':'https://schema.org','@graph':[
        {'@type':'WebSite',name:'Pimp My BIM',url:ORIGIN+'/',description},
        {'@type':'SoftwareApplication',name:'PMB IFC Platform',applicationCategory:'BusinessApplication',operatingSystem:'Windows',url:ORIGIN+'/#ifc',description:'Application Windows de visualisation et de contrôle IFC.'},
        {'@type':'SoftwareApplication',name:'PMB Revit Plugin',applicationCategory:'BusinessApplication',operatingSystem:'Windows',url:ORIGIN+'/#revit',description:'Plugin Autodesk Revit en bêta privée, avec mises à jour intégrées.'}
      ]
    }:{'@context':'https://schema.org','@type':'WebPage',name:title,url:canonical,description,isPartOf:{'@type':'WebSite',name:'Pimp My BIM',url:ORIGIN+'/'}};
    const s=document.createElement('script');s.type='application/ld+json';s.textContent=JSON.stringify(data);document.head.appendChild(s);
  }
  // Refresh metadata when the documentation translator finishes, regardless of load order.
  function schemaTranslation(english,french){
    const locale=document.documentElement.lang||'fr';
    if(locale==='fr')return french;
    const index=['es','it','pt','de'].indexOf(locale);
    return window.PMBTranslations?.[english]?.[index]||english;
  }
  function syncLocalizedMetadata(){
    const currentTitle=document.title.trim();
    const currentDescription=document.querySelector('meta[name="description"]')?.content||description;
    const locale=document.documentElement.lang||'fr';
    for(const selector of ['meta[property="og:title"]','meta[name="twitter:title"]'])
      document.querySelector(selector)?.setAttribute('content',currentTitle);
    for(const selector of ['meta[property="og:description"]','meta[name="twitter:description"]'])
      document.querySelector(selector)?.setAttribute('content',currentDescription);
    document.querySelector('meta[property="og:locale"]')?.setAttribute('content',localeMap[locale]||'fr_FR');
    const schema=document.head.querySelector('script[type="application/ld+json"]');
    if(!schema)return;
    try{
      const data=JSON.parse(schema.textContent);
      if(Array.isArray(data['@graph'])){
        for(const item of data['@graph']){
          if(item['@type']==='WebSite'){
            item.description=currentDescription;
            item.inLanguage=locale;
          }
          if(item['@type']==='SoftwareApplication'){
            if(item.name==='PMB IFC Platform')
              item.description=schemaTranslation('Windows application for viewing and checking IFC files.','Application Windows de visualisation et de contrôle IFC.');
            if(item.name==='PMB Revit Plugin')
              item.description=schemaTranslation('Autodesk Revit plugin in private beta, with integrated updates.','Plugin Autodesk Revit en bêta privée, avec mises à jour intégrées.');
            item.inLanguage=locale;
          }
        }
      }else if(['Article','BlogPosting','NewsArticle'].includes(data['@type'])&&isBlogArticle&&document.querySelector('main article[lang]')){
        data.headline=(document.querySelector('main h1')?.textContent||currentTitle).trim();
        data.description=currentDescription;
        data.inLanguage=locale;
      }else if(data['@type']==='WebPage'){
        data.name=currentTitle;
        data.description=currentDescription;
        data.inLanguage=locale;
      }
      schema.textContent=JSON.stringify(data);
    }catch{}
  }
  window.addEventListener('pmb:documentation-translated',syncLocalizedMetadata);
  syncLocalizedMetadata();
})();
