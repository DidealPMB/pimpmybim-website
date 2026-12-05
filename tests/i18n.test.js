import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const source = await readFile(new URL("../i18n.js", import.meta.url), "utf8");

test("website language selector exposes all six supported locales", () => {
  for (const locale of ["fr", "en", "de", "es", "it", "pt"]) {
    assert.match(source, new RegExp('"'+locale+'"'));
  }
  assert.match(source, /id="langToggle"/);
  assert.match(source, /pmb-site-lang/);
});

test("additional homepage locales include the core product sections", () => {
  for (const locale of ["de", "es", "it", "pt"]) {
    assert.match(source, new RegExp("\\n    "+locale+":\\{"));
  }
  for (const key of ["hero:", "metrics:", "revit:", "ifc:", "pricing:", "ops:", "release:", "cta:", "footer:"]) {
    assert.ok(source.includes(key), "Missing translation section: "+key);
  }
});
