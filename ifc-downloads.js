const pmbTr = s => window.PMBTranslations?.[s]?.[['es','it','pt','de'].indexOf(localStorage.getItem('pmb-site-lang')||document.documentElement.lang)] || s;
const downloadEnglish = () => (localStorage.getItem('pmb-site-lang') || document.documentElement.lang) !== 'fr';
const SESSION_KEY = "pmb-account-web-session-v1";
const requestedVersion = new URLSearchParams(location.search).get("version");
const versionPattern = /^\d+\.\d+\.\d+(?:-[\w.-]+)?$/;
const LOGIN_URL = "/account.html?returnTo=downloads" + (requestedVersion && versionPattern.test(requestedVersion) ? "&version=" + encodeURIComponent(requestedVersion) : "");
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
  return String(accountProfile?.status ?? accountProfile?.Status ?? "").toLowerCase() === "active"
    && (accountProfile?.emailVerified ?? accountProfile?.EmailVerified) === true;
}
async function requireSession() {
  if (await checkSession()) return true;
  sessionStorage.removeItem(SESSION_KEY);
  location.replace(LOGIN_URL);
  return false;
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
      try { if (await requireSession()) location.assign(release.downloadUrl); }
      catch { version.textContent = (downloadEnglish() ? pmbTr("Unable to verify your session. Please try again.") : "Impossible de vérifier votre session. Réessayez."); }
    };
  } catch { version.textContent = (downloadEnglish() ? pmbTr("Download temporarily unavailable. Please try again later.") : "Téléchargement temporairement indisponible. Réessayez plus tard."); }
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
  } catch {
    document.getElementById("downloadGateMessage").textContent = (downloadEnglish() ? pmbTr("Unable to verify your connection. Refresh the page to try again.") : "Impossible de vérifier votre connexion. Actualisez la page pour réessayer.");
  }
}
window.addEventListener("pageshow", bootDownloads);
