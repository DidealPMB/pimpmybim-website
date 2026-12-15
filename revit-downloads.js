(() => {
  const languages = ["fr", "en", "es", "it", "pt", "de"];
  const copy = {
    fr: {
      title: "Télécharger, installer, commencer.", intro: "Les versions actuellement disponibles sont des préversions. Les installateurs publiés sont affichés ci-dessous.",
      summary: "Installateur Windows universel pour Autodesk Revit 2023 à 2027, réservé aux comptes BÊTA actifs.", version: "Version", compatibilityLabel: "Compatibilité compilée",
      compatibility: "Revit 2023–2027 · 7 profils net48/net8/net10", validationLabel: "Validation réelle", validation: "Revit 2023 validé · Revit 2024–2027 compilés, non testés nativement sur ce poste",
      access: "Accès", license: "Compte PMB avec licence BÊTA active", signIn: "Se connecter pour télécharger", download: "Télécharger Beta 01", guide: "Guide d'installation",
      checking: "Vérification de vos droits BÊTA…", denied: "Une licence BÊTA active est nécessaire.", expired: "Votre session a expiré. Reconnectez-vous.", unavailable: "Téléchargement temporairement indisponible.", request: "Demander un accès bêta",
    },
    en: {
      title: "Download, install, get started.", intro: "The currently available versions are previews. Published installers are listed below.",
      summary: "Universal Windows installer for Autodesk Revit 2023 to 2027, reserved for active BETA accounts.", version: "Version", compatibilityLabel: "Compiled compatibility",
      compatibility: "Revit 2023–2027 · 7 net48/net8/net10 profiles", validationLabel: "Native validation", validation: "Revit 2023 validated · Revit 2024–2027 compiled, not natively tested on this workstation",
      access: "Access", license: "PMB account with an active BETA license", signIn: "Sign in to download", download: "Download Beta 01", guide: "Installation guide",
      checking: "Checking your BETA access…", denied: "An active BETA license is required.", expired: "Your session has expired. Sign in again.", unavailable: "Download temporarily unavailable.", request: "Request beta access",
    },
    es: {
      title: "Descargar, instalar y empezar.", intro: "Las versiones disponibles actualmente son preliminares. Los instaladores publicados aparecen a continuación.",
      summary: "Instalador universal de Windows para Autodesk Revit 2023 a 2027, reservado a cuentas BETA activas.", version: "Versión", compatibilityLabel: "Compatibilidad compilada",
      compatibility: "Revit 2023–2027 · 7 perfiles net48/net8/net10", validationLabel: "Validación real", validation: "Revit 2023 validado · Revit 2024–2027 compilados, sin prueba nativa en este equipo",
      access: "Acceso", license: "Cuenta PMB con licencia BETA activa", signIn: "Iniciar sesión para descargar", download: "Descargar Beta 01", guide: "Guía de instalación",
      checking: "Comprobando sus derechos BETA…", denied: "Se requiere una licencia BETA activa.", expired: "Su sesión ha caducado. Inicie sesión de nuevo.", unavailable: "Descarga temporalmente no disponible.", request: "Solicitar acceso beta",
    },
    it: {
      title: "Scarica, installa, inizia.", intro: "Le versioni attualmente disponibili sono anteprime. Gli installer pubblicati sono elencati di seguito.",
      summary: "Installer Windows universale per Autodesk Revit dal 2023 al 2027, riservato agli account BETA attivi.", version: "Versione", compatibilityLabel: "Compatibilità compilata",
      compatibility: "Revit 2023–2027 · 7 profili net48/net8/net10", validationLabel: "Validazione reale", validation: "Revit 2023 validato · Revit 2024–2027 compilati, non testati nativamente su questa postazione",
      access: "Accesso", license: "Account PMB con licenza BETA attiva", signIn: "Accedi per scaricare", download: "Scarica Beta 01", guide: "Guida all'installazione",
      checking: "Verifica dei diritti BETA…", denied: "È necessaria una licenza BETA attiva.", expired: "La sessione è scaduta. Accedi di nuovo.", unavailable: "Download temporaneamente non disponibile.", request: "Richiedi accesso beta",
    },
    pt: {
      title: "Descarregar, instalar, começar.", intro: "As versões atualmente disponíveis são prévias. Os instaladores publicados encontram-se abaixo.",
      summary: "Instalador universal do Windows para Autodesk Revit 2023 a 2027, reservado a contas BETA ativas.", version: "Versão", compatibilityLabel: "Compatibilidade compilada",
      compatibility: "Revit 2023–2027 · 7 perfis net48/net8/net10", validationLabel: "Validação real", validation: "Revit 2023 validado · Revit 2024–2027 compilados, sem teste nativo neste computador",
      access: "Acesso", license: "Conta PMB com licença BETA ativa", signIn: "Iniciar sessão para descarregar", download: "Descarregar Beta 01", guide: "Guia de instalação",
      checking: "A verificar os seus direitos BETA…", denied: "É necessária uma licença BETA ativa.", expired: "A sua sessão expirou. Inicie sessão novamente.", unavailable: "Transferência temporariamente indisponível.", request: "Pedir acesso beta",
    },
    de: {
      title: "Herunterladen, installieren, loslegen.", intro: "Die derzeit verfügbaren Versionen sind Vorabversionen. Veröffentlichte Installationsprogramme finden Sie unten.",
      summary: "Universelles Windows-Installationsprogramm für Autodesk Revit 2023 bis 2027, nur für aktive BETA-Konten.", version: "Version", compatibilityLabel: "Kompilierte Kompatibilität",
      compatibility: "Revit 2023–2027 · 7 Profile für net48/net8/net10", validationLabel: "Reale Validierung", validation: "Revit 2023 validiert · Revit 2024–2027 kompiliert, auf diesem Rechner nicht nativ getestet",
      access: "Zugriff", license: "PMB-Konto mit aktiver BETA-Lizenz", signIn: "Zum Herunterladen anmelden", download: "Beta 01 herunterladen", guide: "Installationsanleitung",
      checking: "BETA-Berechtigung wird geprüft…", denied: "Eine aktive BETA-Lizenz ist erforderlich.", expired: "Ihre Sitzung ist abgelaufen. Bitte erneut anmelden.", unavailable: "Download vorübergehend nicht verfügbar.", request: "Beta-Zugang anfragen",
    },
  };

  const sessionKey = "pmb-account-web-session-v1";
  const savedLanguage = localStorage.getItem("pmb-site-lang");
  const browserLanguage = (navigator.language || "fr").slice(0, 2).toLowerCase();
  const language = languages.includes(savedLanguage) ? savedLanguage : (languages.includes(browserLanguage) ? browserLanguage : "en");
  const text = copy[language];
  const setText = (id, value) => { const element = document.getElementById(id); if (element) element.textContent = value; };

  document.documentElement.lang = language;
  document.title = `${text.title} — Pimp My BIM`;
  setText("downloadsTitle", text.title);
  setText("downloadsIntro", text.intro);
  setText("revitSummary", text.summary);
  setText("revitVersionLabel", text.version);
  setText("revitCompatibilityLabel", text.compatibilityLabel);
  setText("revitCompatibility", text.compatibility);
  setText("revitValidationLabel", text.validationLabel);
  setText("revitValidation", text.validation);
  setText("revitLicenseLabel", text.access);
  setText("revitLicense", text.license);
  setText("revitGuide", text.guide);

  const oldLanguageButton = document.getElementById("langToggle");
  if (oldLanguageButton) {
    const languageButton = oldLanguageButton.cloneNode(true);
    oldLanguageButton.replaceWith(languageButton);
    languageButton.textContent = language.toUpperCase();
    languageButton.setAttribute("aria-label", "FR · EN · ES · IT · PT · DE");
    languageButton.addEventListener("click", () => {
      localStorage.setItem("pmb-site-lang", languages[(languages.indexOf(language) + 1) % languages.length]);
      location.reload();
    });
  }

  let session = null;
  try { session = JSON.parse(sessionStorage.getItem(sessionKey) || "null"); } catch { /* Invalid local session. */ }
  const token = session?.accessToken || session?.AccessToken;
  const downloadButton = document.getElementById("revitDownload");
  const status = document.getElementById("revitDownloadStatus");
  if (!downloadButton) return;
  downloadButton.textContent = token ? text.download : text.signIn;

  downloadButton.addEventListener("click", async (event) => {
    if (!token) return;
    event.preventDefault();
    downloadButton.setAttribute("aria-disabled", "true");
    status.textContent = text.checking;
    try {
      const response = await fetch("/api/downloads/revit-beta", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (response.status === 401) {
        status.textContent = text.expired;
        downloadButton.textContent = text.signIn;
        downloadButton.href = "account.html";
        return;
      }
      if (response.status === 403) {
        status.textContent = text.denied;
        downloadButton.textContent = text.request;
        downloadButton.href = "mailto:support@pimpmybim.fr?subject=PMB%20Revit%20Beta%2001";
        return;
      }
      if (!response.ok) throw new Error("Download unavailable");
      const release = await response.json();
      const expected = `https://download.pimpmybim.fr/revit/beta/${release.version}/PMB-Revit-Plugin-Beta-01-Setup.exe`;
      if (release.downloadUrl !== expected || !/^[a-f0-9]{64}$/i.test(release.sha256)) throw new Error("Invalid release");
      location.assign(release.downloadUrl);
    } catch {
      status.textContent = text.unavailable;
    } finally {
      downloadButton.removeAttribute("aria-disabled");
    }
  });
})();
