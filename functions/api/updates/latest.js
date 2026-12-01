const channels = new Set(["beta", "stable"]);
const versionPattern = /^\d+\.\d+\.\d+(?:-[\w.-]+)?$/;

export async function onRequestGet({ request }) {
  const channel = new URL(request.url).searchParams.get("channel");
  const options = { headers: { "Cache-Control": "no-store" } };
  if (!channels.has(channel)) return new Response(null, { ...options, status: 400 });

  try {
    const upstream = await fetch(`https://download.pimpmybim.fr/${channel}/latest.json`, {
      redirect: "manual",
      cf: { cacheTtl: 0 },
    });
    if (upstream.status === 404) return new Response(null, { ...options, status: 404 });
    if (!upstream.ok) throw new Error("Release storage unavailable");

    const release = await upstream.json();
    if (!release || release.channel !== channel || typeof release.version !== "string"
        || !versionPattern.test(release.version) || typeof release.sha256 !== "string"
        || !/^[a-f0-9]{64}$/i.test(release.sha256)) throw new Error("Invalid release metadata");

    const expectedUrl = `https://download.pimpmybim.fr/${channel}/PMB-IFC-Platform-Setup-${release.version}.exe`;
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
  } catch (error) {
    console.error("Update feed failure", error?.message);
    return Response.json({ code: "UPDATE_FEED_UNAVAILABLE", detail: error instanceof Error ? error.message : "Unknown error" }, { ...options, status: 502 });
  }
}
