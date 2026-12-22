(() => {
  const locale = localStorage.getItem('pmb-site-lang') || document.documentElement.lang;
  const en = locale !== 'fr';
  const pmbTr = s => window.PMBTranslations?.[s]?.[['es','it','pt','de'].indexOf(locale)] || s;

  // Commercial catalogue, in cents per user, excluding VAT.
  // Technical entitlement codes remain independent of these public offers.
  const prices = {
    ifcPro: { monthly: 4990, annual: 49900 },
    revitPro: { monthly: 990, annual: 8900 }
  };
  const money = cents => (cents / 100).toFixed(cents % 100 ? 2 : 0).replace('.', ',') + ' €';
  const monthlyEquivalent = annual => {
    const formatted = (Math.round(annual / 12) / 100).toFixed(2).replace('.', locale === 'en' ? '.' : ',') + ' €';
    return (en ? pmbTr("equivalent to {{price}} / month") : "soit {{price}} / mois").replace('{{price}}', formatted);
  };
  const paidPrice = key => {
    const {monthly, annual} = prices[key];
    return `<div class="pmbSuitePrice" data-plan="${key}" data-monthly="${money(monthly)}" data-annual="${money(annual)}" data-list-annual="${money(monthly * 12)}">${money(monthly)} <small>${en ? pmbTr("/ month") : "/ mois"}</small></div>
      <div class="pmbAnnual" data-monthly="${money(annual)} / ${en ? pmbTr("year") : "an"}" data-annual="${monthlyEquivalent(annual)}">${money(annual)} / ${en ? pmbTr("year") : "an"}</div>`;
  };
  const freePrice = key => `<div class="pmbSuitePrice" data-plan="${key}">0 €</div><div class="pmbAnnual">${en ? pmbTr("Free") : "Gratuit"}</div>`;
  const access = (product, primary = false) => `<a class="btn${primary ? ' primary' : ''}" href="downloads.html#${product}">${en ? pmbTr("See access options") : "Voir les modalités d’accès"}</a>`;
  const html = `<div class="wrap">
    <div class="sectionHead"><div><div class="kicker">${en ? pmbTr("PRICING") : "TARIFS"}</div>
      <h2>${en ? pmbTr("Two products. Free or Pro.") : "Deux produits. Free ou Pro."}</h2></div>
      <p class="pmbPricingIntro">${en ? pmbTr("One free and one Pro plan for each product. Prices are indicative, per user, excluding VAT. Online sales are not open yet.") : "Une offre gratuite et une offre Pro pour chaque produit. Tarifs indicatifs HT par utilisateur. L’achat en ligne n’est pas encore ouvert."}</p>
    </div>
    <div class="pmbPricingTabs" role="group" aria-label="${en ? pmbTr("Billing period") : "Période de facturation"}">
      <button type="button" class="active" aria-pressed="true" data-period="monthly">${en ? pmbTr("Monthly") : "Mensuel"}</button>
      <button type="button" aria-pressed="false" data-period="annual">${en ? pmbTr("Annual") : "Annuel"}</button>
    </div>
    <h3 class="pmbProductHeading">PMB IFC Platform</h3>
    <div class="pmbSuiteGrid">
      <article class="pmbSuiteCard"><h4>IFC Free</h4>
        <p class="desc">${en ? pmbTr("View, explore and coordinate IFC models.") : "Consultez, explorez et coordonnez vos maquettes IFC."}</p>
        ${freePrice("ifcFree")}
        <ul><li>${en ? pmbTr("IFC Viewer") : "Viewer IFC"}</li>
          <li>${en ? pmbTr("Model federation and IFC properties") : "Fédération de maquettes et propriétés IFC"}</li>
          <li>${en ? pmbTr("BCF & Issues") : "Gestion BCF"}</li>
          <li>${en ? pmbTr("No credit card required") : "Accès sans carte bancaire"}</li></ul>
        ${access("ifc")}
      </article>
      <article class="pmbSuiteCard featured"><h4>IFC Pro</h4>
        <p class="desc">${en ? pmbTr("The complete platform for professional BIM quality control.") : "La plateforme complète pour le contrôle qualité BIM professionnel."}</p>
        ${paidPrice("ifcPro")}
        <ul><li>${en ? pmbTr("Everything in IFC Free") : "Toutes les fonctionnalités IFC Free"}</li>
          <li>${en ? pmbTr("Quality rules and analyses") : "Règles et analyses qualité"}</li>
          <li>Smart Views</li>
          <li>${en ? pmbTr("Version comparison and georeferencing") : "Comparaison de versions et géoréférencement"}</li>
          <li>${en ? pmbTr("Quantities and planning") : "Quantités et planning"}</li>
          <li>${en ? pmbTr("IFC optimization and Data Manager") : "Optimiseur IFC et Data Manager"}</li>
          <li>${en ? pmbTr("Analysis history and reports") : "Historique des analyses et rapports"}</li></ul>
        <p class="pmbTrialNote">${en ? pmbTr("A 14-day Pro trial is planned for the commercial launch.") : "Essai Pro de 14 jours prévu au lancement commercial."}</p>
        ${access("ifc", true)}
      </article>
    </div>
    <div class="pmbStandalone">
      <h3 class="pmbProductHeading">PMB Revit Plugin</h3>
      <p class="lead">${en ? pmbTr("A separate plugin for Revit production and automation.") : "Un plugin indépendant pour la production et l’automatisation Revit."}</p>
      <div class="pmbSuiteGrid pmbRevitGrid">
        <article class="pmbSuiteCard"><h4>Revit Free</h4>
          <p class="desc">${en ? pmbTr("Discover the essential Revit tools.") : "Découvrez les outils essentiels pour Revit."}</p>
          ${freePrice("revitFree")}
          <ul><li>${en ? pmbTr("Essential Revit modules") : "Modules Revit essentiels"}</li></ul>${access("revit")}
        </article>
        <article class="pmbSuiteCard featured"><h4>Revit Pro</h4>
          <p class="desc">${en ? pmbTr("Advanced tools for everyday BIM production.") : "Des outils avancés pour la production BIM au quotidien."}</p>
          ${paidPrice("revitPro")}
          <ul><li>${en ? pmbTr("Everything in Revit Free") : "Toutes les fonctionnalités Revit Free"}</li>
            <li>${en ? pmbTr("Advanced Revit automation") : "Automatisations Revit avancées"}</li></ul>${access("revit", true)}
        </article>
      </div>
    </div>
    <p class="pmbPricingNote">${en ? pmbTr("The IFC beta can be downloaded with a free account; advanced access is assigned separately. Paid plans and online purchases will open at launch.") : "La bêta IFC est téléchargeable avec un compte gratuit ; les droits avancés sont attribués séparément. Les abonnements payants et l’achat en ligne ouvriront au lancement."}</p>
  </div>`;
  function init() {
    const target = document.querySelector('#pricing');
    if (!target) return;
    target.innerHTML = html;
    const buttons = target.querySelectorAll('.pmbPricingTabs button');
    buttons.forEach(btn => btn.addEventListener('click', () => {
      buttons.forEach(b => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      const annual = btn.dataset.period === 'annual';
      target.querySelectorAll('.pmbSuitePrice[data-monthly]').forEach(el => {
        el.innerHTML = annual
          ? `<del title="${en ? pmbTr("12 monthly payments") : "12 mensualités"}">${el.dataset.listAnnual}</del> ${el.dataset.annual} <small>${en ? pmbTr("/ year") : "/ an"}</small>`
          : `${el.dataset.monthly} <small>${en ? pmbTr("/ month") : "/ mois"}</small>`;
      });
      target.querySelectorAll('.pmbAnnual[data-monthly]').forEach(el => el.textContent = annual ? el.dataset.annual : el.dataset.monthly);
    }));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
