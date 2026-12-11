// Translate the Revit download card using the site's existing language state.
(() => {
  const root = document.documentElement;
  const card = document.getElementById("revit");
  if (!card) return;
  const texts = Array.from(card.querySelectorAll("[data-revit-en]"), el => ({ el, fr: el.textContent, en: el.dataset.revitEn }));
  const labels = Array.from(card.querySelectorAll("[data-revit-aria-en]"), el => ({ el, fr: el.getAttribute("aria-label"), en: el.dataset.revitAriaEn }));
  function render() {
    const language = root.lang === "en" ? "en" : "fr";
    texts.forEach(item => { item.el.textContent = item[language]; });
    labels.forEach(item => { item.el.setAttribute("aria-label", item[language]); });
  }
  render();
  new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ["lang"] });
})();
