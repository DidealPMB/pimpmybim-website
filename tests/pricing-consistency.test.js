import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const read = name => readFileSync(new URL("../" + name, import.meta.url), "utf8");
const catalogue = {
  revitPro: [790, 6900],
  revitPremium: [990, 8900],
  ifcControl: [2490, 24900],
  ifcPro: [3990, 39900],
  suite: [2990, 29900],
  suitePremium: [4990, 49900]
};
const cents = label => Math.round(Number(label.replace(" €", "").replace(",", ".")) * 100);
const locales = ["fr", "en", "es", "it", "pt", "de"];

function homepage(locale) {
  const target = { innerHTML: "", querySelectorAll: () => [] };
  const ctx = vm.createContext({
    window: {},
    localStorage: { getItem: () => locale },
    document: {
      documentElement: { lang: locale },
      readyState: "complete",
      querySelector: () => target
    }
  });
  vm.runInContext(read("translations-ui.js"), ctx);
  vm.runInContext(read("pricing-v2.js"), ctx);
  return target.innerHTML;
}

test("all six locales use the same validated homepage catalogue", () => {
  for (const locale of locales) {
    const html = homepage(locale);
    for (const [plan, expected] of Object.entries(catalogue)) {
      const match = html.match(new RegExp('data-plan="' + plan + '" data-monthly="([^"]+)" data-annual="([^"]+)"'));
      assert.ok(match, locale + ": missing " + plan);
      assert.deepEqual(match.slice(1).map(cents), expected, locale + ": " + plan);
      assert.ok(expected[1] < expected[0] * 12);
    }
    for (const plan of ["suite", "suitePremium"]) {
      const reference = html.match(new RegExp('data-plan="' + plan + '"[^>]*data-list-annual="([^"]+)"'));
      assert.equal(cents(reference[1]), catalogue[plan][0] * 12);
    }
    assert.ok(!html.includes("{{price}}"), locale + ": unresolved translation placeholder");
    assert.ok(html.includes(locale === "en" ? "24.92 €" : "24,92 €"), locale + ": annual equivalent");
    const premiumEquivalent = (Math.round(catalogue.suitePremium[1] / 12) / 100).toFixed(2);
    assert.ok(html.includes((locale === "en" ? premiumEquivalent : premiumEquivalent.replace(".", ",")) + " €"), locale + ": Premium annual equivalent");
    if (locale !== "en") assert.ok(!html.includes("equivalent to "), locale + ": untranslated annual equivalent");
  }
});

test("customer account prices match the public IFC catalogue", () => {
  const source = read("account.html");
  for (const [code, key] of [["PRO", "ifcControl"], ["PREMIUM", "ifcPro"]]) {
    const article = source.match(new RegExp('<article class="accountPlan[^"]*" data-plan="' + code + '">([\\s\\S]*?)</article>'))[1];
    const prices = article.match(/<strong data-monthly="([^"]+)" data-yearly="([^"]+)">([^<]+)<\/strong>/);
    assert.deepEqual(prices.slice(1, 3).map(cents), catalogue[key]);
    assert.equal(cents(prices[3]), catalogue[key][0]);
  }
  assert.match(source, /Tarifs indicatifs HT par utilisateur/);
});

test("IFC documentation and its five translations match the account and homepage", () => {
  const docs = read("docs-app.html");
  const ctx = vm.createContext({ window: {} });
  vm.runInContext(read("translations-docs.js"), ctx);
  for (const [name, key] of [["IFC Control", "ifcControl"], ["IFC Pro", "ifcPro"]]) {
    const [monthly, annual] = catalogue[key];
    const french = name + " — " + (monthly / 100).toFixed(2).replace(".", ",") + " € HT/mois ou " + annual / 100 + " € HT/an";
    assert.ok(docs.includes(french));
    const translations = ctx.window.PMBDocTranslations[french];
    assert.equal(translations.length, 5);
    for (const translation of translations) {
      assert.ok(translation.includes((monthly / 100).toFixed(2)) || translation.includes((monthly / 100).toFixed(2).replace(".", ",")));
      assert.ok(translation.includes(String(annual / 100)));
    }
  }
});
