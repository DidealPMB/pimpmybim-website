export async function onRequestGet({ env }) {
  const siteKey =
    typeof env.TURNSTILE_SITE_KEY === "string"
      ? env.TURNSTILE_SITE_KEY.trim()
      : "";

  const body =
    "window.PMB_ACCOUNT_CONFIG = Object.freeze({ turnstileSiteKey: " +
    JSON.stringify(siteKey) +
    " });";

  return new Response(body, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
