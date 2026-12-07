const UPSTREAM_ORIGIN = "https://license.pimpmybim.fr";

export async function onRequest(context) {
  const { request, params } = context;

  const incomingUrl = new URL(request.url);
  const rest = Array.isArray(params.path)
    ? params.path.join("/")
    : (params.path || "");

  const upstreamUrl = new URL(
    "/api/account/" + rest + incomingUrl.search,
    UPSTREAM_ORIGIN
  );

  // Registration stays closed until the API and contractual documents are ready.
  if (upstreamUrl.pathname.replace(/\/+$/, "").toLowerCase() === "/api/account/register" &&
      context.env?.ACCOUNT_REGISTRATION_ENABLED !== "true") {
    return new Response(JSON.stringify({
      code: "REGISTRATION_TEMPORARILY_DISABLED",
      message: "Les inscriptions sont temporairement suspendues."
    }), {status: 503, headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }});
  }

  const headers = new Headers();
  for (const name of ["accept", "authorization", "content-type"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const clientIp = request.headers.get("CF-Connecting-IP");
  if (!clientIp || clientIp.includes(",")) {
    return new Response(null, {status: 400});
  }
  const proxyToken = context.env?.PMB_WEBSITE_PROXY_TOKEN;
  if (!proxyToken) {
    return new Response(null, {status: 503, headers: {"Cache-Control": "no-store"}});
  }
  headers.set("X-PMB-Client-IP", clientIp);
  headers.set("X-PMB-Proxy-Token", proxyToken);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");

  const init = {
    method: request.method,
    headers,
    redirect: "manual",
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = request.body;
  }

  try {
    const upstreamResponse = await fetch(upstreamUrl, init);
    const responseHeaders = new Headers(upstreamResponse.headers);
    responseHeaders.set("Cache-Control", "no-store");

    return new Response(upstreamResponse.body, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
      headers: responseHeaders,
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        code: "ACCOUNT_PROXY_UNAVAILABLE",
        message: "Le service de compte PMB est temporairement indisponible.",
      }),
      {
        status: 502,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
