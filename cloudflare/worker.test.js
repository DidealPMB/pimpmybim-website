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

test("a failing R2 binding falls back to the validated public release feed", async (context) => {
  context.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(url, "https://download.pimpmybim.fr/beta/latest.json");
    return Response.json(release);
  });
  const response = await worker.fetch(
    new Request("https://pimpmybim.fr/api/updates/latest?channel=beta"),
    { ...environment(), DOWNLOADS: { get: async () => { throw new Error("R2 unavailable"); } } },
  );
  assert.equal(response.status, 200);
  assert.equal((await response.json()).version, release.version);
});

test("valid R2 binding remains preferred", async (context) => {
  context.mock.method(globalThis, "fetch", async () => { throw new Error("Unexpected fallback"); });
  const response = await worker.fetch(
    new Request("https://pimpmybim.fr/api/updates/latest?channel=beta"),
    { ...environment(), DOWNLOADS: { get: async () => ({ json: async () => release }) } },
  );
  assert.equal(response.status, 200);
});

test("invalid metadata on both sources remains rejected", async (context) => {
  const invalid = { ...release, sha256: "invalid" };
  context.mock.method(globalThis, "fetch", async () => Response.json(invalid));
  const response = await worker.fetch(
    new Request("https://pimpmybim.fr/api/updates/latest?channel=beta"),
    { ...environment(), DOWNLOADS: { get: async () => ({ json: async () => invalid }) } },
  );
  assert.equal(response.status, 502);
});
