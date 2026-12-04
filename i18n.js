(()=>{
  "use strict";
  const LANGS=["fr","en","de","es","it","pt"];
  const LABELS={fr:"Français",en:"English",de:"Deutsch",es:"Español",it:"Italiano",pt:"Português"};
  const T={
    de:{
      nav:["Produkte","Preise","Ressourcen","Herunterladen","Konto","Anmelden","PMB-ÖKOSYSTEM","Zwei Produkte. Ein BIM-Workflow.","In Revit modellieren, IFC-Daten prüfen und nutzen.","Technischer Blog","Technische Dokumentation","Revit- und IFC-Leitfäden","Versionen und Kompatibilität","Häufige Fragen","Rechtliches & Datenschutz"],
      hero:["DIE BIM-SUITE ZUR INDUSTRIALISIERUNG DER PRODUKTION","Revit automatisieren.","IFC kontrollieren.","Pimp My BIM vereint ein Revit-Plugin und eine IFC-Plattform, um die Produktion zu beschleunigen, Daten zuverlässiger zu machen und die BIM-Qualitätsprüfung nutzbar zu gestalten.","PMB herunterladen","Preise ansehen"],
      metrics:[["2 Produkte","ein BIM-Ökosystem"],["Revit","native Werkzeuge & Automatisierung"],["IFC","Viewer, Regeln & Qualitätsprüfung"],["6 Revit-Sprachen","FR · EN · ES · IT · PT · DE"]],
      revit:["BIM-Werkzeuge direkt am Ort der Modellierung.","Das Plugin integriert sich über eine eigene Pimp My BIM-Registerkarte in Revit. Es bündelt Prüf-, Daten-, Koordinations- und Automatisierungswerkzeuge, um wiederkehrende Aufgaben zu reduzieren.",["Modellzustand schnell bewerten und kritische Punkte erkennen.","Koordinationsthemen und offene Punkte zentral verwalten.","Projektdaten strukturieren und Pläne als PDF, DWG oder DXF veröffentlichen.","Praktische Werkzeuge für schnelleres Arbeiten im Modell."],"Zugangsoptionen ansehen","Dokumentation"],
      ifc:["IFC-Modelle auf Ihrem Windows-PC prüfen und validieren.","PMB IFC Platform ist eine Windows-Desktopanwendung zum Anzeigen, Prüfen und Vergleichen von IFC-Modellen. Dateien und BIM-Verarbeitung bleiben lokal auf Ihrem Rechner. Sie umfasst regelbasierte Qualitätsprüfungen, BCF-Themen, Tabellen, Versionsvergleiche, Geometriediagnose und IFC-Datenbearbeitung.","Verfügbarkeit: Windows-Beta verfügbar. Zum Herunterladen ist ein kostenloses PMB-Konto erforderlich; der Viewer funktioniert ohne Anmeldung.",["IFC-Klassen, Eigenschaften und Dateistruktur erkunden.","Prüfprofile erstellen und projektspezifisch anpassen.","Daten und Geometrie mit Schweregraden prüfen.","Versionen vergleichen, IFC-Daten bearbeiten und BCF-Themen verfolgen."],"Zugangsoptionen ansehen","IFC-Dokumentation"],
      pricing:["Zwei Produkte. Zwei einfache Modelle.","Die Angebote Free, Revit, IFC und BIM Suite befinden sich in der Vorbereitungsphase. Die angezeigten Preise sind unverbindlich; der Online-Kauf ist noch nicht verfügbar.","Sie benötigen nur ein Produkt?","Separate Revit- und IFC-Abonnements sind geplant. Der Online-Kauf startet mit der öffentlichen Veröffentlichung."],
      ops:["Software braucht auch nach der Installation Betreuung.","Versionen, Kompatibilität, Dokumentation und häufige Fragen finden Sie auf eigenen Seiten.",["Versionen & Kompatibilität","Veröffentlichte Versionen, Produktstatus, Revit-Kompatibilität und Versionshinweise.","Updates ansehen →"],["Produkt-FAQ","Lizenzen, Installation, IFC, Revit und Angebotsdetails.","FAQ lesen →"],["Dokumentation","Technische Anleitungen zur Installation, Konfiguration und Nutzung beider Produkte.","Dokumentation öffnen →"]],
      release:["Über kommende Versionen informiert bleiben.","Bis ein automatischer Newsletter verfügbar ist, geben Sie Ihre E-Mail-Adresse ein. Ihr E-Mail-Programm öffnet eine vorausgefüllte Nachricht.","Ihre E-Mail-Adresse","Benachrichtigen →"],
      cta:["Weniger wiederkehrende Aufgaben. Mehr Kontrolle über Ihre BIM-Daten.","Herunterladen","Dokumentation lesen"],
      footer:["Produkte","Ressourcen","Support","Community","Technischer Support","Fehler melden","Funktion vorschlagen","Rechtliches & Datenschutz","Impressum","Datenschutz"]
    },
    es:{
      nav:["Productos","Precios","Recursos","Descargar","Cuenta","Iniciar sesión","ECOSISTEMA PMB","Dos productos. Un mismo flujo BIM.","Produce en Revit, controla y aprovecha tus datos IFC.","Blog técnico","Documentación técnica","Guías de Revit e IFC","Versiones y compatibilidad","Preguntas frecuentes","Aviso legal y privacidad"],
      hero:["LA SUITE BIM PARA INDUSTRIALIZAR LA PRODUCCIÓN","Automatiza Revit.","Controla tus IFC.","Pimp My BIM combina un complemento de Revit y una plataforma IFC para acelerar la producción, mejorar la fiabilidad de los datos y hacer que el control de calidad BIM sea realmente útil.","Descargar PMB","Ver precios"],
      metrics:[["2 productos","un ecosistema BIM"],["Revit","herramientas nativas y automatización"],["IFC","visor, reglas y control de calidad"],["6 idiomas en Revit","FR · EN · ES · IT · PT · DE"]],
      revit:["Herramientas BIM directamente donde produces.","El complemento se integra en Revit mediante una pestaña Pimp My BIM y reúne módulos de control, datos, coordinación y automatización diseñados para reducir las tareas repetitivas.",["Evalúa rápidamente el estado del modelo e identifica los puntos que requieren atención.","Centraliza los temas de coordinación y los elementos pendientes de corregir.","Estructura los datos del proyecto y publica planos en PDF, DWG o DXF.","Herramientas prácticas para trabajar más rápido en el modelo."],"Ver opciones de acceso","Documentación"],
      ifc:["Inspecciona y valida IFC en tu equipo Windows.","PMB IFC Platform es una aplicación de escritorio para Windows que permite visualizar, comprobar y comparar modelos IFC. Los archivos y el procesamiento BIM permanecen en tu equipo. Incluye controles de calidad basados en reglas, incidencias BCF, tablas, comparación de versiones, diagnóstico geométrico y edición de datos IFC.","Disponibilidad: versión beta para Windows disponible. Se necesita una cuenta PMB gratuita para descargarla; el visor funciona sin iniciar sesión.",["Explora las clases IFC, las propiedades y la estructura del archivo.","Crea y adapta perfiles de reglas a cada proyecto.","Aplica niveles de gravedad a los controles de datos y geometría.","Compara versiones, edita datos IFC y sigue las incidencias BCF."],"Ver opciones de acceso","Documentación IFC"],
      pricing:["Dos productos. Dos modelos sencillos.","Las ofertas Free, Revit, IFC y BIM Suite están en fase de prelanzamiento. Los precios mostrados son orientativos; la compra en línea aún no está disponible.","¿Solo necesitas un producto?","Están previstas suscripciones independientes para Revit e IFC. La compra en línea se abrirá con el lanzamiento público."],
      ops:["El software también necesita seguimiento después de instalarlo.","Las versiones, la compatibilidad, la documentación y las preguntas frecuentes se agrupan en páginas específicas.",["Versiones y compatibilidad","Versiones publicadas, estado del producto, compatibilidad con Revit y notas de versión.","Ver actualizaciones →"],["FAQ del producto","Licencias, instalación, IFC, Revit y detalles de los planes.","Leer FAQ →"],["Documentación","Guías técnicas para instalar, configurar y utilizar ambos productos.","Abrir documentación →"]],
      release:["Recibe avisos de las próximas versiones.","Mientras preparamos un boletín automático, deja tu correo electrónico y se abrirá tu aplicación de correo con una solicitud ya preparada.","tu@empresa.com","Avisarme →"],
      cta:["Menos tareas repetitivas. Más control sobre tus datos BIM.","Descargar","Leer la documentación"],
      footer:["Productos","Recursos","Soporte","Comunidad","Soporte técnico","Informar de un error","Sugerir una función","Aviso legal y privacidad","Aviso legal","Privacidad"]
    },
    it:{
      nav:["Prodotti","Prezzi","Risorse","Scarica","Account","Accedi","ECOSISTEMA PMB","Due prodotti. Un unico workflow BIM.","Produci in Revit, controlla e valorizza i tuoi dati IFC.","Blog tecnico","Documentazione tecnica","Guide Revit e IFC","Versioni e compatibilità","Domande frequenti","Note legali e privacy"],
      hero:["LA SUITE BIM PER INDUSTRIALIZZARE LA PRODUZIONE","Automatizza Revit.","Controlla i tuoi IFC.","Pimp My BIM riunisce un plugin Revit e una piattaforma IFC per accelerare la produzione, migliorare l’affidabilità dei dati e rendere davvero operativo il controllo qualità BIM.","Scarica PMB","Visualizza i prezzi"],
      metrics:[["2 prodotti","un ecosistema BIM"],["Revit","strumenti nativi e automazione"],["IFC","viewer, regole e controllo qualità"],["6 lingue Revit","FR · EN · ES · IT · PT · DE"]],
      revit:["Strumenti BIM direttamente dove lavori.","Il plugin si integra in Revit tramite una scheda Pimp My BIM e riunisce moduli di controllo, dati, coordinamento e automazione progettati per ridurre le attività ripetitive.",["Valuta rapidamente lo stato del modello e individua i punti da verificare.","Centralizza i temi di coordinamento e gli elementi da correggere.","Struttura i dati di progetto e pubblica le tavole in PDF, DWG o DXF.","Strumenti operativi per lavorare più velocemente nel modello."],"Scopri le opzioni di accesso","Documentazione"],
      ifc:["Esamina e valida i modelli IFC sul tuo PC Windows.","PMB IFC Platform è un'applicazione desktop Windows per visualizzare, controllare e confrontare modelli IFC. I file e l'elaborazione BIM restano sul tuo computer. Include controlli qualità basati su regole, issue BCF, abachi, confronto versioni, diagnostica geometrica e modifica dei dati IFC.","Disponibilità: beta Windows disponibile. Per il download è necessario un account PMB gratuito; il viewer funziona senza accesso.",["Esplora classi IFC, proprietà e struttura del file.","Crea e adatta profili di regole per ogni progetto.","Applica livelli di gravità ai controlli dei dati e della geometria.","Confronta le versioni, modifica i dati IFC e gestisci le issue BCF."],"Scopri le opzioni di accesso","Documentazione IFC"],
      pricing:["Due prodotti. Due modelli semplici.","Le offerte Free, Revit, IFC e BIM Suite sono in fase di pre-lancio. I prezzi indicati sono orientativi; l'acquisto online non è ancora disponibile.","Ti serve un solo prodotto?","Sono previsti abbonamenti separati per Revit e IFC. L'acquisto online sarà attivato con il lancio pubblico."],
      ops:["Il software richiede assistenza anche dopo l'installazione.","Versioni, compatibilità, documentazione e domande frequenti sono raccolte in pagine dedicate.",["Versioni e compatibilità","Versioni pubblicate, stato del prodotto, compatibilità Revit e note di rilascio.","Vedi aggiornamenti →"],["FAQ prodotto","Licenze, installazione, IFC, Revit e dettagli dei piani.","Leggi le FAQ →"],["Documentazione","Guide tecniche per installare, configurare e utilizzare entrambi i prodotti.","Apri la documentazione →"]],
      release:["Ricevi gli aggiornamenti sulle prossime release.","In attesa di una newsletter automatica, lascia il tuo indirizzo email: si aprirà il tuo programma di posta con una richiesta già compilata.","tu@azienda.com","Avvisami →"],
      cta:["Meno attività ripetitive. Più controllo sui tuoi dati BIM.","Scarica","Leggi la documentazione"],
      footer:["Prodotti","Risorse","Supporto","Community","Supporto tecnico","Segnala un bug","Suggerisci una funzionalità","Note legali e privacy","Note legali","Privacy"]
    },
    pt:{
      nav:["Produtos","Preços","Recursos","Transferir","Conta","Iniciar sessão","ECOSSISTEMA PMB","Dois produtos. Um único fluxo BIM.","Produza no Revit, controle e aproveite os seus dados IFC.","Blog técnico","Documentação técnica","Guias Revit e IFC","Versões e compatibilidade","Perguntas frequentes","Informações legais e privacidade"],
      hero:["A SUITE BIM PARA INDUSTRIALIZAR A PRODUÇÃO","Automatize o Revit.","Controle os seus IFC.","O Pimp My BIM combina um plugin Revit e uma plataforma IFC para acelerar a produção, aumentar a fiabilidade dos dados e tornar o controlo de qualidade BIM verdadeiramente operacional.","Transferir PMB","Ver preços"],
      metrics:[["2 produtos","um ecossistema BIM"],["Revit","ferramentas nativas e automação"],["IFC","visualizador, regras e controlo de qualidade"],["6 idiomas Revit","FR · EN · ES · IT · PT · DE"]],
      revit:["Ferramentas BIM diretamente onde produz.","O plugin integra-se no Revit através de um separador Pimp My BIM e reúne módulos de controlo, dados, coordenação e automação concebidos para reduzir tarefas repetitivas.",["Avalie rapidamente o estado do modelo e identifique os pontos a acompanhar.","Centralize os temas de coordenação e os itens a corrigir.","Estruture os dados do projeto e publique folhas em PDF, DWG ou DXF.","Ferramentas operacionais para trabalhar mais rapidamente no modelo."],"Ver opções de acesso","Documentação"],
      ifc:["Inspecione e valide IFC no seu computador Windows.","O PMB IFC Platform é uma aplicação Windows para visualizar, verificar e comparar modelos IFC. Os ficheiros e o processamento BIM permanecem no seu computador. Inclui verificações de qualidade baseadas em regras, ocorrências BCF, tabelas, comparação de versões, diagnóstico geométrico e edição de dados IFC.","Disponibilidade: beta Windows disponível. É necessária uma conta PMB gratuita para transferir; o visualizador funciona sem iniciar sessão.",["Explore classes IFC, propriedades e estrutura do ficheiro.","Crie e adapte perfis de regras a cada projeto.","Aplique níveis de gravidade às verificações de dados e geometria.","Compare versões, edite dados IFC e acompanhe ocorrências BCF."],"Ver opções de acesso","Documentação IFC"],
      pricing:["Dois produtos. Dois modelos simples.","As ofertas Free, Revit, IFC e BIM Suite estão em pré-lançamento. Os preços apresentados são indicativos; a compra online ainda não está disponível.","Precisa apenas de um produto?","Estão previstas subscrições separadas para Revit e IFC. A compra online será aberta com o lançamento público."],
      ops:["O software também precisa de acompanhamento após a instalação.","Versões, compatibilidade, documentação e perguntas frequentes estão organizadas em páginas próprias.",["Versões e compatibilidade","Versões publicadas, estado do produto, compatibilidade Revit e notas de lançamento.","Ver atualizações →"],["FAQ do produto","Licenças, instalação, IFC, Revit e detalhes dos planos.","Ler FAQ →"],["Documentação","Guias técnicos para instalar, configurar e utilizar os dois produtos.","Abrir documentação →"]],
      release:["Receba avisos sobre as próximas versões.","Enquanto não existe uma newsletter automática, indique o seu email e o seu programa de correio abrirá com um pedido pré-preenchido.","voce@empresa.com","Notificar-me →"],
      cta:["Menos tarefas repetitivas. Mais controlo sobre os seus dados BIM.","Transferir","Ler a documentação"],
      footer:["Produtos","Recursos","Suporte","Comunidade","Suporte técnico","Reportar um erro","Sugerir uma funcionalidade","Informações legais e privacidade","Aviso legal","Privacidade"]
    }
  };
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
  const getLang=()=>{const v=(localStorage.getItem("pmb-site-lang")||navigator.language||"fr").slice(0,2).toLowerCase();return LANGS.includes(v)?v:"fr"};
  const setText=(el,v)=>{if(el&&v!==undefined)el.textContent=v};
  const setLabel=(el,v)=>{if(!el)return;const node=Array.from(el.childNodes).find(n=>n.nodeType===3);if(node)node.nodeValue=v+" ";else setText(el,v)};
  function installSelector(lang){
    const old=$("#langToggle");if(!old)return;
    const select=document.createElement("select");select.id="langToggle";select.className=old.className;select.setAttribute("aria-label","Website language");
    select.innerHTML=LANGS.map(code=>'<option value="'+code+'">'+code.toUpperCase()+' · '+LABELS[code]+'</option>').join("");
    select.value=lang;old.replaceWith(select);
    select.addEventListener("change",()=>{localStorage.setItem("pmb-site-lang",select.value);location.reload()});
  }
  function apply(lang){
    const d=T[lang];if(!d)return;
    document.documentElement.lang=lang;
    const nav=d.nav;
    setLabel($(".productsBtn"),nav[0]);setText($(".pricingLink"),nav[1]);setLabel($(".resourcesBtn"),nav[2]);setLabel($(".navDownload"),nav[3]);
    const acct=$(".accountNavLink");if(acct){setText($(".accountNavTitle",acct),nav[4]);setText($(".accountNavState",acct),nav[5]);acct.setAttribute("aria-label",nav[5]);}
    setText($(".megaIntro small"),nav[6]);setText($(".megaIntro strong"),nav[7]);
    const intro=$(".megaIntro strong");if(intro)intro.innerHTML=nav[7].replace(". ",".<br>");
    setText($(".megaIntro p"),nav[8]);
    const resource=$$(".resourceMenu .megaItem");
    [9,10,12,13,14].forEach((idx,i)=>{if(resource[i])setText($("strong",resource[i]),nav[idx])});
    if(resource[1])setText($("span",resource[1]),nav[11]);
    const footerCols=$$(".siteFooter .footerCol");
    d.footer.slice(0,4).forEach((v,i)=>{if(footerCols[i])setText($("h4",footerCols[i]),v)});
    if(footerCols[2]){const a=$$("a",footerCols[2]);[4,5,6,7].forEach((idx,i)=>setText(a[i],d.footer[idx]));}
    const legal=$(".footerBottom a");if(legal)setText(legal,d.footer[8]+" · "+d.footer[9]);
    const h=d.hero;
    if($("#top")){
      setText($(".hero .pill"),h[0]);const hs=$$(".hero h1 span");setText(hs[0],h[1]);setText(hs[1],h[2]);setText($(".hero .heroCopy"),h[3]);
      const ha=$$(".hero .actions .btn");setText(ha[0],h[4]);setText(ha[1],h[5]);
      d.metrics.forEach((m,i)=>{const el=$$(".strip .metric")[i];if(el){setText($("strong",el),m[0]);setText($("span",el),m[1]);}});
      const r=d.revit;setText($("#revit h2"),r[0]);setText($("#revit .copy>p"),r[1]);
      $$("#revit .featureItem span").forEach((el,i)=>setText(el,r[2][i]));
      const ra=$$("#revit .actions .btn");setText(ra[0],r[3]);setText(ra[1],r[4]);
      const f=d.ifc;setText($("#ifc h2"),f[0]);setText($("#ifc .copy>p"),f[1]);setText($("#ifc .ifcAvailabilityNote"),f[2]);
      $$("#ifc .featureItem span").forEach((el,i)=>setText(el,f[3][i]));
      const ia=$$("#ifc .actions .btn");setText(ia[0],f[4]);setText(ia[1],f[5]);
      const p=d.pricing;setText($(".pricing .sectionHead h2"),p[0]);setText($(".pricing .sectionHead p"),p[1]);setText($$(".pricing h3")[3],p[2]);setText($(".pricing .lead"),p[3]);
      const o=d.ops;setText($(".productOps .sectionHead h2"),o[0]);setText($(".productOps .sectionHead p"),o[1]);
      $$(".opsCard").forEach((el,i)=>{if(o[i+2]){setText($("h3",el),o[i+2][0]);setText($("p",el),o[i+2][1]);setText($("b",el),o[i+2][2]);}});
      const rel=d.release;setText($(".releaseSignup h2"),rel[0]);setText($(".releaseSignup p"),rel[1]);const input=$("#releaseEmail");if(input)input.placeholder=rel[2];setText($(".releaseSignup button"),rel[3]);
      setText($("main>section.content:last-of-type .ctaCard h2"),d.cta[0]);const ca=$$("main>section.content:last-of-type .actions .btn");setText(ca[0],d.cta[1]);setText(ca[1],d.cta[2]);
    }
    const sel=$("#langToggle");if(sel)sel.value=lang;
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{const key=el.getAttribute("data-i18n-placeholder");if(key==="email")el.placeholder=d.release[2]});
  }
  function start(){
    const lang=getLang();installSelector(lang);
    if(T[lang])apply(lang);
    else {
      document.documentElement.lang=lang;
      const s=$("#langToggle");if(s)s.value=lang;
    }
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();

(()=>{
"use strict";
if(window.__pmbPageI18nLoaded)return;window.__pmbPageI18nLoaded=true;
const L=()=>localStorage.getItem("pmb-site-lang")||document.documentElement.lang||"fr";
const D={
en:{
faq:["Answers before you get started.","Installation, licensing, Revit, IFC, data and Pimp My BIM plans.",
["Are PMB Revit Plugin and PMB IFC Platform the same product?","The plugin runs inside Autodesk Revit and brings together production and automation tools. PMB IFC Platform is a Windows desktop application that processes files locally. The IFC beta can be downloaded with a free PMB account. Revit plugin downloads remain paused."],
["Is the IFC viewer free?","Yes. The free IFC viewer is available in the Windows beta. A free PMB account is required to download the installer, but not to use the viewer."],
["Which Revit versions are supported?","The target compatibility range is Revit 2023 to 2027, depending on the build. The plugin is an internal preview; installers and the confirmed compatibility matrix will be published when public distribution opens."],
["Do I need to install anything to use the IFC platform?","Yes. PMB IFC Platform is a Windows desktop application that processes files locally. The Windows beta installer is available on the Downloads page after signing in with a free PMB account."],
["Can I purchase a licence online?","Not yet. Displayed prices are indicative and payment and commercial activation are not open. The IFC beta is available; the Revit plugin remains an internal preview."],
["How will licences work?","Planned offers are Free / Pro / Premium for Revit and Viewer / Control / Pro for IFC. The account and licence service is already available for assigned access. Commercial checkout is not yet open."],
["Which IFC checks are available?","Checks can target classes, attributes, Property Sets, allowed values, regular expressions, duplicates and numeric thresholds, with severity levels."],
["Where can I report a bug or request a feature?","Support, Bug report and Feature request links are available in the footer. They open a message addressed to the team with a pre-filled subject."]],
downloads:["Downloads","Find Pimp My BIM applications for Windows. A free account is required to download; the IFC viewer can then be used without an account.","Sign in or create a free account","Checking your connection…","Enable JavaScript to access downloads.","Open and explore IFC models, manage projects and coordinate BCF topics. Files are processed locally on your computer.","Free viewer without sign-in","IFC and BCF viewer","Windows installer","Loading version…","Download IFC beta","IFC documentation →","BIM production tools for Autodesk Revit.","Download paused"],
docs:["Technical documentation for the Revit plugin.","Installation, features, workflows, exports and reports for Pimp My BIM tools for Autodesk Revit.","Revit Plugin","IFC Application →"],
docsapp:["Product documentation for the IFC application.","Viewing, coordination, parameter and geometry checks, version comparison, data, history and reporting.","Revit Plugin","IFC Application"],
updates:["Release status.","Find available software versions, published beta builds and official download links. Pre-release builds are not stable releases.","Download","Revit documentation","IFC documentation","INTERNAL PREVIEW","Revit 2023–2027, depending on the build. No public installer is available yet.","Windows application for viewing and checking IFC files. Models are processed locally. A free PMB account is required to download.","Available releases","Up to five beta builds from the current series. Older builds are intended for compatibility and testing."]
},
de:{
faq:["Antworten vor dem Start.","Installation, Lizenzen, Revit, IFC, Daten und PMB-Angebote.",
["Sind PMB Revit Plugin und PMB IFC Platform dasselbe Produkt?","Das Plugin läuft in Autodesk Revit und bündelt Werkzeuge für Produktion und Automatisierung. PMB IFC Platform ist eine Windows-Desktopanwendung, die Dateien lokal verarbeitet. Die IFC-Beta kann mit einem kostenlosen PMB-Konto heruntergeladen werden. Der Download des Revit-Plugins ist derzeit pausiert."],
["Ist der IFC-Viewer kostenlos?","Ja. Der kostenlose IFC-Viewer ist in der Windows-Beta verfügbar. Zum Herunterladen des Installers ist ein kostenloses PMB-Konto erforderlich, nicht jedoch zur Nutzung des Viewers."],
["Welche Revit-Versionen werden unterstützt?","Der geplante Kompatibilitätsbereich umfasst je nach Build Revit 2023 bis 2027. Das Plugin befindet sich in einer internen Vorabversion; Installer und bestätigte Kompatibilitätsmatrix werden zum Start der öffentlichen Verteilung veröffentlicht."],
["Muss ich etwas installieren, um die IFC-Plattform zu nutzen?","Ja. PMB IFC Platform ist eine Windows-Desktopanwendung, die Dateien lokal verarbeitet. Der Windows-Beta-Installer ist nach Anmeldung mit einem kostenlosen PMB-Konto auf der Downloadseite verfügbar."],
["Kann ich eine Lizenz online kaufen?","Noch nicht. Die angezeigten Preise sind Richtwerte; Zahlung und kommerzielle Aktivierung sind noch nicht verfügbar. Die IFC-Beta ist verfügbar, das Revit-Plugin bleibt eine interne Vorabversion."],
["Wie funktionieren die Lizenzen?","Geplant sind Free / Pro / Premium für Revit und Viewer / Control / Pro für IFC. Der Konto- und Lizenzdienst ist für zugewiesene Zugänge bereits verfügbar. Der kommerzielle Kaufprozess ist noch nicht geöffnet."],
["Welche IFC-Prüfungen sind vorgesehen?","Prüfungen können Klassen, Attribute, Property Sets, zulässige Werte, reguläre Ausdrücke, Duplikate und numerische Grenzwerte mit Schweregraden umfassen."],
["Wo kann ich einen Fehler melden oder eine Funktion vorschlagen?","Links für Support, Fehlerberichte und Funktionswünsche finden Sie in der Fußzeile. Sie öffnen eine Nachricht an das Team mit vorausgefülltem Betreff."]],
downloads:["Downloads","Hier finden Sie die Pimp My BIM-Anwendungen für Windows. Zum Herunterladen ist ein kostenloses Konto erforderlich; der IFC-Viewer kann anschließend ohne Konto verwendet werden.","Anmelden oder kostenloses Konto erstellen","Verbindung wird überprüft…","Aktivieren Sie JavaScript, um auf Downloads zuzugreifen.","Öffnen und erkunden Sie IFC-Modelle, verwalten Sie Projekte und koordinieren Sie BCF-Themen. Dateien werden lokal auf Ihrem Rechner verarbeitet.","Kostenloser Viewer ohne Anmeldung","IFC- und BCF-Viewer","Windows-Installer","Version wird geladen…","IFC-Beta herunterladen","IFC-Dokumentation →","BIM-Produktionswerkzeuge für Autodesk Revit.","Download pausiert"],
docs:["Technische Dokumentation des Revit-Plugins.","Installation, Funktionen, Workflows, Exporte und Berichte der Pimp My BIM-Werkzeuge für Autodesk Revit.","Revit-Plugin","IFC-Anwendung →"],
docsapp:["Produktdokumentation der IFC-Anwendung.","Visualisierung, Koordination, Parameter- und Geometrieprüfung, Versionsvergleich, Daten, Verlauf und Reporting.","Revit-Plugin","IFC-Anwendung"],
updates:["Versionsstatus.","Hier finden Sie verfügbare Softwareversionen, veröffentlichte Beta-Builds und offizielle Download-Links. Vorabversionen sind keine stabilen Releases.","Herunterladen","Revit-Dokumentation","IFC-Dokumentation","INTERNE VORABVERSION","Revit 2023–2027, je nach Build. Derzeit ist kein öffentlicher Installer verfügbar.","Windows-Anwendung zum Anzeigen und Prüfen von IFC-Dateien. Modelle werden lokal verarbeitet. Zum Download ist ein kostenloses PMB-Konto erforderlich.","Verfügbare Versionen","Bis zu fünf Beta-Builds der aktuellen Reihe. Ältere Builds sind für Kompatibilitäts- und Testzwecke vorgesehen."]
},
es:{
faq:["Respuestas antes de empezar.","Instalación, licencias, Revit, IFC, datos y planes de Pimp My BIM.",
["¿PMB Revit Plugin y PMB IFC Platform son el mismo producto?","El complemento se ejecuta dentro de Autodesk Revit e integra herramientas de producción y automatización. PMB IFC Platform es una aplicación de escritorio para Windows que procesa los archivos localmente. La beta IFC se puede descargar con una cuenta PMB gratuita. La descarga del plugin Revit sigue pausada."],
["¿El visor IFC es gratuito?","Sí. El visor IFC gratuito está disponible en la beta de Windows. Se necesita una cuenta PMB gratuita para descargar el instalador, pero no para utilizar el visor."],
["¿Qué versiones de Revit son compatibles?","La compatibilidad prevista abarca Revit 2023 a 2027, según la compilación. El plugin está en una versión preliminar interna; los instaladores y la matriz confirmada se publicarán cuando se abra la distribución pública."],
["¿Hay que instalar algo para utilizar la plataforma IFC?","Sí. PMB IFC Platform es una aplicación de escritorio para Windows que procesa los archivos localmente. El instalador beta está disponible en Descargas tras iniciar sesión con una cuenta PMB gratuita."],
["¿Puedo comprar una licencia en línea?","Todavía no. Los precios mostrados son orientativos y el pago y la activación comercial aún no están disponibles. La beta IFC está disponible; el plugin Revit sigue en fase preliminar interna."],
["¿Cómo funcionarán las licencias?","Las ofertas previstas son Free / Pro / Premium para Revit y Viewer / Control / Pro para IFC. El servicio de cuentas y licencias ya está disponible para los accesos asignados. La compra comercial aún no está abierta."],
["¿Qué controles IFC están previstos?","Los controles pueden abarcar clases, atributos, Property Sets, valores permitidos, expresiones regulares, duplicados y umbrales numéricos, con niveles de gravedad."],
["¿Dónde puedo informar de un error o solicitar una función?","Los enlaces de Soporte, Informar de un error y Sugerir una función están en el pie de página. Permiten contactar con el equipo con un asunto predefinido."]],
downloads:["Descargas","Encuentra las aplicaciones Pimp My BIM para Windows. Se necesita una cuenta gratuita para descargar; después, el visor IFC puede utilizarse sin cuenta.","Iniciar sesión o crear una cuenta gratuita","Comprobando tu conexión…","Activa JavaScript para acceder a las descargas.","Abre y explora modelos IFC, gestiona proyectos y coordina temas BCF. Los archivos se procesan localmente en tu equipo.","Visor gratuito sin iniciar sesión","Visor IFC y BCF","Instalador de Windows","Cargando versión…","Descargar beta IFC","Documentación IFC →","Herramientas de producción BIM para Autodesk Revit.","Descarga pausada"],
docs:["Documentación técnica del plugin Revit.","Instalación, funciones, flujos de trabajo, exportaciones e informes de las herramientas Pimp My BIM para Autodesk Revit.","Plugin Revit","Aplicación IFC →"],
docsapp:["Documentación del producto de la aplicación IFC.","Visualización, coordinación, controles de parámetros y geometría, comparación de versiones, datos, historial e informes.","Plugin Revit","Aplicación IFC"],
updates:["Estado de las versiones.","Consulta las versiones disponibles, las compilaciones beta publicadas y los enlaces oficiales de descarga. Las versiones preliminares no son versiones estables.","Descargar","Documentación Revit","Documentación IFC","VERSIÓN PRELIMINAR INTERNA","Revit 2023–2027, según la compilación. Todavía no hay instalador público.","Aplicación Windows para visualizar y comprobar archivos IFC. Los modelos se procesan localmente. Se necesita una cuenta PMB gratuita para descargar.","Versiones disponibles","Hasta cinco compilaciones beta de la serie actual. Las versiones anteriores se reservan para compatibilidad y pruebas."]
},
it:{
faq:["Le risposte prima di iniziare.","Installazione, licenze, Revit, IFC, dati e offerte Pimp My BIM.",
["PMB Revit Plugin e PMB IFC Platform sono lo stesso prodotto?","Il plugin viene eseguito in Autodesk Revit e riunisce strumenti di produzione e automazione. PMB IFC Platform è un'applicazione desktop Windows che elabora i file localmente. La beta IFC è scaricabile con un account PMB gratuito. Il download del plugin Revit è momentaneamente sospeso."],
["Il viewer IFC è gratuito?","Sì. Il viewer IFC gratuito è disponibile nella beta Windows. Serve un account PMB gratuito per scaricare l'installer, ma non per utilizzare il viewer."],
["Quali versioni di Revit sono supportate?","La compatibilità prevista copre Revit 2023–2027, a seconda della build. Il plugin è in anteprima interna; installer e matrice di compatibilità confermata saranno pubblicati all'apertura della distribuzione pubblica."],
["È necessario installare qualcosa per usare la piattaforma IFC?","Sì. PMB IFC Platform è un'applicazione desktop Windows che elabora i file localmente. L'installer beta Windows è disponibile nella pagina Download dopo l'accesso con un account PMB gratuito."],
["Posso acquistare una licenza online?","Non ancora. I prezzi indicati sono orientativi e pagamento e attivazione commerciale non sono disponibili. La beta IFC è disponibile; il plugin Revit resta in anteprima interna."],
["Come funzioneranno le licenze?","Le offerte previste sono Free / Pro / Premium per Revit e Viewer / Control / Pro per IFC. Il servizio account e licenze è già disponibile per gli accessi assegnati. L'acquisto commerciale non è ancora aperto."],
["Quali controlli IFC sono previsti?","I controlli possono riguardare classi, attributi, Property Set, valori consentiti, espressioni regolari, duplicati e soglie numeriche, con livelli di gravità."],
["Dove posso segnalare un bug o richiedere una funzione?","I link Supporto, Segnala un bug e Suggerisci una funzionalità sono nel footer. Consentono di contattare il team con un oggetto precompilato."]],
downloads:["Download","Trova le applicazioni Pimp My BIM per Windows. Per scaricare è necessario un account gratuito; il viewer IFC può poi essere utilizzato senza account.","Accedi o crea un account gratuito","Verifica della connessione…","Attiva JavaScript per accedere ai download.","Apri ed esplora i modelli IFC, gestisci i progetti e coordina le issue BCF. I file vengono elaborati localmente sul computer.","Viewer gratuito senza accesso","Viewer IFC e BCF","Installer Windows","Caricamento della versione…","Scarica la beta IFC","Documentazione IFC →","Strumenti di produzione BIM per Autodesk Revit.","Download sospeso"],
docs:["Documentazione tecnica del plugin Revit.","Installazione, funzionalità, workflow, esportazioni e report degli strumenti Pimp My BIM per Autodesk Revit.","Plugin Revit","Applicazione IFC →"],
docsapp:["Documentazione prodotto dell'applicazione IFC.","Visualizzazione, coordinamento, controlli di parametri e geometria, confronto versioni, dati, cronologia e reportistica.","Plugin Revit","Applicazione IFC"],
updates:["Stato delle versioni.","Consulta le versioni disponibili, le build beta pubblicate e i link ufficiali per il download. Le versioni preliminari non sono versioni stabili.","Scarica","Documentazione Revit","Documentazione IFC","ANTEPRIMA INTERNA","Revit 2023–2027, a seconda della build. Nessun installer pubblico al momento.","Applicazione Windows per visualizzare e controllare file IFC. I modelli vengono elaborati localmente. Per scaricare è necessario un account PMB gratuito.","Versioni disponibili","Fino a cinque build beta della serie corrente. Le versioni precedenti sono destinate a compatibilità e test."]
},
pt:{
faq:["Respostas antes de começar.","Instalação, licenças, Revit, IFC, dados e planos Pimp My BIM.",
["O PMB Revit Plugin e o PMB IFC Platform são o mesmo produto?","O plugin é executado no Autodesk Revit e reúne ferramentas de produção e automação. O PMB IFC Platform é uma aplicação Windows que processa os ficheiros localmente. A versão beta IFC pode ser transferida com uma conta PMB gratuita. A transferência do plugin Revit continua suspensa."],
["O visualizador IFC é gratuito?","Sim. O visualizador IFC gratuito está disponível na versão beta Windows. É necessária uma conta PMB gratuita para transferir o instalador, mas não para utilizar o visualizador."],
["Que versões do Revit são compatíveis?","A compatibilidade prevista abrange o Revit 2023 a 2027, consoante a build. O plugin está numa pré-versão interna; os instaladores e a matriz de compatibilidade confirmada serão publicados quando a distribuição pública abrir."],
["É necessário instalar algo para utilizar a plataforma IFC?","Sim. O PMB IFC Platform é uma aplicação Windows que processa os ficheiros localmente. O instalador beta Windows está disponível na página Transferências após iniciar sessão com uma conta PMB gratuita."],
["Posso comprar uma licença online?","Ainda não. Os preços apresentados são indicativos e o pagamento e a ativação comercial ainda não estão disponíveis. A versão beta IFC está disponível; o plugin Revit continua em pré-versão interna."],
["Como funcionarão as licenças?","As ofertas previstas são Free / Pro / Premium para Revit e Viewer / Control / Pro para IFC. O serviço de conta e licenças já está disponível para os acessos atribuídos. A compra comercial ainda não está aberta."],
["Que verificações IFC estão previstas?","As verificações podem abranger classes, atributos, Property Sets, valores permitidos, expressões regulares, duplicados e limites numéricos, com níveis de gravidade."],
["Onde posso reportar um erro ou pedir uma funcionalidade?","As ligações Suporte, Reportar um erro e Sugerir uma funcionalidade estão no rodapé. Permitem contactar a equipa com um assunto pré-preenchido."]],
downloads:["Transferências","Encontre as aplicações Pimp My BIM para Windows. É necessária uma conta gratuita para transferir; depois, o visualizador IFC pode ser utilizado sem conta.","Iniciar sessão ou criar uma conta gratuita","A verificar a sua ligação…","Ative o JavaScript para aceder às transferências.","Abra e explore modelos IFC, faça a gestão de projetos e coordene ocorrências BCF. Os ficheiros são processados localmente no seu computador.","Visualizador gratuito sem sessão","Visualizador IFC e BCF","Instalador Windows","A carregar a versão…","Transferir a beta IFC","Documentação IFC →","Ferramentas de produção BIM para Autodesk Revit.","Transferência suspensa"],
docs:["Documentação técnica do plugin Revit.","Instalação, funcionalidades, workflows, exportações e relatórios das ferramentas Pimp My BIM para Autodesk Revit.","Plugin Revit","Aplicação IFC →"],
docsapp:["Documentação do produto da aplicação IFC.","Visualização, coordenação, verificações de parâmetros e geometria, comparação de versões, dados, histórico e reporting.","Plugin Revit","Aplicação IFC"],
updates:["Estado das versões.","Consulte as versões disponíveis, as builds beta publicadas e as ligações oficiais de transferência. As versões preliminares não são versões estáveis.","Transferir","Documentação Revit","Documentação IFC","PRÉ-VERSÃO INTERNA","Revit 2023–2027, consoante a build. Ainda não existe instalador público.","Aplicação Windows para visualizar e verificar ficheiros IFC. Os modelos são processados localmente. É necessária uma conta PMB gratuita para transferir.","Versões disponíveis","Até cinco builds beta da série atual. As versões anteriores destinam-se a compatibilidade e testes."]
}
};
function put(el,v){if(el&&v!==undefined)el.textContent=v}
function apply(){
 const l=L(),d=D[l];if(!d)return;
 if(location.pathname.endsWith("/faq.html")){
  put(document.querySelector(".resourceHero h1"),d.faq[0]);put(document.querySelector(".resourceHero .heroCopy"),d.faq[1]);
  document.querySelectorAll(".faqList details").forEach((el,i)=>{const x=d.faq[i+2];if(x){put(el.querySelector("summary"),x[0]);put(el.querySelector("p"),x[1])}});
 }
 if(location.pathname.endsWith("/downloads.html")){
  const x=d.downloads;put(document.querySelector("#downloadGate h2"),x[0]);put(document.querySelector("#downloadGateMessage"),x[3]);put(document.querySelector("#downloadGate .btn"),x[2]);put(document.querySelector("#downloadGate noscript"),x[4]);put(document.querySelector("main h1"),x[0]);put(document.querySelector(".downloads-intro"),x[1]);put(document.querySelector(".downloads-ifc .downloads-product-copy>p"),x[5]);document.querySelectorAll(".downloads-tags li").forEach((e,i)=>put(e,[ "Windows",x[6],x[7] ][i]));put(document.querySelector("#ifcReleaseHeading"),x[8]);put(document.querySelector("#ifcReleaseVersion"),x[9]);put(document.querySelector("#ifcReleaseLink"),x[10]);put(document.querySelector(".downloads-doc"),x[11]);put(document.querySelector(".downloads-revit p"),x[12]);put(document.querySelector(".downloads-status"),x[13]);
 }
 if(location.pathname.endsWith("/docs.html")){put(document.querySelector(".resourceHero h1"),d.docs[0]);put(document.querySelector(".resourceHero .heroCopy"),d.docs[1]);const a=document.querySelectorAll(".docSwitch a");put(a[0],d.docs[2]);put(a[1],d.docs[3]);}
 if(location.pathname.endsWith("/docs-app.html")){put(document.querySelector(".resourceHero h1"),d.docsapp[0]);put(document.querySelector(".resourceHero .heroCopy"),d.docsapp[1]);const a=document.querySelectorAll(".docSwitch a");put(a[0],d.docsapp[2]);put(a[1],d.docsapp[3]);}
 if(location.pathname.endsWith("/updates.html")){const x=d.updates;put(document.querySelector(".resourceHero h1"),x[0]);put(document.querySelector(".resourceHero .heroCopy"),x[1]);document.querySelectorAll(".resourceHero .actions a").forEach((e,i)=>put(e,[x[2],x[3],x[4]][i]));put(document.querySelector("#revitStatus"),x[5]);put(document.querySelector("#revitSummary"),x[6]);put(document.querySelector("#ifcSummary"),x[7]);put(document.querySelector("#ifcHistoryJump"),x[8]);put(document.querySelector("#ifcReleaseHistory h2"),x[8]);put(document.querySelector(".releaseHeading p"),x[9]);}
 document.documentElement.lang=l;
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(apply,20),{once:true});else setTimeout(apply,20);
window.addEventListener("storage",apply);
})();


(()=>{
const M={
en:["BIM explained from the field.","Revit, IFC, openBIM, coordination, data quality, information management and automation. Practical articles on what works, what gets stuck and what really needs checking on a project.","Fundamentals","BIM Management","OpenBIM & interoperability","BIM Uses","Innovation","READ FIRST","Build the foundations before the tools.","The blog starts with the core concepts, then moves into IFC, coordination, 4D/5D/GEM uses, infrastructure, reality capture and automation."],
de:["BIM aus der Praxis erklärt.","Revit, IFC, openBIM, Koordination, Datenqualität, Informationsmanagement und Automatisierung. Praxisnahe Beiträge darüber, was funktioniert, wo es hakt und was in einem Projekt wirklich geprüft werden muss.","BIM-Grundlagen","BIM-Management","OpenBIM & Interoperabilität","BIM-Anwendungen","Innovation","ZUERST LESEN","Erst die Grundlagen schaffen, dann die Werkzeuge einsetzen.","Der Blog beginnt mit den grundlegenden Konzepten und führt schrittweise zu IFC, Koordination, 4D/5D/GEM, Infrastruktur, Reality Capture und Automatisierung."],
es:["El BIM explicado desde la práctica.","Revit, IFC, openBIM, coordinación, calidad de datos, gestión de la información y automatización. Artículos prácticos sobre lo que funciona, lo que se atasca y lo que realmente hay que comprobar en un proyecto.","Fundamentos","Gestión BIM","OpenBIM e interoperabilidad","Usos BIM","Innovación","EMPIEZA POR AQUÍ","Construir las bases antes de elegir las herramientas.","El blog parte de los conceptos fundamentales y avanza hacia IFC, coordinación, usos 4D/5D/GEM, infraestructuras, captura de la realidad y automatización."],
it:["Il BIM spiegato partendo dalla pratica.","Revit, IFC, openBIM, coordinamento, qualità dei dati, gestione delle informazioni e automazione. Articoli pratici su ciò che funziona, ciò che si blocca e ciò che occorre davvero verificare in un progetto.","Fondamenti","Management BIM","OpenBIM e interoperabilità","Usi BIM","Innovazione","DA LEGGERE PER PRIMO","Costruire le basi prima degli strumenti.","Il blog parte dai concetti fondamentali e procede verso IFC, coordinamento, usi 4D/5D/GEM, infrastrutture, reality capture e automazione."],
pt:["O BIM explicado a partir da prática.","Revit, IFC, openBIM, coordenação, qualidade dos dados, gestão da informação e automação. Artigos práticos sobre o que funciona, o que bloqueia e o que deve realmente ser verificado num projeto.","Fundamentos","Gestão BIM","OpenBIM e interoperabilidade","Usos BIM","Inovação","COMECE POR AQUI","Construir as bases antes de escolher as ferramentas.","O blog parte dos conceitos fundamentais e avança para IFC, coordenação, utilizações 4D/5D/GEM, infraestruturas, captura da realidade e automação."]
};
const lang=()=>localStorage.getItem("pmb-site-lang")||document.documentElement.lang||"fr";
function run(){const d=M[lang()];if(!d||!location.pathname.endsWith("/blog/")&&!location.pathname.endsWith("/blog/index.html"))return;const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);const h=$(".blogHero h1"),p=$(".blogHero p");if(h)h.textContent=d[0];if(p)p.textContent=d[1];$$(".blogFilters a").forEach((e,i)=>{if(d[i+2])e.textContent=d[i+2]});const sh=$(".blogSectionHead .kicker");if(sh)sh.textContent=d[7];const h2=$(".blogSectionHead h2");if(h2)h2.textContent=d[8];const sp=$(".blogSectionHead p");if(sp)sp.textContent=d[9];document.documentElement.lang=lang()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(run,20),{once:true});else setTimeout(run,20);
})();


(()=>{
const maps={
de:{
docsHead:["ERSTE SCHRITTE","QUALITÄT & KOORDINATION","VERWALTUNG","BEREINIGUNG","PRODUKTIVITÄT","VERÖFFENTLICHUNG & REPORTING"],
docs:["Übersicht","Installation & Kompatibilität","Konto & verbundene Dienste","BIM Health","PMB Issues / BCF","Parameter Fill Rate","Model Insights","Parameter Mapping","Activity Tracker","Pimp My Links","Shared Params Manager","Parameter Manager","Pimp My IFC","PMB Coordinates","Data Manager","Level Manager","Room / Space Manager","View Manager","Sheets Manager","Workset Manager","Reference Planes Manager","Submit Cleaner","Family Cleaner","Family Renamer","Batch Renamer","Bulk Family Save","Advanced Selection","Transfer Single","Microimplantation","Room Hatch Pro","Codification Manager","Publisher","Exporte & Berichte"],
appHead:["ERSTE SCHRITTE","PROJEKTBEREICH","KOORDINATION & QUALITÄT","DATEN & STEUERUNG","NACHVERFOLGBARKEIT"],
app:["Übersicht","Konto & Authentifizierung","Lizenzen & Berechtigungen","Sitzung & Sicherheit","Dashboard","IFC-Projekt","Viewer","BCF / Issues","IFC-Prüfung","IFC-Optimierung","Updates & Vergleich","Tabellen","Planung","Verlauf","Reporting"]
},
es:{
docsHead:["PRIMEROS PASOS","CALIDAD Y COORDINACIÓN","GESTIÓN","LIMPIEZA","PRODUCTIVIDAD","PUBLICACIÓN E INFORMES"],
docs:["Vista general","Instalación y compatibilidad","Cuenta y servicios conectados","BIM Health","PMB Issues / BCF","Parameter Fill Rate","Model Insights","Parameter Mapping","Activity Tracker","Pimp My Links","Shared Params Manager","Parameter Manager","Pimp My IFC","PMB Coordinates","Data Manager","Level Manager","Room / Space Manager","View Manager","Sheets Manager","Workset Manager","Reference Planes Manager","Submit Cleaner","Family Cleaner","Family Renamer","Batch Renamer","Bulk Family Save","Advanced Selection","Transfer Single","Microimplantation","Room Hatch Pro","Codification Manager","Publisher","Exportaciones e informes"],
appHead:["PRIMEROS PASOS","ESPACIO DE PROYECTO","COORDINACIÓN Y CALIDAD","DATOS Y GESTIÓN","TRAZABILIDAD"],
app:["Vista general","Cuenta y autenticación","Licencias y permisos","Sesión y seguridad","Panel de control","Proyecto IFC","Visor","BCF / incidencias","Control IFC","Optimización IFC","Actualizaciones y comparación","Tablas","Planificación","Historial","Informes"]
},
it:{
docsHead:["PRIME OPERAZIONI","QUALITÀ E COORDINAMENTO","GESTIONE","PULIZIA","PRODUTTIVITÀ","PUBBLICAZIONE E REPORTING"],
docs:["Panoramica","Installazione e compatibilità","Account e servizi connessi","BIM Health","PMB Issues / BCF","Parameter Fill Rate","Model Insights","Parameter Mapping","Activity Tracker","Pimp My Links","Shared Params Manager","Parameter Manager","Pimp My IFC","PMB Coordinates","Data Manager","Level Manager","Room / Space Manager","View Manager","Sheets Manager","Workset Manager","Reference Planes Manager","Submit Cleaner","Family Cleaner","Family Renamer","Batch Renamer","Bulk Family Save","Advanced Selection","Transfer Single","Microimplantation","Room Hatch Pro","Codification Manager","Publisher","Esportazioni e report"],
appHead:["PRIME OPERAZIONI","AREA DI PROGETTO","COORDINAMENTO E QUALITÀ","DATI E CONTROLLO","TRACCIABILITÀ"],
app:["Panoramica","Account e autenticazione","Licenze e autorizzazioni","Sessione e sicurezza","Dashboard","Progetto IFC","Viewer","BCF / Issues","Controllo IFC","Ottimizzazione IFC","Aggiornamenti e confronto","Abachi","Pianificazione","Cronologia","Reporting"]
},
pt:{
docsHead:["PRIMEIROS PASSOS","QUALIDADE E COORDENAÇÃO","GESTÃO","LIMPEZA","PRODUTIVIDADE","PUBLICAÇÃO E RELATÓRIOS"],
docs:["Visão geral","Instalação e compatibilidade","Conta e serviços ligados","BIM Health","PMB Issues / BCF","Parameter Fill Rate","Model Insights","Parameter Mapping","Activity Tracker","Pimp My Links","Shared Params Manager","Parameter Manager","Pimp My IFC","PMB Coordinates","Data Manager","Level Manager","Room / Space Manager","View Manager","Sheets Manager","Workset Manager","Reference Planes Manager","Submit Cleaner","Family Cleaner","Family Renamer","Batch Renamer","Bulk Family Save","Advanced Selection","Transfer Single","Microimplantation","Room Hatch Pro","Codification Manager","Publisher","Exportações e relatórios"],
appHead:["PRIMEIROS PASSOS","ESPAÇO DO PROJETO","COORDENAÇÃO E QUALIDADE","DADOS E GESTÃO","RASTREABILIDADE"],
app:["Visão geral","Conta e autenticação","Licenças e permissões","Sessão e segurança","Painel","Projeto IFC","Visualizador","BCF / Issues","Controlo IFC","Otimização IFC","Atualizações e comparação","Tabelas","Planeamento","Histórico","Relatórios"]
},
en:{
docsHead:["GETTING STARTED","QUALITY & COORDINATION","MANAGE","CLEANER","PRODUCTIVITY","PUBLISHING & REPORTING"],
docs:["Overview","Installation & compatibility","Account & connected services","BIM Health","PMB Issues / BCF","Parameter Fill Rate","Model Insights","Parameter Mapping","Activity Tracker","Pimp My Links","Shared Params Manager","Parameter Manager","Pimp My IFC","PMB Coordinates","Data Manager","Level Manager","Room / Space Manager","View Manager","Sheets Manager","Workset Manager","Reference Planes Manager","Submit Cleaner","Family Cleaner","Family Renamer","Batch Renamer","Bulk Family Save","Advanced Selection","Transfer Single","Microimplantation","Room Hatch Pro","Codification Manager","Publisher","Exports & reports"],
appHead:["GETTING STARTED","PROJECT SPACE","COORDINATION & QUALITY","DATA & MANAGEMENT","TRACEABILITY"],
app:["Overview","Account & authentication","Licences & permissions","Session & security","Dashboard","IFC project","Viewer","BCF / Issues","IFC checks","IFC optimization","Updates & comparison","Schedules","Planning","History","Reporting"]
}
};
function run(){const l=localStorage.getItem("pmb-site-lang")||document.documentElement.lang||"fr",d=maps[l];if(!d)return;
const isApp=location.pathname.endsWith("/docs-app.html"),isRevit=location.pathname.endsWith("/docs.html");if(!isApp&&!isRevit)return;
const nav=document.querySelector(".docNav");if(!nav)return;const heads=nav.querySelectorAll("strong"),links=nav.querySelectorAll("a");
(isApp?d.appHead:d.docsHead).forEach((v,i)=>{if(heads[i])heads[i].textContent=v});
(isApp?d.app:d.docs).forEach((v,i)=>{if(links[i])links[i].textContent=v});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(run,40),{once:true});else setTimeout(run,40);
})();
