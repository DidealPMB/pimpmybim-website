import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");

function readDictionary(path, name) {
  const source = read(path);
  const initial = source.match(new RegExp("window\\." + name + "\\s*=\\s*(\\{[\\s\\S]*?\\n\\});"));
  assert.ok(initial, path + ": dictionary assignment not found");
  const dictionary = JSON.parse(initial[1]);
  const additions = new RegExp("Object\\.assign\\(window\\." + name + ",\\s*(\\{[\\s\\S]*?\\n\\})\\s*\\);", "g");
  for (const match of source.matchAll(additions)) Object.assign(dictionary, JSON.parse(match[1]));
  return dictionary;
}

const ui = readDictionary("../translations-ui.js", "PMBTranslations");
const account = readDictionary("../translations-account.js", "PMBAccountTranslations");
const docs = readDictionary("../translations-docs.js", "PMBDocTranslations");

function assertDictionary(dictionary, count, label) {
  for (const [key, values] of Object.entries(dictionary)) {
    assert.ok(Array.isArray(values), label + ": " + key + " must be an array");
    assert.equal(values.length, count, label + ": " + key + " has the wrong locale count");
    values.forEach((value, index) => {
      assert.equal(typeof value, "string", label + ": " + key + " locale " + index + " must be text");
      assert.ok(value.trim(), label + ": " + key + " locale " + index + " must not be empty");
    });
  }
}

test("global UI dictionary contains complete ES/IT/PT/DE values", () => {
  assertDictionary(ui, 4, "PMBTranslations");
});

test("account dictionary contains complete EN/ES/IT/PT/DE values", () => {
  assertDictionary(account, 5, "PMBAccountTranslations");
});

test("documentation dictionary contains complete EN/ES/IT/PT/DE values", () => {
  assertDictionary(docs, 5, "PMBDocTranslations");
});

test("dynamic global UI translation calls resolve to dictionary keys", () => {
  const files = [
    "../site-shell.js",
    "../pricing-v2.js",
    "../ifc-downloads.js",
    "../consent.js",
    "../updates.html",
    "../docs-navigation.js",
    "../app.js"
  ];
  for (const path of files) {
    const source = read(path);
    const keys = [...source.matchAll(/(?:pmbTr|tr)\(["']([^"']+)["']\)/g)].map(match => match[1]);
    for (const key of new Set(keys)) {
      assert.ok(Object.hasOwn(ui, key), path + ": missing PMBTranslations key " + key);
    }
  }
});

test("account runtime translation calls resolve to account dictionary keys", () => {
  const source = read("../account.js");
  const keys = [...source.matchAll(/accountTr\(["']([^"']+)["']\)/g)].map(match => match[1]);
  for (const key of new Set(keys)) {
    assert.ok(Object.hasOwn(account, key), "account.js: missing PMBAccountTranslations key " + key);
  }
});

test("downloads and FAQ data attributes resolve to global UI dictionary keys", () => {
  for (const path of ["../downloads.html", "../faq.html"]) {
    const source = read(path);
    const keys = [...source.matchAll(/data-pmb-(?:en|aria-en|content-en)="([^"]+)"/g)].map(match => match[1]);
    for (const key of new Set(keys)) {
      assert.ok(Object.hasOwn(ui, key), path + ": missing PMBTranslations key " + key);
    }
  }
});

test("homepage uses the plural DOM helper for collection iteration", () => {
  const source = read("../app.js");
  assert.doesNotMatch(source, /(^|[^$])\$\([^)]*\)\.(?:forEach|map|filter)/);
});
