import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const read = name => readFileSync(new URL("../" + name, import.meta.url), "utf8");
const catalogue = { ifcPro: [4990, 49900], revitPro: [990, 8900] };
const cents = label => Math.round(Number(label.replace(" €", "").replace(",", ".")) * 100);
const locales = ["fr", "en", "es", "it", "pt", "de"];
function homepage(locale) {
  const handlers = {};
  const buttons = ["monthly", "annual"].map(period => ({
    dataset: { period }, attrs: {}, classList: { toggle() {} },
    setAttribute(k,v) { this.attrs[k] = v; },
    addEventListener(_event, handler) { handlers[period] = handler; }
  }));
  const paid = [], secondary = [];
  const target = {
    html: "",
    set innerHTML(html) {
      this.html = html;
      for (const match of html.matchAll(/data-plan="([^"]+)" data-monthly="([^"]+)" data-annual="([^"]+)" data-list-annual="([^"]+)"/g)) {
        const [, plan, monthly, annual, listAnnual] = match;
        paid.push({ dataset:{ plan, monthly, annual, listAnnual }, innerHTML:"" });
      }
      for (const match of html.matchAll(/class="pmbAnnual" data-monthly="([^"]+)" data-annual="([^"]+)"/g)) {
        secondary.push({dataset:{monthly:match[1],annual:match[2]},textContent:""});
      }
    },
    querySelectorAll(selector) {
      if (selector === ".pmbPricingTabs button") return buttons;
      if (selector === ".pmbSuitePrice[data-monthly]") return paid;
      if (selector === ".pmbAnnual[data-monthly]") return secondary;
      return [];
    }
  };
  const ctx=vm.createContext({
    window:{},localStorage:{getItem:()=>locale},
    document:{documentElement:{lang:locale},readyState:"complete",querySelector:()=>target}
  });
  vm.runInContext(read("translations-ui.js"),ctx);
  vm.runInContext(read("pricing-v2.js"),ctx);
  return {html:target.html,buttons,paid,secondary,handlers};
}
test("exactly Free and Pro per product in all six languages, with validated amounts",()=>{
  for (const locale of locales) {
    const {html,paid}=homepage(locale);
    assert.deepEqual([...html.matchAll(/data-plan="([^"]+)"/g)].map(m=>m[1]),["ifcFree","ifcPro","revitFree","revitPro"]);
    for (const code of ["ifcFree","revitFree"]) assert.match(html,new RegExp('data-plan="'+code+'">0 €'));
    assert.equal(paid.length,2);
    for(const el of paid) {
      const expected=catalogue[el.dataset.plan];
      assert.deepEqual([cents(el.dataset.monthly),cents(el.dataset.annual)],expected);
      assert.equal(cents(el.dataset.listAnnual),expected[0]*12);
      assert.ok(expected[1]<expected[0]*12);
      const eq=(Math.round(expected[1]/12)/100).toFixed(2);
      assert.ok(html.includes((locale==="en"?eq:eq.replace(".",","))+" €"));
    }
    assert.doesNotMatch(html,/BIM Suite|Revit Premium|IFC Control|{{price}}/);
    if(locale!=="en")assert.doesNotMatch(html,/equivalent to /);
    assert.doesNotMatch(html,/14[ -](?:day|jours|días|giorni|dias|tägig)|pmbTrialNote/i);
  }
});
test("billing toggle updates both paid plans and accessible selected state",()=>{
  for (const locale of locales) {
    const {buttons,paid,secondary,handlers}=homepage(locale);
    handlers.annual();
    assert.deepEqual(buttons.map(b=>b.attrs["aria-pressed"]),["false","true"]);
    for (const el of paid) {
      assert.ok(el.innerHTML.includes(el.dataset.annual));
      assert.ok(el.innerHTML.includes(el.dataset.listAnnual));
      assert.match(el.innerHTML,/<del title=/);
    }
    for (const el of secondary) assert.equal(el.textContent,el.dataset.annual);
    handlers.monthly();
    assert.deepEqual(buttons.map(b=>b.attrs["aria-pressed"]),["true","false"]);
    for(const el of paid) {
      assert.ok(el.innerHTML.includes(el.dataset.monthly));
      assert.doesNotMatch(el.innerHTML,/<del/);
    }
    for (const el of secondary) assert.equal(el.textContent,el.dataset.monthly);
  }
});
test("customer portal lists exactly the two IFC offers, preserving technical PREMIUM code",()=>{
  const source=read("account.html");
  assert.deepEqual([...source.matchAll(/<article class="accountPlan[^"]*" data-plan="([^"]+)"/g)].map(m=>m[1]),["FREE","PREMIUM"]);
  assert.match(source,/<h4>IFC Free<\/h4>/);
  assert.match(source,/<h4>IFC Pro<\/h4>/);
  const article=source.match(/<article class="accountPlan[^"]*" data-plan="PREMIUM">([\s\S]*?)<\/article>/)[1];
  const prices=article.match(/<strong data-monthly="([^"]+)" data-yearly="([^"]+)">([^<]+)<\/strong>/);
  assert.deepEqual(prices.slice(1,3).map(cents),catalogue.ifcPro);
  assert.equal(cents(prices[3]),catalogue.ifcPro[0]);
  assert.match(article,/accountPlanCode">PRO</);
  assert.match(source,/Tarifs indicatifs HT par utilisateur/);
});
test("IFC docs, its five translations, FAQ and commercial terms match the simplified offers",()=>{
  const docs=read("docs-app.html");
  const ctx=vm.createContext({window:{}});
  vm.runInContext(read("translations-docs.js"),ctx);
  const french="IFC Pro — 49,90 € HT/mois ou 499 € HT/an";
  assert.ok(docs.includes(french));
  assert.ok(docs.includes("IFC Free — 0 €"));
  assert.doesNotMatch(docs,/IFC Control —|39,90 € HT|Essai IFC Pro|14 jours/);
  const translations=ctx.window.PMBDocTranslations[french];
  assert.equal(translations.length,5);
  for(const translation of translations) {
    assert.match(translation,/49[,.]90/);
    assert.match(translation,/499/);
  }
  assert.doesNotMatch(read("faq.html"),/Free \/ Pro \/ Premium|Viewer \/ Control \/ Pro|Stancer/);
  assert.doesNotMatch(read("legal.html"),/<b>PMB Premium<\/b>|Stancer/);
});
