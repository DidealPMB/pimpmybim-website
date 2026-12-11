(() => {
  const elements = [...document.querySelectorAll('[data-pmb-en]')].map(el => ({el, fr:el.textContent}));
  const render = () => {
    const en = (localStorage.getItem('pmb-site-lang') || document.documentElement.lang) === 'en';
    elements.forEach(({el,fr}) => { el.textContent = en ? el.dataset.pmbEn : fr; });
  };
  render();
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
