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