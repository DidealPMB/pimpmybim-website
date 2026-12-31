import { onRequestGet as latest } from "./latest.js";

export async function onRequestGet({ request, env }) {
  const headers = { "Cache-Control": "no-store" };
  const url = new URL(request.url);
  url.searchParams.set("channel", "beta");
  const response = await latest({ request: new Request(url) });
  if (!response.ok) return Response.json({ releases: [] }, { status: 503, headers });
  const current = await response.json();
  const releases = [{ ...current, latest: true }];
  const match = /^(\d+\.\d+\.\d+-beta\.)(\d+)$/.exec(current.version);
  if (match) {
    const n = Number(match[2]);
    for (let offset = 1; offset <= Math.min(20, n); offset += 5) {
      const versions = Array.from({ length: Math.min(5, n - offset + 1, 21 - offset) }, (_, i) => match[1] + (n - offset - i));
      const found = await Promise.all(versions.map(async version => {
        const downloadUrl = "https://download.pimpmybim.fr/beta/PMB-IFC-Platform-Setup-" + version + ".exe";
        try {
          if (env?.MANUAL_INSTALLERS) {
            const object = await env.MANUAL_INSTALLERS.head(new URL(downloadUrl).pathname.slice(1));
            return object?.size > 0 ? { version, downloadUrl } : null;
          }
          const check = await fetch(downloadUrl, { method: "HEAD", redirect: "manual", cf: { cacheTtl: 0 } });
          return check.ok && Number(check.headers.get("content-length")) > 0 && !/text\/html/i.test(check.headers.get("content-type") || "") ? { version, downloadUrl } : null;
        } catch { return null; }
      }));
      releases.push(...found.filter(Boolean));
      if (releases.length >= 5) break;
    }
  }
  return Response.json({ releases: releases.slice(0, 5) }, { headers });
}
