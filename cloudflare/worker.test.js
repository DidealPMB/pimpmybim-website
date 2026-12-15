import assert from "node:assert/strict";
import test from "node:test";

import worker from "./worker.js";


const release = {
  channel: "beta",
  version: "1.0.0-beta.1",
  downloadUrl: "https://download.pimpmybim.fr/beta/PMB-IFC-Platform-Setup-1.0.0-beta.1.exe",
  sha256: "ABCDEF0123456789ABCDEF0123456789ABCDEF0123456789ABCDEF0123456789",
  releaseNotes: "PMB IFC Platform 1.0 — Bêta 1",
  publishedAtUtc: "2026-11-29T09:30:00Z",
};

function environment() {
  return {
    ASSETS: {
      fetch: async () => new Response("asset", { status: 200 }),
    },
  };
}

test("the configured Worker serves the validated R2 release feed", async (context) => {
  context.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(url, "https://download.pimpmybim.fr/beta/latest.json");
    return Response.json(release);
  });

  const response = await worker.fetch(
    new Request("https://pimpmybim.fr/api/updates/latest?channel=beta"),
    environment(),
  );

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), {
    ...release,
    sha256: release.sha256.toLowerCase(),
    mandatory: false,
  });
});

test("invalid release metadata fails closed", async (context) => {
  context.mock.method(globalThis, "fetch", async () => Response.json({
    ...release,
    downloadUrl: "https://example.test/setup.exe",
  }));

  const response = await worker.fetch(
    new Request("https://pimpmybim.fr/api/updates/latest?channel=beta"),
    environment(),
  );

  assert.equal(response.status, 502);
});

test("non-API requests still use the static asset binding", async () => {
  const response = await worker.fetch(
    new Request("https://pimpmybim.fr/downloads.html"),
    environment(),
  );

  assert.equal(await response.text(), "asset");
});

test("an active beta account receives the validated Revit installer", async (context) => {
  const manifest = {
    channel: "beta",
    commercialName: "PMB Revit Plugin — Beta 01",
    version: "1.1.0-beta.38",
    compatibility: "Revit 2023–2027",
    downloadUrl: "https://download.pimpmybim.fr/revit/beta/1.1.0-beta.38/PMB-Revit-Plugin-Beta-01-Setup.exe",
    sha256: "43b603dd691a5f5baadfea242c9e27872b3d31b9023aa36c7c429dee7f47add2",
    size: 9069244,
    compiledProfiles: ["Revit 2023 / net48", "Revit 2027 / net10"],
    validatedHosts: ["Revit 2023"],
  };
  let call = 0;
  context.mock.method(globalThis, "fetch", async (url, options) => {
    call += 1;
    if (call === 1) {
      assert.equal(url, "https://license.pimpmybim.fr/api/account/me");
      assert.equal(options.headers.Authorization, "Bearer beta-token");
      return Response.json({ licenses: [{ status: "Active", isBetaAccess: true }] });
    }
    assert.equal(url, "https://download.pimpmybim.fr/revit/beta/installer/latest.json");
    return Response.json(manifest);
  });

  const response = await worker.fetch(new Request(
    "https://pimpmybim.fr/api/downloads/revit-beta",
    { headers: { Authorization: "Bearer beta-token" } },
  ), environment());

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), {
    commercialName: manifest.commercialName,
    version: manifest.version,
    compatibility: manifest.compatibility,
    downloadUrl: manifest.downloadUrl,
    sha256: manifest.sha256,
    size: manifest.size,
    compiledProfiles: manifest.compiledProfiles,
    validatedHosts: manifest.validatedHosts,
  });
});

test("a Free account cannot retrieve the Revit beta installer", async (context) => {
  context.mock.method(globalThis, "fetch", async () => Response.json({
    licenses: [{ status: "Active", isBetaAccess: false, planCode: "FREE" }],
  }));

  const response = await worker.fetch(new Request(
    "https://pimpmybim.fr/api/downloads/revit-beta",
    { headers: { Authorization: "Bearer free-token" } },
  ), environment());

  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), { code: "BETA_ACCESS_REQUIRED" });
});
