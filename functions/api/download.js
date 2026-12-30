import { onRequest as account } from "./account/[[path]].js";
import { onRequestGet as history } from "./updates/history.js";
import { onRequestGet as revitLatest } from "./updates/revit-latest.js";

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const reject = status => new Response(null, { status, headers });

export async function onRequest({ request, env }) {
  if (request.method !== "GET") return reject(405);
  const authorization = request.headers.get("authorization");
  if (!/^Bearer \S+$/i.test(authorization || "")) return reject(401);
  const params = new URL(request.url).searchParams;
  const product = params.get("product");
  const version = params.get("version");
  if (!["ifc", "revit"].includes(product) || !/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(version)) return reject(400);

  try {
    // Never forward the query, credentials or profile to storage or the public feeds.
    const me = await account({
      request: new Request(new URL("/api/account/me", request.url), { headers: request.headers }),
      params: { path: ["me"] }, env
    });
    if (!me.ok) return reject([401, 403, 404].includes(me.status) ? 401 : 503);
    const profile = await me.json();
    if (profile.status !== "Active" || profile.emailVerified !== true) return reject(403);
    const revit = product === "revit";
    if (revit && !profile.licenses?.some(l => l.productCode === "PMB-REVIT"
        && l.status === "Active" && l.isBetaAccess === true)) return reject(403);

    const feed = revit ? await revitLatest() : await history({ request, env });
    if (!feed.ok) return reject(503);
    const data = await feed.json();
    const release = revit ? data : data.releases.find(item => item.version === version);
    if (!release || release.version !== version) return reject(404);

    // Only validated manifest keys can be requested. No public URL fallback.
    const key = new URL(release.downloadUrl).pathname.slice(1);
    const object = await env.MANUAL_INSTALLERS.get(key);
    if (!object || !object.size || (revit && object.size !== release.size)) return reject(503);
    return new Response(object.body, { headers: {
      ...headers, "Content-Type": "application/octet-stream",
      "Content-Length": String(object.size),
      "Content-Disposition": 'attachment; filename="' + key.split("/").pop() + '"'
    } });
  } catch {
    return reject(503);
  }
}
