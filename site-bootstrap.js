// Shared site initialization, independent of analytics consent.
(() => {
  if (window.__pmbBootstrapLoaded) return;
  window.__pmbBootstrapLoaded = true;
  const load = (path) => new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = path + (path==='/seo.js'?'?v=20261222-refonte1':(['/pricing-v2.js','/translations-ui.js'].includes(path)?'?v=20261222-refonte1':'?v=20261222-refonte1'));
    script.onload = resolve;
    script.onerror = () => { console.warn('PMB: unable to load', path); resolve(); };
    document.head.appendChild(script);
  });
  async function init() {
    await load('/translations-ui.js');
    await load('/consent.js');
    await load('/site-shell.js');
    await load('/docs-navigation.js');
    if (document.querySelector('#pricing')) await load('/pricing-v2.js');
  }
  load('/seo.js');
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
