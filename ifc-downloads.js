const pmbTr = s => window.PMBTranslations?.[s]?.[['es','it','pt','de'].indexOf(localStorage.getItem('pmb-site-lang')||document.documentElement.lang)] || s;
const downloadEnglish = () => (localStorage.getItem('pmb-site-lang') || document.documentElement.lang) !== 'fr';
const SESSION_KEY = "pmb-account-web-session-v1";
const requestedVersion = new URLSearchParams(location.search).get("version");
const versionPattern = /^\d+\.\d+\.\d+(?:-[\w.-]+)?$/;
const LOGIN_URL = "/account.html?returnTo=downloads" + (requestedVersion && versionPattern.test(requestedVersion) ? "&version=" + encodeURIComponent(requestedVersion) : location.hash === "#revit" ? "&product=revit" : "");
let currentAccountProfile = null;
function readSession() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); }
  catch { return null; }
}
async function checkSession() {
  let session = readSession();
  const access = () => session?.accessToken || session?.AccessToken;
  const refresh = () => session?.refreshToken || session?.RefreshToken;
  if (!access()) return false;
  const profile = () => fetch("/api/account/me", {
    headers: { Authorization: "Bearer " + access() }, cache: "no-store"
  });
  let response = await profile();
  if (response.status === 401 && refresh()) {
    const renewed = await fetch("/api/account/token/refresh", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: refresh() }), cache: "no-store"
    });
    if (renewed.status === 401 || renewed.status === 403 || renewed.status === 400) return false;
    if (!renewed.ok) throw new Error("Session service unavailable");
    session = await renewed.json();
    if (!access()) return false;
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    window.dispatchEvent(new Event("pmb:account-session-change"));
    response = await profile();
  }
  if (response.status === 401 || response.status === 403 || response.status === 404) return false;
  if (!response.ok) throw new Error("Session service unavailable");
  const accountProfile = await response.json();
  const active = String(accountProfile?.status ?? accountProfile?.Status ?? "").toLowerCase() === "active"
    && (accountProfile?.emailVerified ?? accountProfile?.EmailVerified) === true;
  currentAccountProfile = active ? accountProfile : null;
  return active;
}
function hasActiveRevitBetaAccess(profile = currentAccountProfile) {
  const licenses = profile?.licenses ?? profile?.Licenses;
  return Array.isArray(licenses) && licenses.some(license =>
    String(license?.productCode ?? license?.ProductCode ?? "").toUpperCase() === "PMB-REVIT"
      && String(license?.status ?? license?.Status ?? "").toLowerCase() === "active"
      && (license?.isBetaAccess ?? license?.IsBetaAccess) === true);
}
async function requireSession() {
  if (await checkSession()) return true;
  sessionStorage.removeItem(SESSION_KEY);
  location.replace(LOGIN_URL);
  return false;
}
async function downloadInstaller(product, version) {
  const session = readSession();
  const response = await fetch("/api/download?product=" + product + "&version=" + encodeURIComponent(version), {
    headers: { Authorization: "Bearer " + (session?.accessToken || session?.AccessToken) },
    cache: "no-store", redirect: "error"
  });
  if (response.status === 401) return location.replace(LOGIN_URL);
  if (!response.ok || response.headers.get("content-type") !== "application/octet-stream") {
    throw new Error("Installer unavailable");
  }
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(await response.blob());
  anchor.download = product === "revit" ? "PMB-Revit-Plugin-Beta-01-Setup.exe" : "PMB-IFC-Platform-Setup-" + version + ".exe";
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(anchor.href), 60000);
}
async function showIfcRelease() {
  const link = document.getElementById("ifcReleaseLink");
  const version = document.getElementById("ifcReleaseVersion");
  link.removeAttribute("href");
  link.setAttribute("aria-disabled", "true");
  try {
    const response = await fetch(requestedVersion ? "/api/updates/history" : "/api/updates/latest?channel=beta", { cache: "no-store" });
    if (!response.ok) throw new Error("Release unavailable");
    const data = await response.json();
    const release = requestedVersion ? data.releases?.slice(0, 5).find(r => r.version === requestedVersion) : data;
    if (!release) throw new Error("Requested release unavailable");
    if ((!requestedVersion && release.channel !== "beta") || !/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(release.version)
        || release.downloadUrl !== `https://download.pimpmybim.fr/beta/PMB-IFC-Platform-Setup-${release.version}.exe`) throw new Error("Invalid release");
    version.textContent = "PMB IFC Platform " + release.version;
    link.href = "/downloads.html?version=" + encodeURIComponent(release.version);
    link.removeAttribute("aria-disabled");
    link.onclick = async event => {
      event.preventDefault();
      try { if (await requireSession()) await downloadInstaller("ifc", release.version); }
      catch { version.textContent = (downloadEnglish() ? pmbTr("Unable to verify your session. Please try again.") : "Impossible de vérifier votre session. Réessayez."); }
    };
  } catch { version.textContent = (downloadEnglish() ? pmbTr("Download temporarily unavailable. Please try again later.") : "Téléchargement temporairement indisponible. Réessayez plus tard."); }
}
async function showRevitRelease() {
  const link = document.getElementById("revitReleaseLink");
  const version = document.getElementById("revitReleaseVersion");
  const status = document.getElementById("revitInstallerStatus");
  const sha = document.getElementById("revitReleaseSha");
  link.removeAttribute("href");
  link.setAttribute("aria-disabled", "true");
  try {
    const response = await fetch("/api/updates/revit-latest", { cache: "no-store" });
    if (!response.ok) throw new Error("Release unavailable");
    const release = await response.json();
    const expectedUrl = `https://download.pimpmybim.fr/revit/beta/${release.version}/PMB-Revit-Plugin-Beta-01-Setup.exe`;
    if (release.commercialName !== "PMB Revit Plugin — Beta 01" || !versionPattern.test(release.version)
        || release.compatibility !== "Revit 2023–2027" || release.downloadUrl !== expectedUrl
        || !/^[a-f0-9]{64}$/i.test(release.sha256)) throw new Error("Invalid release");
    version.textContent = `${release.commercialName} · ${release.version}`;
    sha.textContent = release.sha256.toLowerCase();
    if (!hasActiveRevitBetaAccess()) {
      status.textContent = downloadEnglish()
        ? pmbTr("An active PMB Revit BETA licence is required.")
        : "Une licence PMB Revit BÊTA active est nécessaire.";
      return;
    }
    link.href = "/downloads.html#revit";
    link.removeAttribute("aria-disabled");
    link.onclick = async event => {
      event.preventDefault();
      try {
        if (await requireSession() && hasActiveRevitBetaAccess()) await downloadInstaller("revit", release.version);
        else status.textContent = downloadEnglish()
          ? pmbTr("An active PMB Revit BETA licence is required.")
          : "Une licence PMB Revit BÊTA active est nécessaire.";
      } catch {
        status.textContent = downloadEnglish()
          ? pmbTr("Unable to verify your session. Please try again.")
          : "Impossible de vérifier votre session. Réessayez.";
      }
    };
  } catch {
    version.textContent = downloadEnglish()
      ? pmbTr("Download temporarily unavailable. Please try again later.")
      : "Téléchargement temporairement indisponible. Réessayez plus tard.";
  }
}
async function bootDownloads() {
  const content = document.getElementById("downloadContent");
  const gate = document.getElementById("downloadGate");
  gate.querySelector("a").href = LOGIN_URL;
  content.hidden = true;
  content.style.display = "none";
  gate.hidden = false;
  try {
    if (!await requireSession()) return;
    gate.hidden = true;
    content.hidden = false;
    content.style.display = "";
    await showIfcRelease();
    await showRevitRelease();
  } catch {
    document.getElementById("downloadGateMessage").textContent = (downloadEnglish() ? pmbTr("Unable to verify your connection. Refresh the page to try again.") : "Impossible de vérifier votre connexion. Actualisez la page pour réessayer.");
  }
}
window.addEventListener("pageshow", bootDownloads);
