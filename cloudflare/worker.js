const UPSTREAM_ORIGIN = "https://license.pimpmybim.fr";
const ACCOUNT_PREFIX = "/api/account";
const UPDATE_PATH = "/api/updates/latest";
const REVIT_DOWNLOAD_PATH = "/api/downloads/revit-beta";
const RELEASE_ORIGIN = "https://download.pimpmybim.fr";
const REVIT_RELEASE_MANIFEST = `${RELEASE_ORIGIN}/revit/beta/installer/latest.json`;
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

function value(object, camelCase, pascalCase) {
  return object?.[camelCase] ?? object?.[pascalCase];
}

function hasActiveBetaAccess(profile) {
  const licenses = value(profile, "licenses", "Licenses");
  return Array.isArray(licenses) && licenses.some((license) =>
    value(license, "isBetaAccess", "IsBetaAccess") === true
      && String(value(license, "status", "Status")).toLowerCase() === "active");
}

export async function serveRevitBetaDownload(request) {
  const options = { headers: { "Cache-Control": "no-store" } };
  if (request.method !== "GET") return new Response(null, { ...options, status: 405 });

  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return Response.json({ code: "AUTH_REQUIRED" }, { ...options, status: 401 });
  }

  try {
    const profileResponse = await fetch(`${UPSTREAM_ORIGIN}/api/account/me`, {
      headers: { Accept: "application/json", Authorization: authorization },
      redirect: "error",
      cache: "no-store",
    });
    if (profileResponse.status === 401 || profileResponse.status === 403) {
      return Response.json({ code: "AUTH_REQUIRED" }, { ...options, status: 401 });
    }
    if (!profileResponse.ok) throw new Error("Account service unavailable");
    if (!hasActiveBetaAccess(await profileResponse.json())) {
      return Response.json({ code: "BETA_ACCESS_REQUIRED" }, { ...options, status: 403 });
    }

    const manifestResponse = await fetch(REVIT_RELEASE_MANIFEST, {
      redirect: "error",
      cache: "no-store",
    });
    if (!manifestResponse.ok) throw new Error("Revit release unavailable");
    const release = await manifestResponse.json();
    const expectedUrl = `${RELEASE_ORIGIN}/revit/beta/${release.version}/PMB-Revit-Plugin-Beta-01-Setup.exe`;
    if (release.channel !== "beta" || release.commercialName !== "PMB Revit Plugin — Beta 01"
        || !VERSION_PATTERN.test(release.version) || release.compatibility !== "Revit 2023–2027"
        || release.downloadUrl !== expectedUrl || !/^[a-f0-9]{64}$/i.test(release.sha256)) {
      throw new Error("Invalid Revit release metadata");
    }

    return Response.json({
      commercialName: release.commercialName,
      version: release.version,
      compatibility: release.compatibility,
      downloadUrl: expectedUrl,
      sha256: release.sha256.toLowerCase(),
      size: release.size,
      compiledProfiles: release.compiledProfiles,
      validatedHosts: release.validatedHosts,
    }, options);
  } catch {
    return Response.json({ code: "REVIT_DOWNLOAD_UNAVAILABLE" }, { ...options, status: 502 });
  }
}

export async function serveLatestRelease(request) {
  const incomingUrl = new URL(request.url);
  const channel = incomingUrl.searchParams.get("channel");
  const options = { headers: { "Cache-Control": "no-store" } };
  if (request.method !== "GET") {
    return new Response(null, { ...options, status: 405 });
  }
  if (!RELEASE_CHANNELS.has(channel)) {
    return new Response(null, { ...options, status: 400 });
  }

  try {
    const upstream = await fetch(`${RELEASE_ORIGIN}/${channel}/latest.json`, {
      redirect: "error",
      cache: "no-store",
    });
    if (upstream.status === 404) return new Response(null, { ...options, status: 404 });
    if (!upstream.ok) throw new Error("Release storage unavailable");

    const release = await upstream.json();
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
  } catch {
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
      return serveLatestRelease(request);
    }

    if (url.pathname === REVIT_DOWNLOAD_PATH) {
      return serveRevitBetaDownload(request);
    }

    return env.ASSETS.fetch(request);
  },
};
