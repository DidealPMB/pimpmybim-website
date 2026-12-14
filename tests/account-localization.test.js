import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../account.js", import.meta.url), "utf8");
const translationsSource = readFileSync(new URL("../translations-account.js", import.meta.url), "utf8");
const dictionary = JSON.parse(translationsSource.match(/window\.PMBAccountTranslations\s*=\s*(\{[\s\S]*?\n\});/)[1]);
for (const match of translationsSource.matchAll(/Object\.assign\(window\.PMBAccountTranslations,\s*(\{[\s\S]*?\n\})\s*\);/g)) {
  Object.assign(dictionary, JSON.parse(match[1]));
}
const prefix = source.slice(source.indexOf("const accountLocales"), source.indexOf("const API="));
const start = source.indexOf("function accountSecurityError(err){");
const end = source.indexOf("function setupPasswordGuidance()", start);
const security = source.slice(start, end);
const locales = ["fr", "en", "es", "it", "pt", "de"];
function translation(key, locale) {
  const index = locales.indexOf(locale) - 1;
  return locale === "fr" ? key : dictionary[key]?.[index] || key;
}
function setup(locale) {
  const context = vm.createContext({
    window: { PMBAccountTranslations: dictionary },
    localStorage: { getItem: () => locale },
    navigator: { language: locale },
    get: (object, ...keys) => {
      for (const key of keys) if (object && object[key] !== undefined) return object[key];
      return null;
    }
  });
  const helperStart = source.indexOf("function accountSessionsSummaryText(");
  const helperEnd = source.indexOf("function renderOtherSessions(", helperStart);
  const helpers = source.slice(helperStart, helperEnd);
  vm.runInContext(prefix + security + helpers, context);
  return context;
}

test("rate-limit messages are localized in all six languages", () => {
  for (const locale of locales) {
    const context = setup(locale);
    for (const seconds of [1, 2]) {
      const actual = vm.runInContext("accountSecurityError({status:429,retryAfter:" + seconds + ",data:{}})", context);
      const expected = translation("Trop de tentatives de connexion.", locale) + " " +
        translation("Réessayez dans ", locale) + seconds + translation(seconds === 1 ? " seconde." : " secondes.", locale);
      assert.equal(actual, expected, locale + " (" + seconds + " seconds)");
    }
  }
});

test("unknown account errors never expose raw backend messages", () => {
  for (const locale of locales) {
    const context = setup(locale);
    const actual = vm.runInContext("accountSecurityError({status:500,data:{},message:'Internal server error'})", context);
    assert.equal(actual, translation("Une erreur inattendue est survenue. Réessayez ultérieurement.", locale), locale);
  }
});

test("known API messages are translated and unknown messages use a localized fallback", () => {
  const message = "Si un compte correspond à cette adresse, un lien de réinitialisation a été envoyé.";
  const fallback = "Une erreur inattendue est survenue. Réessayez ultérieurement.";
  for (const locale of locales) {
    const context = setup(locale);
    const known = vm.runInContext("accountApiMessage(" + JSON.stringify(message) + "," + JSON.stringify(fallback) + ")", context);
    const unknown = vm.runInContext("accountApiMessage('Internal server error'," + JSON.stringify(fallback) + ")", context);
    assert.equal(known, translation(message, locale), locale + " known API message");
    assert.equal(unknown, translation(fallback, locale), locale + " unknown API message");
  }
});

test("email validation notice is passed through the account translator", () => {
  assert.match(source, /showNotice\(accountTr\("Saisissez votre adresse e-mail dans le champ de connexion\."\),"error"\)/);
});


test("account session, revocation and plan-choice notices are localized in all six languages", () => {
  for (const locale of locales) {
    const context = setup(locale);
    for (const count of [1, 2]) {
      const summary = vm.runInContext("accountSessionsSummaryText(" + count + ")", context);
      const revoked = vm.runInContext("accountSessionsRevokedText(" + count + ")", context);
      assert.ok(summary.includes(String(count)), locale + " session count");
      assert.ok(revoked.includes(String(count)) || count === 1, locale + " revoked session count");
      if (locale !== "fr") {
        assert.notEqual(summary, count === 1 ? "{{count}} autre session active. Votre session actuelle est conservée." : "{{count}} autres sessions actives. Votre session actuelle est conservée.");
        assert.notEqual(revoked, count === 1 ? "Le jeton de renouvellement d’une autre session a été révoqué." : "Les jetons de renouvellement de {{count}} autres sessions ont été révoqués.");
      }
    }
    const free = vm.runInContext("accountPlanChoiceText('IFC Viewer','yearly',true)", context);
    const paid = vm.runInContext("accountPlanChoiceText('IFC Control','yearly',false)", context);
    assert.ok(free.includes("IFC Viewer"), locale + " free plan label");
    assert.ok(paid.includes("IFC Control"), locale + " paid plan label");
    if (locale !== "fr") {
      assert.ok(!free.startsWith("Choix enregistré"), locale + " free plan translation");
      assert.ok(!paid.startsWith("Choix enregistré"), locale + " paid plan translation");
    }
  }
});
