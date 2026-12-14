(() => {
 const locales=['fr','en','es','it','pt','de'];
 const elements=[...document.querySelectorAll('[data-pmb-en]')].map(el=>({el,fr:el.textContent,last:el.textContent}));
 const labels=[...document.querySelectorAll('[data-pmb-aria-en]')].map(el=>({el,fr:el.getAttribute('aria-label')}));
 const descriptions=[...document.querySelectorAll('meta[name="description"][data-pmb-content-en]')].map(el=>({el,fr:el.content,en:el.dataset.pmbContentEn}));
 function render(){
  const l=localStorage.getItem('pmb-site-lang')||document.documentElement.lang;
  const tr=(fr,en)=>l==='fr'?fr:(window.PMBTranslations?.[en]?.[locales.indexOf(l)-2]||en);
  elements.forEach(item=>{if(item.el.textContent===item.last){item.last=tr(item.fr,item.el.dataset.pmbEn);item.el.textContent=item.last;}});
  labels.forEach(({el,fr})=>el.setAttribute('aria-label',tr(fr,el.dataset.pmbAriaEn)));
  descriptions.forEach(({el,fr,en})=>{el.content=tr(fr,en)});
  window.dispatchEvent(new Event('pmb:documentation-translated'));
 }
 render();
 window.addEventListener('pmb:translations-ready',render);
 new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
