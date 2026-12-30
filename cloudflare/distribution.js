// Compatible route on download.pimpmybim.fr/revit/beta/* in front of R2. Pages reads via its R2 binding.
// Do not use User-Agent, Referer or Origin as updater credentials.
export default {
  async fetch(request, env) {
    const deny = () => new Response(null, { status: 403, headers: { "Cache-Control": "no-store" } });
    const path = new URL(request.url).pathname;
    // Reject ambiguous encodings on this distribution host.
    if (/%(?:25|2f|5c)/i.test(path)) return deny();
    let key;
    try { key = decodeURIComponent(path); } catch { return deny(); }
    if (/\/PMB-Revit-Plugin-Beta-01-Setup\.exe$/i.test(key)) return deny();
    // Legacy IFC clients fetch the exact URL from latest.json without a session.
    if (env.LEGACY_IFC_UPDATES === "false" && /\/PMB-IFC-Platform-Setup-[^/]+\.exe$/i.test(key)) return deny();
    return fetch(request);
  }
};
