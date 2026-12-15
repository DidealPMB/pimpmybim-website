const distribution = "https://download.pimpmybim.fr";
const manifestUrl = distribution + "/revit/beta/installer/latest.json";
const versionPattern = /^\d+\.\d+\.\d+(?:-[\w.-]+)?$/;

export async function onRequestGet() {
  const options = { headers: { "Cache-Control": "no-store" } };
  try {
    const upstream = await fetch(manifestUrl, {
      redirect: "manual",
      cf: { cacheTtl: 0 },
    });
    if (upstream.status === 404) return new Response(null, { ...options, status: 404 });
    if (!upstream.ok) throw new Error("Release storage unavailable");
    const release = await upstream.json();
    const expectedUrl = distribution + "/revit/beta/" + release.version + "/PMB-Revit-Plugin-Beta-01-Setup.exe";
    if (release.channel !== "beta" || release.commercialName !== "PMB Revit Plugin — Beta 01"
        || !versionPattern.test(release.version) || release.compatibility !== "Revit 2023–2027"
        || release.downloadUrl !== expectedUrl || !/^[a-f0-9]{64}$/i.test(release.sha256)
        || !Number.isSafeInteger(release.size) || release.size <= 0) {
      throw new Error("Invalid Revit release metadata");
    }
    return Response.json({
      commercialName: release.commercialName,
      version: release.version,
      compatibility: release.compatibility,
      downloadUrl: expectedUrl,
      sha256: release.sha256.toLowerCase(),
      size: release.size,
      compiledProfiles: Array.isArray(release.compiledProfiles) ? release.compiledProfiles : [],
      validatedHosts: Array.isArray(release.validatedHosts) ? release.validatedHosts : [],
    }, options);
  } catch {
    return new Response(null, { ...options, status: 502 });
  }
}
