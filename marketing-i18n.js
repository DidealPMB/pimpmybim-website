// Static French content; translated at runtime for the five additional supported languages.
(() => {
  const locales = ['fr','en','es','it','pt','de'];
  const copy = {
  "homeTitle": [
    "Pimp My BIM — Plateforme IFC et contrôle qualité BIM",
    "Pimp My BIM — IFC platform and BIM quality control",
    "Pimp My BIM — Plataforma IFC y control de calidad BIM",
    "Pimp My BIM — Piattaforma IFC e controllo qualità BIM",
    "Pimp My BIM — Plataforma IFC e controlo de qualidade BIM",
    "Pimp My BIM — IFC-Plattform und BIM-Qualitätsprüfung"
  ],
  "homeDescription": [
    "PMB IFC Platform : visualisez, fédérez, contrôlez et exploitez vos maquettes IFC directement sur Windows. Viewer gratuit et fonctionnalités professionnelles.",
    "PMB IFC Platform: view, federate, check and leverage your IFC models directly on Windows. Free viewer and professional tools.",
    "PMB IFC Platform: visualice, federe, compruebe y aproveche sus modelos IFC en Windows. Visor gratuito y herramientas profesionales.",
    "PMB IFC Platform: visualizza, federa, controlla e sfrutta i modelli IFC su Windows. Viewer gratuito e strumenti professionali.",
    "PMB IFC Platform: visualize, federe, verifique e explore os seus modelos IFC no Windows. Visualizador gratuito e ferramentas profissionais.",
    "PMB IFC Platform: IFC-Modelle unter Windows anzeigen, zusammenführen, prüfen und auswerten. Kostenloser Viewer und professionelle Werkzeuge."
  ],
  "headline": [
    "Vos maquettes IFC sous contrôle.",
    "Your IFC models, under control.",
    "Sus modelos IFC bajo control.",
    "I tuoi modelli IFC sotto controllo.",
    "Os seus modelos IFC sob controlo.",
    "Ihre IFC-Modelle unter Kontrolle."
  ],
  "intro": [
    "De la réception des maquettes au rapport d’audit : fédérez, contrôlez et exploitez vos données BIM dans une seule application Windows.",
    "From model delivery to audit report: federate, check and leverage your BIM data in one Windows application.",
    "De la recepción de modelos al informe de auditoría: federe, compruebe y aproveche los datos BIM en una sola aplicación Windows.",
    "Dalla ricezione dei modelli al report di audit: federa, controlla e sfrutta i dati BIM in una sola applicazione Windows.",
    "Da receção dos modelos ao relatório de auditoria: federe, verifique e explore os dados BIM numa aplicação Windows.",
    "Vom Modelleingang bis zum Prüfbericht: BIM-Daten in einer einzigen Windows-Anwendung zusammenführen, prüfen und auswerten."
  ],
  "download": [
    "Télécharger le viewer gratuit",
    "Download the free viewer",
    "Descargar el visor gratuito",
    "Scarica il viewer gratuito",
    "Descarregar o visualizador gratuito",
    "Kostenlosen Viewer herunterladen"
  ],
  "seeDemo": [
    "Voir la démonstration",
    "Watch the demo",
    "Ver la demostración",
    "Guarda la demo",
    "Ver a demonstração",
    "Demo ansehen"
  ],
  "beta": [
    "Bêta Windows disponible",
    "Windows beta available",
    "Beta Windows disponible",
    "Beta Windows disponibile",
    "Beta Windows disponível",
    "Windows-Beta verfügbar"
  ],
  "accountNote": [
    "Compte PMB gratuit requis pour télécharger. Viewer utilisable hors connexion.",
    "Free PMB account required to download. Viewer works offline.",
    "Cuenta PMB gratuita para descargar. Visor disponible sin conexión.",
    "Account PMB gratuito per scaricare. Viewer utilizzabile offline.",
    "Conta PMB gratuita para descarregar. Visualizador offline.",
    "Kostenloses PMB-Konto zum Download. Viewer offline nutzbar."
  ],
  "local": [
    "Traitement local",
    "Local processing",
    "Procesamiento local",
    "Elaborazione locale",
    "Processamento local",
    "Lokale Verarbeitung"
  ],
  "formats": [
    "Maquettes IFC",
    "IFC models",
    "Modelos IFC",
    "Modelli IFC",
    "Modelos IFC",
    "IFC-Modelle"
  ],
  "languages": [
    "6 langues",
    "6 languages",
    "6 idiomas",
    "6 lingue",
    "6 idiomas",
    "6 Sprachen"
  ],
  "free": [
    "Viewer gratuit",
    "Free viewer",
    "Visor gratuito",
    "Viewer gratuito",
    "Visualizador gratuito",
    "Kostenloser Viewer"
  ],
  "ifcDemoTitle": [
    "PMB IFC Platform en action.",
    "PMB IFC Platform in action.",
    "PMB IFC Platform en acción.",
    "PMB IFC Platform in azione.",
    "PMB IFC Platform em ação.",
    "PMB IFC Platform in Aktion."
  ],
  "demoLabel": [
    "Démonstration de la plateforme IFC",
    "IFC platform demonstration",
    "Demostración de la plataforma IFC",
    "Dimostrazione della piattaforma IFC",
    "Demonstração da plataforma IFC",
    "Demo der IFC-Plattform"
  ],
  "demoCaption": [
    "Démonstration existante — l’interface de la bêta peut avoir évolué.",
    "Existing demo — the beta interface may have changed.",
    "Demo existente: la interfaz beta puede haber cambiado.",
    "Demo esistente: l’interfaccia beta potrebbe essere cambiata.",
    "Demonstração existente — a interface beta pode ter evoluído.",
    "Vorhandene Demo – die Beta-Oberfläche kann sich geändert haben."
  ],
  "videoFallback": [
    "Votre navigateur ne prend pas en charge cette vidéo.",
    "Your browser does not support this video.",
    "Su navegador no admite este vídeo.",
    "Il browser non supporta questo video.",
    "O navegador não suporta este vídeo.",
    "Ihr Browser unterstützt dieses Video nicht."
  ],
  "workflowTitle": [
    "De la maquette au résultat.",
    "From model to result.",
    "Del modelo al resultado.",
    "Dal modello al risultato.",
    "Do modelo ao resultado.",
    "Vom Modell zum Ergebnis."
  ],
  "workflowIntro": [
    "Un workflow de contrôle BIM conçu pour les projets multi-maquettes.",
    "A BIM quality workflow designed for multi-model projects.",
    "Un flujo de control BIM diseñado para proyectos con varios modelos.",
    "Un flusso di controllo BIM pensato per progetti multimodello.",
    "Um fluxo de controlo BIM para projetos com vários modelos.",
    "Ein BIM-Prüfworkflow für Projekte mit mehreren Modellen."
  ],
  "step1": [
    "Importer et fédérer",
    "Import and federate",
    "Importar y federar",
    "Importa e federa",
    "Importar e federar",
    "Importieren und zusammenführen"
  ],
  "step1d": [
    "Explorez les modèles, leurs classes et propriétés IFC.",
    "Explore models, their IFC classes and properties.",
    "Explore modelos, clases y propiedades IFC.",
    "Esplora modelli, classi e proprietà IFC.",
    "Explore modelos, classes e propriedades IFC.",
    "Modelle, IFC-Klassen und Eigenschaften erkunden."
  ],
  "step2": [
    "Contrôler",
    "Check",
    "Comprobar",
    "Controlla",
    "Verificar",
    "Prüfen"
  ],
  "step2d": [
    "Appliquez vos règles qualité et identifiez les écarts.",
    "Apply your quality rules and identify deviations.",
    "Aplique sus reglas de calidad e identifique desviaciones.",
    "Applica le regole di qualità e individua gli scostamenti.",
    "Aplique regras de qualidade e identifique desvios.",
    "Qualitätsregeln anwenden und Abweichungen erkennen."
  ],
  "step3": [
    "Analyser et coordonner",
    "Analyse and coordinate",
    "Analizar y coordinar",
    "Analizza e coordina",
    "Analisar e coordenar",
    "Analysieren und koordinieren"
  ],
  "step3d": [
    "Priorisez les résultats et suivez les incidents BCF.",
    "Prioritise results and track BCF issues.",
    "Priorice resultados y siga incidencias BCF.",
    "Dai priorità ai risultati e segui le issue BCF.",
    "Priorize resultados e acompanhe ocorrências BCF.",
    "Ergebnisse priorisieren und BCF-Vorgänge verfolgen."
  ],
  "step4": [
    "Partager les résultats",
    "Share results",
    "Compartir resultados",
    "Condividi i risultati",
    "Partilhar resultados",
    "Ergebnisse teilen"
  ],
  "step4d": [
    "Exploitez les données et générez vos rapports.",
    "Leverage data and generate reports.",
    "Aproveche los datos y genere informes.",
    "Sfrutta i dati e genera report.",
    "Explore os dados e gere relatórios.",
    "Daten auswerten und Berichte erstellen."
  ],
  "featuresTitle": [
    "Une plateforme, six domaines métier.",
    "One platform, six workflows.",
    "Una plataforma, seis ámbitos de trabajo.",
    "Una piattaforma, sei ambiti operativi.",
    "Uma plataforma, seis áreas de trabalho.",
    "Eine Plattform, sechs Anwendungsbereiche."
  ],
  "featuresIntro": [
    "Les fonctionnalités avancées sont réunies dans IFC Pro. Le viewer, la fédération et le BCF restent accessibles dans IFC Free.",
    "Advanced features are included in IFC Pro. The viewer, federation and BCF remain available in IFC Free.",
    "Las funciones avanzadas están en IFC Pro. El visor, la federación y BCF siguen disponibles en IFC Free.",
    "Le funzioni avanzate sono in IFC Pro. Viewer, federazione e BCF restano in IFC Free.",
    "As funções avançadas estão no IFC Pro. Visualizador, federação e BCF continuam no IFC Free.",
    "Erweiterte Funktionen in IFC Pro. Viewer, Modellzusammenführung und BCF bleiben in IFC Free verfügbar."
  ],
  "view": [
    "Visualisation & fédération",
    "Visualisation & federation",
    "Visualización y federación",
    "Visualizzazione e federazione",
    "Visualização e federação",
    "Visualisierung und Modellzusammenführung"
  ],
  "viewd": [
    "Viewer multi-maquettes, propriétés IFC, navigation 3D et BCF.",
    "Multi-model viewer, IFC properties, 3D navigation and BCF.",
    "Visor multimodelo, propiedades IFC, navegación 3D y BCF.",
    "Viewer multimodello, proprietà IFC, navigazione 3D e BCF.",
    "Visualizador multimodelo, propriedades IFC, navegação 3D e BCF.",
    "Mehrmodell-Viewer, IFC-Eigenschaften, 3D-Navigation und BCF."
  ],
  "quality": [
    "Contrôle qualité",
    "Quality control",
    "Control de calidad",
    "Controllo qualità",
    "Controlo de qualidade",
    "Qualitätsprüfung"
  ],
  "qualityd": [
    "Profils de règles, contrôles des paramètres et de la géométrie, niveaux de sévérité.",
    "Rule profiles, parameter and geometry checks, severity levels.",
    "Perfiles de reglas, controles de parámetros y geometría, niveles de gravedad.",
    "Profili di regole, controlli di parametri e geometria, livelli di gravità.",
    "Perfis de regras, verificação de parâmetros e geometria, níveis de gravidade.",
    "Regelprofile, Parameter- und Geometrieprüfungen, Schweregrade."
  ],
  "coord": [
    "Coordination",
    "Coordination",
    "Coordinación",
    "Coordinamento",
    "Coordenação",
    "Koordination"
  ],
  "coordd": [
    "Smart Views, comparaison de versions et géoréférencement.",
    "Smart Views, version comparison and georeferencing.",
    "Smart Views, comparación de versiones y georreferenciación.",
    "Smart Views, confronto delle versioni e georeferenziazione.",
    "Smart Views, comparação de versões e georreferenciação.",
    "Smart Views, Versionsvergleich und Georeferenzierung."
  ],
  "data": [
    "Données BIM",
    "BIM data",
    "Datos BIM",
    "Dati BIM",
    "Dados BIM",
    "BIM-Daten"
  ],
  "datad": [
    "Data Manager, édition des propriétés, nomenclatures et quantités.",
    "Data Manager, property editing, schedules and quantities.",
    "Data Manager, edición de propiedades, listados y cantidades.",
    "Data Manager, modifica delle proprietà, abachi e quantità.",
    "Data Manager, edição de propriedades, listagens e quantidades.",
    "Data Manager, Eigenschaften bearbeiten, Bauteillisten und Mengen."
  ],
  "report": [
    "Pilotage & reporting",
    "Monitoring & reporting",
    "Seguimiento e informes",
    "Monitoraggio e report",
    "Acompanhamento e relatórios",
    "Steuerung und Berichte"
  ],
  "reportd": [
    "Planification des contrôles, historique et rapports d’analyse.",
    "Scheduled checks, history and analysis reports.",
    "Planificación de controles, historial e informes de análisis.",
    "Pianificazione dei controlli, cronologia e report di analisi.",
    "Planeamento de controlos, histórico e relatórios de análise.",
    "Prüfplanung, Verlauf und Analyseberichte."
  ],
  "opt": [
    "Optimisation IFC",
    "IFC optimisation",
    "Optimización IFC",
    "Ottimizzazione IFC",
    "Otimização IFC",
    "IFC-Optimierung"
  ],
  "optd": [
    "Diagnostic de la complexité géométrique et optimisation des maquettes.",
    "Geometric complexity diagnostics and model optimisation.",
    "Diagnóstico de complejidad geométrica y optimización de modelos.",
    "Diagnostica della complessità geometrica e ottimizzazione dei modelli.",
    "Diagnóstico da complexidade geométrica e otimização dos modelos.",
    "Diagnose geometrischer Komplexität und Modelloptimierung."
  ],
  "details": [
    "Découvrir toutes les fonctionnalités",
    "Explore all features",
    "Descubrir todas las funciones",
    "Scopri tutte le funzionalità",
    "Descobrir todas as funcionalidades",
    "Alle Funktionen entdecken"
  ],
  "documentation": [
    "Documentation IFC",
    "IFC documentation",
    "Documentación IFC",
    "Documentazione IFC",
    "Documentação IFC",
    "IFC-Dokumentation"
  ],
  "secureTitle": [
    "Vos fichiers restent sur votre poste.",
    "Your files stay on your workstation.",
    "Sus archivos permanecen en su equipo.",
    "I file restano sulla tua postazione.",
    "Os seus ficheiros permanecem no seu computador.",
    "Ihre Dateien bleiben auf Ihrem Arbeitsplatz."
  ],
  "secureDesc": [
    "La plateforme traite les maquettes localement. Le compte et les licences utilisent un service centralisé ; le viewer gratuit fonctionne sans connexion après téléchargement.",
    "The platform processes models locally. Accounts and licences use a central service; the free viewer works offline after download.",
    "La plataforma procesa modelos localmente. Las cuentas y licencias usan un servicio centralizado; el visor gratuito funciona sin conexión tras la descarga.",
    "La piattaforma elabora i modelli localmente. Account e licenze usano un servizio centralizzato; il viewer gratuito funziona offline dopo il download.",
    "A plataforma processa os modelos localmente. Contas e licenças usam um serviço centralizado; o visualizador gratuito funciona offline após descarregar.",
    "Die Plattform verarbeitet Modelle lokal. Konten und Lizenzen nutzen einen zentralen Dienst; der kostenlose Viewer funktioniert nach dem Download offline."
  ],
  "tech": [
    "Architecture et déploiement",
    "Architecture and deployment",
    "Arquitectura y despliegue",
    "Architettura e distribuzione",
    "Arquitetura e implementação",
    "Architektur und Bereitstellung"
  ],
  "revitTitle": [
    "Automatisez aussi votre production Revit.",
    "Automate your Revit production too.",
    "Automatice también su producción Revit.",
    "Automatizza anche la produzione Revit.",
    "Automatize também a sua produção Revit.",
    "Automatisieren Sie auch Ihre Revit-Produktion."
  ],
  "revitIntro": [
    "Un plugin indépendant pour gagner du temps sur les tâches répétitives : gestion des données, codification, publication et contrôle du modèle.",
    "A standalone plugin to save time on repetitive tasks: data management, classification, publishing and model checking.",
    "Un plugin independiente para ahorrar tiempo: gestión de datos, codificación, publicación y control del modelo.",
    "Un plugin indipendente per risparmiare tempo: gestione dati, codifica, pubblicazione e controllo del modello.",
    "Um plugin independente para poupar tempo: gestão de dados, codificação, publicação e controlo do modelo.",
    "Ein eigenständiges Plugin für wiederkehrende Aufgaben: Datenmanagement, Kodierung, Veröffentlichung und Modellprüfung."
  ],
  "revitDetails": [
    "Découvrir le plugin Revit",
    "Explore the Revit plugin",
    "Descubrir el plugin Revit",
    "Scopri il plugin Revit",
    "Descobrir o plugin Revit",
    "Revit-Plugin entdecken"
  ],
  "revitStatus": [
    "Bêta 01 • comptes autorisés",
    "Beta 01 • authorised accounts",
    "Beta 01 • cuentas autorizadas",
    "Beta 01 • account autorizzati",
    "Beta 01 • contas autorizadas",
    "Beta 01 • autorisierte Konten"
  ],
  "revitDocs": [
    "Documentation Revit",
    "Revit documentation",
    "Documentación Revit",
    "Documentazione Revit",
    "Documentação Revit",
    "Revit-Dokumentation"
  ],
  "revitCompatibility": [
    "Profils compilés pour Revit 2023 à 2027 ; mise à jour validée dans Revit 2023. Les autres versions restent à qualifier.",
    "Profiles compiled for Revit 2023 to 2027; update validated in Revit 2023. Other versions still require runtime validation.",
    "Perfiles compilados para Revit 2023 a 2027; actualización validada en Revit 2023. Las demás versiones requieren validación.",
    "Profili compilati per Revit 2023–2027; aggiornamento validato in Revit 2023. Le altre versioni richiedono convalida.",
    "Perfis compilados para Revit 2023–2027; atualização validada no Revit 2023. As restantes versões requerem validação.",
    "Profile für Revit 2023 bis 2027 kompiliert; Update in Revit 2023 validiert. Weitere Versionen müssen noch geprüft werden."
  ],
  "revitDownload": [
    "Accéder au téléchargement",
    "Access the download",
    "Acceder a la descarga",
    "Accedi al download",
    "Aceder à descarga",
    "Zum Download"
  ],
  "resources": [
    "Ressources et assistance",
    "Resources and support",
    "Recursos y asistencia",
    "Risorse e assistenza",
    "Recursos e assistência",
    "Ressourcen und Support"
  ],
  "release": [
    "Versions & compatibilité",
    "Releases & compatibility",
    "Versiones y compatibilidad",
    "Versioni e compatibilità",
    "Versões e compatibilidade",
    "Versionen und Kompatibilität"
  ],
  "releaseD": [
    "Consultez les versions et le statut des bêtas.",
    "View releases and beta status.",
    "Consulte versiones y estado de las betas.",
    "Consulta versioni e stato delle beta.",
    "Consulte versões e estado das betas.",
    "Versionen und Beta-Status ansehen."
  ],
  "faq": [
    "Questions fréquentes",
    "Frequently asked questions",
    "Preguntas frecuentes",
    "Domande frequenti",
    "Perguntas frequentes",
    "Häufig gestellte Fragen"
  ],
  "faqD": [
    "Installation, accès, licences et fonctionnalités.",
    "Installation, access, licensing and features.",
    "Instalación, acceso, licencias y funciones.",
    "Installazione, accesso, licenze e funzionalità.",
    "Instalação, acesso, licenças e funcionalidades.",
    "Installation, Zugriff, Lizenzen und Funktionen."
  ],
  "support": [
    "Contacter le support",
    "Contact support",
    "Contactar con soporte",
    "Contatta il supporto",
    "Contactar o suporte",
    "Support kontaktieren"
  ],
  "supportD": [
    "Une question ou un retour sur la bêta ?",
    "Questions or feedback about the beta?",
    "¿Preguntas o comentarios sobre la beta?",
    "Domande o feedback sulla beta?",
    "Dúvidas ou comentários sobre a beta?",
    "Fragen oder Feedback zur Beta?"
  ],
  "pricing": [
    "Voir les tarifs",
    "View pricing",
    "Ver precios",
    "Vedi i prezzi",
    "Ver preços",
    "Preise ansehen"
  ],
  "pricingTitle": [
    "Deux produits. Free ou Pro.",
    "Two products. Free or Pro.",
    "Dos productos. Free o Pro.",
    "Due prodotti. Free o Pro.",
    "Dois produtos. Free ou Pro.",
    "Zwei Produkte. Free oder Pro."
  ],
  "pricingDesc": [
    "Tarifs indicatifs HT par utilisateur. L’achat en ligne n’est pas encore ouvert.",
    "Indicative prices per user, excluding VAT. Online sales are not open yet.",
    "Precios orientativos por usuario, sin IVA. La venta en línea aún no está abierta.",
    "Prezzi indicativi per utente, IVA esclusa. Le vendite online non sono ancora aperte.",
    "Preços indicativos por utilizador, sem IVA. As vendas online ainda não estão abertas.",
    "Richtpreise pro Nutzer, zzgl. MwSt. Online-Verkauf noch nicht geöffnet."
  ],
  "demoTitle": [
    "Pimp My BIM en action.",
    "Pimp My BIM in action.",
    "Pimp My BIM en acción.",
    "Pimp My BIM in azione.",
    "Pimp My BIM em ação.",
    "Pimp My BIM in Aktion."
  ],
  "demoIntro": [
    "Découvrez les démonstrations IFC et Revit. Les vidéos existantes illustrent les workflows ; les prochaines captures présenteront l’interface mise à jour.",
    "Watch the IFC and Revit demos. Existing videos show workflows; upcoming captures will show the updated interface.",
    "Vea las demos IFC y Revit. Los vídeos existentes muestran flujos de trabajo; las próximas capturas mostrarán la interfaz actualizada.",
    "Guarda le demo IFC e Revit. I video esistenti mostrano i flussi di lavoro; le prossime immagini mostreranno l’interfaccia aggiornata.",
    "Veja as demonstrações IFC e Revit. Os vídeos existentes ilustram os fluxos; as próximas capturas mostrarão a interface atualizada.",
    "IFC- und Revit-Demos ansehen. Vorhandene Videos zeigen Workflows; neue Aufnahmen werden die aktualisierte Oberfläche zeigen."
  ],
  "demoDescription": [
    "Pimp My BIM — démonstrations IFC et Revit.",
    "Pimp My BIM — IFC and Revit demos.",
    "Pimp My BIM — demos IFC y Revit.",
    "Pimp My BIM — demo IFC e Revit.",
    "Pimp My BIM — demonstrações IFC e Revit.",
    "Pimp My BIM — IFC- und Revit-Demos."
  ],
  "demoPageTitle": [
    "Démonstrations — Pimp My BIM",
    "Demos — Pimp My BIM",
    "Demostraciones — Pimp My BIM",
    "Demo — Pimp My BIM",
    "Demonstrações — Pimp My BIM",
    "Demos — Pimp My BIM"
  ],
  "ifcPageTitle": [
    "PMB IFC Platform — Viewer et contrôle qualité IFC",
    "PMB IFC Platform — IFC viewer and quality control",
    "PMB IFC Platform — Visor y control de calidad IFC",
    "PMB IFC Platform — Viewer e controllo qualità IFC",
    "PMB IFC Platform — Visualizador e controlo de qualidade IFC",
    "PMB IFC Platform — IFC-Viewer und Qualitätsprüfung"
  ],
  "revitPageTitle": [
    "PMB Revit Plugin — Automatisation BIM",
    "PMB Revit Plugin — BIM automation",
    "PMB Revit Plugin — Automatización BIM",
    "PMB Revit Plugin — Automazione BIM",
    "PMB Revit Plugin — Automatização BIM",
    "PMB Revit Plugin — BIM-Automatisierung"
  ],
  "revitDemo": [
    "Démonstration du plugin Revit",
    "Revit plugin demonstration",
    "Demostración del plugin Revit",
    "Dimostrazione del plugin Revit",
    "Demonstração do plugin Revit",
    "Demo des Revit-Plugins"
  ],
  "next": [
    "Prêt à découvrir PMB IFC Platform ?",
    "Ready to explore PMB IFC Platform?",
    "¿Listo para descubrir PMB IFC Platform?",
    "Pronto a scoprire PMB IFC Platform?",
    "Pronto para descobrir PMB IFC Platform?",
    "Bereit für PMB IFC Platform?"
  ],
  "examples": [
    "Exemples de workflows",
    "Workflow examples",
    "Ejemplos de flujos de trabajo",
    "Esempi di flussi di lavoro",
    "Exemplos de fluxos de trabalho",
    "Workflow-Beispiele"
  ],
  "revit1": [
    "BIM Health & contrôle",
    "BIM Health & checks",
    "BIM Health y control",
    "BIM Health e controlli",
    "BIM Health e controlo",
    "BIM Health und Prüfungen"
  ],
  "revit1d": [
    "Identifiez les points de vigilance dans le modèle Revit.",
    "Identify points requiring attention in your Revit model.",
    "Identifique los puntos de atención del modelo Revit.",
    "Individua i punti di attenzione nel modello Revit.",
    "Identifique pontos de atenção no modelo Revit.",
    "Prüfbedarf im Revit-Modell erkennen."
  ],
  "revit2": [
    "Data & codification",
    "Data & classification",
    "Datos y codificación",
    "Dati e codifica",
    "Dados e codificação",
    "Daten und Kodierung"
  ],
  "revit2d": [
    "Gérez les paramètres et structurez les informations.",
    "Manage parameters and structure information.",
    "Gestione parámetros y estructure la información.",
    "Gestisci i parametri e struttura le informazioni.",
    "Gira parâmetros e estruture informações.",
    "Parameter verwalten und Informationen strukturieren."
  ],
  "revit3": [
    "Publication",
    "Publishing",
    "Publicación",
    "Pubblicazione",
    "Publicação",
    "Veröffentlichung"
  ],
  "revit3d": [
    "Préparez vos livrables et automatisez les exports.",
    "Prepare deliverables and automate exports.",
    "Prepare entregables y automatice exportaciones.",
    "Prepara i deliverable e automatizza le esportazioni.",
    "Prepare entregáveis e automatize exportações.",
    "Lieferdokumente vorbereiten und Exporte automatisieren."
  ],
  "skip": [
    "Aller au contenu",
    "Skip to content",
    "Ir al contenido",
    "Vai al contenuto",
    "Ir para o conteúdo",
    "Zum Inhalt springen"
  ],
  "mediaNote": [
    "Présentation de la bêta",
    "Beta overview",
    "Presentación de la beta",
    "Presentazione della beta",
    "Apresentação da beta",
    "Beta-Übersicht"
  ],
  "itTitle": [
    "Architecture IFC & déploiement",
    "IFC architecture & deployment",
    "Arquitectura IFC y despliegue",
    "Architettura IFC e distribuzione",
    "Arquitetura IFC e implementação",
    "IFC-Architektur und Bereitstellung"
  ],
  "itIntro": [
    "Application de bureau Windows, traitements IFC locaux et service centralisé de comptes et de licences.",
    "Windows desktop application, local IFC processing and central account and licence service.",
    "Aplicación de escritorio Windows, procesamiento IFC local y servicio central de cuentas y licencias.",
    "Applicazione desktop Windows, elaborazione IFC locale e servizio centralizzato di account e licenze.",
    "Aplicação de ambiente de trabalho Windows, processamento IFC local e serviço central de contas e licenças.",
    "Windows-Desktop-Anwendung, lokale IFC-Verarbeitung und zentraler Konto- und Lizenzdienst."
  ],
  "it1": [
    "Maquettes et calculs",
    "Models and computations",
    "Modelos y cálculos",
    "Modelli e calcoli",
    "Modelos e cálculos",
    "Modelle und Berechnungen"
  ],
  "it1d": [
    "Les fichiers sont ouverts et traités sur le poste. Le logiciel n’exige pas l’envoi des maquettes vers un cloud PMB.",
    "Files are opened and processed on the workstation. The software does not require uploading models to a PMB cloud.",
    "Los archivos se abren y procesan en el equipo. No es necesario subir modelos a una nube PMB.",
    "I file vengono aperti ed elaborati sulla postazione. Non è necessario caricare i modelli su un cloud PMB.",
    "Os ficheiros são abertos e processados no computador. Não é necessário enviar modelos para uma cloud PMB.",
    "Dateien werden am Arbeitsplatz geöffnet und verarbeitet. Ein Upload in eine PMB-Cloud ist nicht erforderlich."
  ],
  "it2": [
    "Comptes et licences",
    "Accounts and licences",
    "Cuentas y licencias",
    "Account e licenze",
    "Contas e licenças",
    "Konten und Lizenzen"
  ],
  "it2d": [
    "Connexion internet pour le portail, le téléchargement et les opérations de licence. Viewer gratuit utilisable sans connexion.",
    "Internet required for the portal, download and licence operations. The free viewer works offline.",
    "Internet para el portal, descarga y operaciones de licencia. El visor gratuito funciona sin conexión.",
    "Internet per portale, download e operazioni di licenza. Viewer gratuito utilizzabile offline.",
    "Internet para portal, descarga e operações de licença. Visualizador gratuito offline.",
    "Internet für Portal, Download und Lizenzvorgänge erforderlich. Kostenloser Viewer offline nutzbar."
  ],
  "it3": [
    "Déploiement en entreprise",
    "Enterprise deployment",
    "Despliegue en empresa",
    "Distribuzione aziendale",
    "Implementação empresarial",
    "Unternehmensbereitstellung"
  ],
  "it3d": [
    "L’installateur Windows et les mises à jour sont distribués via les canaux PMB. Validez la bêta sur les postes et fichiers cibles avant un déploiement large.",
    "The Windows installer and updates are distributed through PMB channels. Validate the beta on target workstations and files before broad deployment.",
    "El instalador Windows y las actualizaciones se distribuyen por los canales PMB. Valide la beta con equipos y archivos objetivo antes de desplegarla.",
    "Installer Windows e aggiornamenti sono distribuiti tramite i canali PMB. Valida la beta su postazioni e file target prima di una distribuzione ampia.",
    "O instalador Windows e as atualizações são distribuídos pelos canais PMB. Valide a beta nos equipamentos e ficheiros alvo antes de uma implementação ampla.",
    "Windows-Installer und Updates werden über PMB-Kanäle verteilt. Die Beta vor breiter Bereitstellung auf Zielrechnern und mit Zieldateien prüfen."
  ],
  "revitTech": [
    "Architecture du plugin Revit",
    "Revit plugin architecture",
    "Arquitectura del plugin Revit",
    "Architettura del plugin Revit",
    "Arquitetura do plugin Revit",
    "Revit-Plugin-Architektur"
  ]
};
  function render() {
    const requested = localStorage.getItem('pmb-site-lang') || (navigator.language || 'fr').slice(0,2).toLowerCase();
    const index = locales.includes(requested) ? locales.indexOf(requested) : 1;
    document.documentElement.lang = locales[index];
    for (const el of document.querySelectorAll('[data-copy]')) if (copy[el.dataset.copy]) el.textContent = copy[el.dataset.copy][index];
    for (const el of document.querySelectorAll('[data-copy-content]')) if (copy[el.dataset.copyContent]) el.content = copy[el.dataset.copyContent][index];
    for (const el of document.querySelectorAll('[data-copy-aria]')) if (copy[el.dataset.copyAria]) el.setAttribute('aria-label',copy[el.dataset.copyAria][index]);
    window.dispatchEvent(new Event('pmb:documentation-translated'));
  }
  render();
  window.addEventListener('pmb:translations-ready',render);
})();
