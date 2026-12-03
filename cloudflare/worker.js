const UPSTREAM_ORIGIN = "https://license.pimpmybim.fr";
const ACCOUNT_PREFIX = "/api/account";
const UPDATE_PATH = "/api/updates/latest";
const RELEASE_ORIGIN = "https://download.pimpmybim.fr";
const RELEASE_CHANNELS = new Set(["beta", "stable"]);
const VERSION_PATTERN = /^\d+\.\d+\.\d+(?:-[\w.-]+)?$/;

function isAccountApi(pathname) {
  return pathname === ACCOUNT_PREFIX || pathname.startsWith(ACCOUNT_PREFIX + "/");
}

async function proxyAccountRequest(request) {
  const incomingUrl = new URL(request.url);
  const upstreamUrl = new URL(incomingUrl.pathname + incomingUrl.search, UPSTREAM_ORIGIN);

  const headers = new Headers(request.headers);
  headers.set("Accept", headers.get("Accept") || "application/json");
  headers.delete("Host");

  const init = {
    method: request.method,
    headers,
    redirect: "manual",
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = request.body;
  }

  const upstreamResponse = await fetch(upstreamUrl, init);
  const responseHeaders = new Headers(upstreamResponse.headers);
  responseHeaders.set("Cache-Control", "no-store");

  return new Response(upstreamResponse.body, {
    status: upstreamResponse.status,
    statusText: upstreamResponse.statusText,
    headers: responseHeaders,
  });
}

export async function serveLatestRelease(request, bucket) {
  const incomingUrl = new URL(request.url);
  const channel = incomingUrl.searchParams.get("channel");
  const options = { headers: { "Cache-Control": "no-store" } };
  if (request.method !== "GET") {
    return new Response(null, { ...options, status: 405 });
  }
  if (!RELEASE_CHANNELS.has(channel)) {
    return new Response(null, { ...options, status: 400 });
  }

  const key = `${channel}/latest.json`;

  async function validatedResponse(releaseObject) {
    if (!releaseObject || releaseObject.status === 404) return null;
    if (releaseObject.ok === false) throw new Error("Release storage unavailable");
    const release = await releaseObject.json();
    if (!release || release.channel !== channel || typeof release.version !== "string"
        || !VERSION_PATTERN.test(release.version) || typeof release.sha256 !== "string"
        || !/^[a-f0-9]{64}$/i.test(release.sha256)) throw new Error("Invalid release metadata");

    const expectedUrl = `${RELEASE_ORIGIN}/${channel}/PMB-IFC-Platform-Setup-${release.version}.exe`;
    if (release.downloadUrl !== expectedUrl) throw new Error("Invalid installer URL");

    return Response.json({
      channel,
      version: release.version,
      downloadUrl: expectedUrl,
      sha256: release.sha256.toLowerCase(),
      mandatory: false,
      releaseNotes: typeof release.releaseNotes === "string" ? release.releaseNotes : "",
      publishedAtUtc: typeof release.publishedAtUtc === "string" ? release.publishedAtUtc : "",
    }, options);
  }

  if (bucket) {
    try {
      const response = await validatedResponse(await bucket.get(key));
      if (response) return response;
    } catch (error) {
      console.warn("Release R2 binding read/validation failed:", error?.message);
    }
  }

  try {
    const response = await validatedResponse(await fetch(`${RELEASE_ORIGIN}/${key}`, { redirect: "error", cache: "no-store" }));
    return response || new Response(null, { ...options, status: 404 });
  } catch (error) {
    console.warn("Public release feed read/validation failed:", error?.message);
    return new Response(null, { ...options, status: 502 });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (isAccountApi(url.pathname)) {
      try {
        return await proxyAccountRequest(request);
      } catch (error) {
        return Response.json(
          {
            code: "ACCOUNT_PROXY_UNAVAILABLE",
            message: "Le service de compte PMB est temporairement indisponible.",
          },
          {
            status: 502,
            headers: { "Cache-Control": "no-store" },
          },
        );
      }
    }

    if (url.pathname === UPDATE_PATH) {
      return serveLatestRelease(request, env.DOWNLOADS);
    }

    if (url.pathname === "/account-config" && request.method === "GET") {
      const siteKey = typeof env.TURNSTILE_SITE_KEY === "string" ? env.TURNSTILE_SITE_KEY.trim() : "";
      return new Response("window.PMB_ACCOUNT_CONFIG = Object.freeze({ turnstileSiteKey: " + JSON.stringify(siteKey) + " });", {
        headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
      });
    }
    return env.ASSETS.fetch(request);
  },
};
