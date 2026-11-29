async function showIfcRelease() {
  const card = document.getElementById("ifcRelease");
  if (!card) return;
  try {
    const response = await fetch("/api/updates/latest?channel=beta", { cache: "no-store" });
    if (!response.ok) return;
    const release = await response.json();
    const link = new URL(release.downloadUrl);
    if (release.channel !== "beta" || !/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(release.version)
        || link.href !== `https://download.pimpmybim.fr/beta/PMB-IFC-Platform-Setup-${release.version}.exe`) return;
    const beta = /^(\d+)\.(\d+)\.\d+-beta\.(\d+)$/.exec(release.version);
    document.getElementById("ifcReleaseVersion").textContent = beta
      ? `PMB IFC Platform ${beta[1]}.${beta[2]} — Bêta ${beta[3]}`
      : `PMB IFC Platform ${release.version}`;
    document.getElementById("ifcReleaseLink").href = link.href;
    card.hidden = false;
    document.getElementById("ifcReleaseFallback").hidden = true;
  } catch {
    // Keep the access request available when the release feed cannot be read.
  }
}
showIfcRelease();
