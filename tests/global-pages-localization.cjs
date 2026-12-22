const { chromium } = require('playwright');
const assert = require('node:assert/strict');

const pages = [
  { path: 'index.html', label: 'homepage', frDescription: 'PMB IFC Platform : visualisez, fédérez, contrôlez et exploitez vos maquettes IFC directement sur Windows. Viewer gratuit et fonctionnalités professionnelles.' },
  { path: 'ifc.html', label: 'IFC product', frDescription: 'PMB IFC Platform : visualisez, fédérez, contrôlez et exploitez vos maquettes IFC directement sur Windows. Viewer gratuit et fonctionnalités professionnelles.' },
  { path: 'revit.html', label: 'Revit product', frDescription: 'Un plugin indépendant pour gagner du temps sur les tâches répétitives : gestion des données, codification, publication et contrôle du modèle.' },
  { path: 'ifc-it.html', label: 'IFC IT', frDescription: 'Application de bureau Windows, traitements IFC locaux et service centralisé de comptes et de licences.' },
  { path: 'docs.html', label: 'Revit documentation', frDescription: 'Documentation technique du plugin Pimp My BIM pour Autodesk Revit 2023 à 2027 : installation, modules, exports et rapports.' },
  { path: 'downloads.html', label: 'downloads', frDescription: 'Connectez-vous à votre compte PMB pour télécharger les applications Windows.' },
  { path: 'faq.html', label: 'FAQ', frDescription: 'Installation Windows, compte PMB, licences, accès gratuit IFC et compatibilité Revit : réponses aux questions fréquentes.' },
  { path: 'updates.html', label: 'release status', frDescription: 'Versions bêta Windows de PMB IFC Platform, historique des releases et compatibilité du plugin Revit.' },
  { path: 'demo.html', label: 'product demo', frDescription: 'Pimp My BIM — démonstrations IFC et Revit.' },
  { path: 'account.html', label: 'account', frDescription: 'Gérez votre compte Pimp My BIM, votre plan et vos accès depuis un espace unique.' }
];
const locales = ['fr', 'en', 'es', 'it', 'pt', 'de'];
const revitManifest = {commercialName:'PMB Revit Plugin — Beta 01',version:'1.1.0-beta.38',compatibility:'Revit 2023–2027',downloadUrl:'https://download.pimpmybim.fr/revit/beta/1.1.0-beta.38/PMB-Revit-Plugin-Beta-01-Setup.exe',sha256:'ab'.repeat(32)};
const revitVersion = `${revitManifest.commercialName} · ${revitManifest.version}`;
const ogLocales = { fr: 'fr_FR', en: 'en_GB', es: 'es_ES', it: 'it_IT', pt: 'pt_PT', de: 'de_DE' };

(async () => {
  const browser = await chromium.launch();
  const failures = [];
  try {
    for (const item of pages) {
      const baselineContext = await browser.newContext({ viewport: { width: 390, height: 900 } });
      await baselineContext.addInitScript(({ lang, path }) => { localStorage.setItem('pmb-site-lang', lang); if (path === 'downloads.html') sessionStorage.setItem('pmb-account-web-session-v1', JSON.stringify({ accessToken: 'test-token', refreshToken: 'test-refresh' })); }, { lang: 'fr', path: item.path });
      const baselinePage = await baselineContext.newPage();
      if (item.path === 'downloads.html') {
        await baselinePage.route(/\/api\/account\/me$/, route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'active', emailVerified: true }) }));
        await baselinePage.route(/\/api\/updates\/latest\?channel=beta$/, route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ version: '1.2.3', channel: 'beta', downloadUrl: 'https://download.pimpmybim.fr/beta/PMB-IFC-Platform-Setup-1.2.3.exe' }) }));
        await baselinePage.route(/\/api\/updates\/revit-latest$/, route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(revitManifest) }));
      }
      try {
        await baselinePage.goto('http://127.0.0.1:8765/' + item.path, { waitUntil: 'load' });
        await baselinePage.waitForFunction(() =>
          document.documentElement.lang === 'fr' &&
          document.querySelector('meta[property="og:locale"]')?.content === 'fr_FR' &&
          document.querySelector('meta[property="og:title"]')?.content === document.title
        );
        const baseline = await baselinePage.evaluate(() => ({
          main: document.querySelector('main')?.innerText.trim() || '',
          description: document.querySelector('meta[name="description"]')?.content || ''
        }));
        assert.ok(baseline.main, item.label + ': missing main content');
        assert.equal(baseline.description, item.frDescription, item.label + ': French reference description changed unexpectedly');

        for (const lang of locales) {
          for (const width of [390, 1440]) {
            const context = await browser.newContext({ viewport: { width, height: 900 } });
            await context.addInitScript(({ lang, path }) => { localStorage.setItem('pmb-site-lang', lang); if (path === 'downloads.html') sessionStorage.setItem('pmb-account-web-session-v1', JSON.stringify({ accessToken: 'test-token', refreshToken: 'test-refresh' })); }, { lang, path: item.path });
            const page = await context.newPage();
            const errors = [];
            if (item.path === 'downloads.html') {
              await page.route(/\/api\/account\/me$/, route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'active', emailVerified: true }) }));
              await page.route(/\/api\/updates\/latest\?channel=beta$/, route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ version: '1.2.3', channel: 'beta', downloadUrl: 'https://download.pimpmybim.fr/beta/PMB-IFC-Platform-Setup-1.2.3.exe' }) }));
              await page.route(/\/api\/updates\/revit-latest$/, route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(revitManifest) }));
            }
            page.on('pageerror', error => errors.push(error.message));
            page.on('console', message => {
              if (message.text().includes('[PMB documentation] Missing translations')) errors.push(message.text());
            });
            try {
              await page.goto('http://127.0.0.1:8765/' + item.path, { waitUntil: 'load' });
              await page.waitForFunction(({ lang, locale }) =>
                document.documentElement.lang === lang &&
                document.querySelector('meta[property="og:locale"]')?.content === locale,
                { lang, locale: ogLocales[lang] },
                { timeout: 5000 }
              );
              if (item.path === 'index.html') await page.waitForSelector('.pmbPricingIntro', { timeout: 5000 });
              if (item.path === 'downloads.html') await page.waitForFunction(revitVersion => document.querySelector('#ifcReleaseVersion')?.textContent.trim() === 'PMB IFC Platform 1.2.3' && document.querySelector('#revitReleaseVersion')?.textContent.trim() === revitVersion, revitVersion, { timeout: 5000 });
              if (item.path === 'updates.html') await page.waitForFunction(() => {
                const value = document.querySelector('#ifcHistoryList')?.textContent.trim() || '';
                return value && value !== 'Chargement des versions…' && value !== 'Loading releases…';
              }, null, { timeout: 5000 });

              const state = await page.evaluate(() => ({
                lang: document.documentElement.lang,
                title: document.title,
                description: document.querySelector('meta[name="description"]')?.content || '',
                mainText: document.querySelector('main')?.innerText.trim() || '',
                ogTitle: document.querySelector('meta[property="og:title"]')?.content || '',
                ogLocale: document.querySelector('meta[property="og:locale"]')?.content || '',
                menuLabel: document.querySelector('.mobileMenuBtn')?.getAttribute('aria-label') || '',
                menuExpanded: document.querySelector('.mobileMenuBtn')?.getAttribute('aria-expanded') || '',
                languageLabel: document.querySelector('#langToggle')?.getAttribute('aria-label') || '',
                languageOptions: [...document.querySelectorAll('#langToggle option')].map(option => option.value),
                releasePlaceholder: document.querySelector('#releaseEmail')?.placeholder || '',
                pricingIntro: document.querySelector('.pmbPricingIntro')?.textContent.trim() || '',
                standaloneIntro: document.querySelector('.pmbStandalone .lead')?.textContent.trim() || '',
                pricingDescriptions: [...document.querySelectorAll('.pmbSuiteCard .desc')].map(el => el.textContent.trim()),
                pricingPeriodLabel: document.querySelector('.pmbPricingTabs')?.getAttribute('aria-label') || '',
                pageTranslations: (() => {
                  const lang = document.documentElement.lang;
                  const index = ['es', 'it', 'pt', 'de'].indexOf(lang);
                  const expected = source => {
                    if (lang === 'fr') return { value: source, available: true };
                    if (lang === 'en') return { value: source, available: true };
                    const value = window.PMBTranslations?.[source]?.[index];
                    return { value: value || source, available: typeof value === 'string' && !!value.trim() };
                  };
                  return {
                    text: [...document.querySelectorAll('[data-pmb-en]')].map(el => {
                      const source = el.dataset.pmbEn || '';
                      const result = expected(source);
                      return { source, actual: el.textContent.trim(), expected: el.id === 'ifcReleaseVersion' ? 'PMB IFC Platform 1.2.3' : el.id === 'revitReleaseVersion' ? 'PMB Revit Plugin — Beta 01 · 1.1.0-beta.38' : el.id === 'revitInstallerStatus' ? expected('An active PMB Revit BETA licence is required.').value : result.value, available: result.available };
                    }),
                    aria: [...document.querySelectorAll('[data-pmb-aria-en]')].map(el => {
                      const source = el.dataset.pmbAriaEn || '';
                      const result = expected(source);
                      return { source, actual: el.getAttribute('aria-label') || '', expected: result.value, available: result.available };
                    }),
                    descriptions: [...document.querySelectorAll('meta[name="description"][data-pmb-content-en]')].map(el => {
                      const source = el.dataset.pmbContentEn || '';
                      const result = expected(source);
                      return { source, actual: el.content, expected: result.value, available: result.available };
                    })
                  };
                })(),
                updatesLocalization: (() => {
                  const lang = document.documentElement.lang;
                  const tr = (key, fr) => {
                    if (lang === 'fr') return fr;
                    if (lang === 'en') return key;
                    const index = ['es', 'it', 'pt', 'de'].indexOf(lang);
                    return window.PMBTranslations?.[key]?.[index] || key;
                  };
                  return {
                    heroTitle: document.querySelector('.resourceHero h1')?.textContent.trim() || '',
                    expectedHeroTitle: tr('Release status.', 'État des versions.'),
                    revitStatus: document.querySelector('#revitStatus')?.textContent.trim() || '',
                    expectedRevitStatus: tr('Private beta', 'Bêta privée'),
                    revitSummary: document.querySelector('#revitSummary')?.textContent.trim() || '',
                    expectedRevitSummary: tr('Seven beta profiles published. Update tested in Revit 2023; other profiles require runtime validation. No public initial installer yet.', 'Sept profils compilés et publiés sur le canal bêta. Mise à jour testée dans Revit 2023 ; autres profils à qualifier en conditions réelles. Installateur initial non disponible publiquement.'),
                    ifcSummary: document.querySelector('#ifcSummary')?.textContent.trim() || '',
                    expectedIfcSummary: tr('Windows application for viewing and checking IFC files. Models are processed locally. A free PMB account is required to download.', 'Application Windows de consultation et de contrôle IFC. Traitement local des maquettes. Téléchargement avec un compte PMB gratuit.'),
                    historyHeading: document.querySelector('#ifcReleaseHistory h2')?.textContent.trim() || '',
                    expectedHistoryHeading: tr('Available releases', 'Versions disponibles'),
                    historyState: document.querySelector('#ifcHistoryList')?.textContent.trim() || '',
                    expectedHistoryState: tr('Release history temporarily unavailable. See the downloads page.', 'Historique temporairement indisponible. Consultez la page de téléchargement.')
                  };
                })(),
                pricingExpected: (() => {
                  const lang = document.documentElement.lang;
                  const tr = (key, fr) => {
                    if (lang === 'fr') return fr;
                    if (lang === 'en') return key;
                    const index = ['es', 'it', 'pt', 'de'].indexOf(lang);
                    return window.PMBTranslations?.[key]?.[index] || key;
                  };
                  return {
                    intro: tr('One free and one Pro plan for each product. Prices are indicative, per user, excluding VAT. Online sales are not open yet.', 'Une offre gratuite et une offre Pro pour chaque produit. Tarifs indicatifs HT par utilisateur. L’achat en ligne n’est pas encore ouvert.'),
                    standalone: tr('A separate plugin for Revit production and automation.', 'Un plugin indépendant pour la production et l’automatisation Revit.'),
                    descriptions: [
                      tr('View, explore and coordinate IFC models.', 'Consultez, explorez et coordonnez vos maquettes IFC.'),
                      tr('The complete platform for professional BIM quality control.', 'La plateforme complète pour le contrôle qualité BIM professionnel.'),
                      tr('Discover the essential Revit tools.', 'Découvrez les outils essentiels pour Revit.'),
                      tr('Advanced tools for everyday BIM production.', 'Des outils avancés pour la production BIM au quotidien.')
                    ],
                    period: tr('Billing period', 'Période de facturation')
                  };
                })(),
                revitFeatureCount: document.querySelectorAll('#revit .featureList .featureItem').length,
                revitBadgeCount: [...document.querySelectorAll('#revit .featureList .featureItem')].filter(item => item.querySelector('b')).length,
                revitIconAlts: [...document.querySelectorAll('#revit .featureList .featureItem img')].map(img => img.alt),
                ifcIconAlts: [...document.querySelectorAll('#ifc .featureList .featureItem img')].map(img => img.alt),
                schema: (() => { try { return JSON.parse(document.head.querySelector('script[type="application/ld+json"]')?.textContent || 'null'); } catch { return null; } })(),
                overflow: document.documentElement.scrollWidth > innerWidth + 2,
                overflowElements: [...document.querySelectorAll('body *')].filter(el => { const r = el.getBoundingClientRect(); const css = getComputedStyle(el); return (r.right > innerWidth + 2 || r.left < -2) && r.width > 0 && css.position !== 'fixed'; }).slice(0, 12).map(el => ({ tag: el.tagName, id: el.id, className: typeof el.className === 'string' ? el.className : '', left: Math.round(el.getBoundingClientRect().left * 100) / 100, right: Math.round(el.getBoundingClientRect().right * 100) / 100, width: Math.round(el.getBoundingClientRect().width * 100) / 100 })),
                anchors: [...document.querySelectorAll('main a[href^="#"]')].every(a =>
                  a.hash === '' || a.hash === '#' || !!document.getElementById(a.hash.slice(1))
                )
              }));
              assert.equal(state.lang, lang);
              assert.equal(state.ogLocale, ogLocales[lang]);
              assert.deepEqual(errors, [], item.path + ': browser JavaScript errors: ' + errors.join(' | '));
              assert.ok(state.title);
              assert.ok(state.description);
              assert.equal(state.ogTitle, state.title);
              if (lang !== 'fr') {
                assert.notEqual(state.mainText, baseline.main, item.path + ': main content did not change from French');
                assert.notEqual(state.description, baseline.description, item.path + ': meta description did not change from French');
              }
              const menuLabels = { fr: 'Ouvrir le menu', en: 'Open menu', es: 'Abrir menú', it: 'Apri menu', pt: 'Abrir menu', de: 'Menü öffnen' };
              assert.equal(state.menuLabel, menuLabels[lang], 'Mobile menu accessible name');
              assert.equal(state.menuExpanded, 'false', 'Mobile menu initial expanded state');
              const languageLabels = { fr: 'Changer la langue', en: 'Change language', es: 'Cambiar idioma', it: 'Cambia lingua', pt: 'Alterar idioma', de: 'Sprache wechseln' };
              assert.equal(state.languageLabel, languageLabels[lang], 'Language selector accessible name');
              assert.deepEqual(state.languageOptions, locales, 'All six language options are available');
              if ((item.path === 'downloads.html' || item.path === 'faq.html') && lang !== 'fr') {
                for (const entry of [...state.pageTranslations.text, ...state.pageTranslations.aria, ...state.pageTranslations.descriptions]) {
                  assert.ok(entry.available, item.path + ': missing UI translation for ' + entry.source);
                  assert.equal(entry.actual, entry.expected, item.path + ': incorrect UI translation for ' + entry.source);
                }
              }
              if (item.path === 'updates.html') {
                assert.equal(state.updatesLocalization.heroTitle, state.updatesLocalization.expectedHeroTitle, 'Release page hero title localization');
                assert.equal(state.updatesLocalization.revitStatus, state.updatesLocalization.expectedRevitStatus, 'Revit release status localization');
                assert.equal(state.updatesLocalization.revitSummary, state.updatesLocalization.expectedRevitSummary, 'Revit release summary localization');
                assert.equal(state.updatesLocalization.ifcSummary, state.updatesLocalization.expectedIfcSummary, 'IFC release summary localization');
                assert.equal(state.updatesLocalization.historyHeading, state.updatesLocalization.expectedHistoryHeading, 'Release history heading localization');
                assert.equal(state.updatesLocalization.historyState, state.updatesLocalization.expectedHistoryState, 'Release history error-state localization');
              }
              if (item.path === 'index.html') {
                assert.equal(await page.locator('.mk-module-grid .mk-module').count(), 6, 'Six IFC feature categories');
                assert.equal(await page.locator('.mk-brand-stage .coreCard img').getAttribute('src'), '/assets/icons/marketing/logo.webp');
                assert.equal(await page.locator('.mk-brand-stage .orbitIcon').count(), 4);
                assert.equal(await page.locator('#ifc-demo video source').getAttribute('src'), '/assets/videos/PMB-IFC-DEMO.mp4');
                assert.equal(await page.locator('#ifc-demo video[controls][playsinline]').count(), 1);
                assert.equal(await page.locator('.mk-hero .mk-outline').getAttribute('href'), '#ifc-demo');
                assert.equal(await page.locator('a.mk-module[href^="/docs-app.html#"]').count(), 6);
                assert.equal(await page.locator('.mk-step-number').count(), 0);
                assert.equal(await page.locator('video[autoplay]').count(), 0, 'No autoplay video');
                assert.ok(state.pricingIntro, 'Homepage pricing introduction is missing');
                assert.ok(state.standaloneIntro, 'Homepage standalone introduction is missing');
                assert.equal(state.pricingIntro, state.pricingExpected.intro, 'Homepage pricing introduction localization');
                assert.equal(state.standaloneIntro, state.pricingExpected.standalone, 'Homepage standalone introduction localization');
                assert.deepEqual(state.pricingDescriptions, state.pricingExpected.descriptions, 'Homepage offer descriptions localization');
                assert.equal(state.pricingPeriodLabel, state.pricingExpected.period, 'Homepage billing-period accessible label');
                assert.equal(await page.locator('main h1').count(), 1);
                assert.equal(await page.locator('.mk-hero .mk-primary').getAttribute('href'), '/downloads.html#ifc');
                assert.equal(await page.locator('.globalLinks .ifcNavLink').getAttribute('href'), '/ifc.html');
                assert.equal(await page.locator('.globalLinks .revitNavLink').getAttribute('href'), '/revit.html');
              }
              if (width === 390) {
                await page.click('.mobileMenuBtn');
                await page.waitForFunction(() => document.querySelector('.mobileMenuBtn')?.getAttribute('aria-expanded') === 'true');
                const closeLabels = { fr: 'Fermer le menu', en: 'Close menu', es: 'Cerrar menú', it: 'Chiudi menu', pt: 'Fechar menu', de: 'Menü schließen' };
                assert.equal(await page.locator('.mobileMenuBtn').getAttribute('aria-label'), closeLabels[lang]);
                await page.click('.mobileMenuBtn');
                await page.waitForFunction(() => document.querySelector('.mobileMenuBtn')?.getAttribute('aria-expanded') === 'false');
              }
              assert.ok(state.schema, 'Missing JSON-LD structured data');
              const schemaNodes = Array.isArray(state.schema['@graph']) ? state.schema['@graph'] : [state.schema];
              if (item.path === 'index.html') {
                const website = schemaNodes.find(node => node?.['@type'] === 'WebSite');
                const applications = schemaNodes.filter(node => node?.['@type'] === 'SoftwareApplication');
                assert.ok(website, 'Missing WebSite structured data');
                assert.equal(website.description, state.description);
                assert.equal(website.inLanguage, lang);
                assert.equal(applications.length, 2, 'Expected both PMB software applications in structured data');
                assert.ok(applications.every(node => node.inLanguage === lang && !!node.description), 'SoftwareApplication structured data is not localized');
                if (lang !== 'fr') {
                  assert.notEqual(applications.find(node => node.name === 'PMB IFC Platform')?.description, 'Application Windows de visualisation et de contrôle IFC.');
                  assert.notEqual(applications.find(node => node.name === 'PMB Revit Plugin')?.description, 'Plugin Autodesk Revit en bêta privée, avec mises à jour intégrées.');
                }
              } else {
                const webPage = schemaNodes.find(node => node?.['@type'] === 'WebPage');
                assert.ok(webPage, 'Missing WebPage structured data');
                assert.equal(webPage.name, state.title);
                assert.equal(webPage.description, state.description);
                assert.equal(webPage.inLanguage, lang);
              }
              assert.equal(state.anchors, true, 'Broken in-page anchor');
              if (state.overflow) console.error('Overflow elements', item.path, lang, width, state.overflowElements);
              assert.equal(state.overflow, false, 'Horizontal viewport overflow');
              assert.deepEqual(errors, []);
              console.log('PASS', item.path, lang, width);
            } catch (error) {
              failures.push(item.path + ' ' + lang + ' ' + width + ': ' + error.message);
              console.error('FAIL', item.path, lang, width, error.message);
            } finally {
              await context.close();
            }
          }
        }
      } finally {
        await baselineContext.close();
      }
    }

    // Exercise genuine click/tap navigation, including a tablet using the desktop header.
    for (const width of [390, 1024, 1440]) {
      const interactionContext = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: width !== 1440, reducedMotion: 'reduce' });
      try {
        await interactionContext.addInitScript(() => {
          localStorage.setItem('pmb-site-lang', 'fr');
          localStorage.setItem('pmb-analytics-consent-v2', JSON.stringify({ analytics: false, necessary: true, ts: Date.now() }));
        });
        const page = await interactionContext.newPage();
        const url = 'http://127.0.0.1:8765';
        await page.goto(url + '/index.html');
        await page.waitForSelector('.pmbPricingTabs');
        await page.locator('.mk-brand-stage .coreCard img').evaluate(img => img.decode());
        await page.locator('.mk-module-icon').first().scrollIntoViewIfNeeded();
        await page.locator('.mk-module-icon').last().scrollIntoViewIfNeeded();
        await page.waitForFunction(() => [...document.querySelectorAll('.mk-module-icon')].every(img => img.complete && img.naturalWidth > 0));
        await page.evaluate(() => scrollTo(0,0));
        if (width <= 900) await page.locator('.mobileMenuBtn').click();
        const resources = page.locator('.resourcesBtn');
        await resources.click();
        assert.equal(await resources.getAttribute('aria-expanded'), 'true');
        await page.locator('.resourceMenu a').first().waitFor({ state: 'visible' });
        await resources.click();
        assert.equal(await resources.getAttribute('aria-expanded'), 'false');
        await resources.click();
        await page.keyboard.press('Escape');
        assert.equal(await resources.getAttribute('aria-expanded'), 'false');
        if (width <= 900) await page.locator('.mobileMenuBtn').click();
        await page.locator('.mk-hero .mk-outline').click();
        await page.waitForURL(/index\.html#ifc-demo$/);
        await page.locator('#ifc-demo video').waitFor({ state: 'visible' });
        const demoWidth = await page.locator('#ifc-demo video').evaluate(el => el.getBoundingClientRect().width);
        assert.ok(demoWidth >= Math.min(width * .85, 1000), 'IFC video should occupy the available width');
        await page.goto(url + '/index.html');
        await page.locator('a.mk-module').first().click();
        await page.waitForURL(/docs-app\.html#viewer$/);
        await page.locator('#viewer').waitFor({ state: 'attached' });
        await page.goto(url + '/index.html');
        await page.locator('.mk-hero .mk-primary').click();
        // Unauthenticated downloads intentionally redirect straight to sign-in.
        await page.waitForURL(/account\.html\?returnTo=downloads/);
        await page.locator('#loginForm').waitFor({ state: 'visible' });
        await page.goto(url + '/index.html');
        await page.locator('.pmbPricingTabs [data-period="annual"]').click();
        assert.equal(await page.locator('.pmbPricingTabs [data-period="annual"]').getAttribute('aria-pressed'),'true');
        console.log('PASS homepage interactions, branding and account gate', width);
      } finally { await interactionContext.close(); }
    }

    // Verify that the shared language selector persists a user-initiated change across reloads.
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    try {
      await context.addInitScript(() => { if (!localStorage.getItem('pmb-site-lang')) localStorage.setItem('pmb-site-lang', 'fr'); });
      const page = await context.newPage();
      await page.goto('http://127.0.0.1:8765/index.html', { waitUntil: 'load' });
      await page.waitForFunction(() => document.documentElement.lang === 'fr' && !!document.querySelector('#langToggle'));
      await page.selectOption('#langToggle', 'de');
      await page.waitForFunction(() => document.documentElement.lang === 'de' && localStorage.getItem('pmb-site-lang') === 'de');
      await page.reload({ waitUntil: 'load' });
      await page.waitForFunction(() => document.documentElement.lang === 'de');
      await page.goto('http://127.0.0.1:8765/demo.html', { waitUntil: 'load' });
      await page.waitForFunction(() => document.documentElement.lang === 'de');
      console.log('PASS global language persistence across reload and page navigation');
    } finally {
      await context.close();
    }
  } finally {
    await browser.close();
  }
  assert.deepEqual(failures, []);
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
