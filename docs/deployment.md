# Déploiement du site PMB

Cloudflare Pages (`pimpmybim-pages`) est la cible de production. Les domaines `pimpmybim.fr` et `www.pimpmybim.fr` sont rattachés au projet Pages. La branche `main` déclenche le déploiement de production ; les autres branches servent aux aperçus.

## Routes de référence

- `functions/api/account/[[path]].js` : proxy HTTPS vers le serveur de comptes et licences OVH.
- `functions/account-config.js` : configuration publique Turnstile par environnement Pages.
- `functions/api/updates/latest.js` : métadonnées validées de la dernière version, lues sur `download.pimpmybim.fr`.
- `functions/api/updates/history.js` : historique de distribution IFC.

Les installateurs et leurs métadonnées restent dans Cloudflare R2. Le contrat public de l’updater IFC, les URL de distribution et les secrets du VPS ne changent pas.

Le Worker autonome historique n'est pas la cible de production : le tableau de bord Cloudflare ne présente aucune route Worker configurée pour le domaine au 3 décembre 2026. Vérifier les dépendances externes avant toute réintroduction d’un déploiement Worker.

## Validation

Exécuter `npm test` (Node.js 22 recommandé), puis vérifier les quatre routes dans l’aperçu Pages : configuration publique, latest beta, historique, compte anonyme (401). Vérifier également inscription/connexion, refus Analytics et téléchargement après connexion. L’aperçu doit disposer de sa configuration Turnstile adaptée ; ne pas exposer de clé secrète.

Aucune modification DNS, R2 ou OVH n’est requise pour le nettoyage des fichiers Worker historiques.

## Téléchargements manuels et mises à jour

La navigation globale, les offres, la fiche Revit (#revit) et les liens de versions dans updates.html convergent vers downloads.html. La page conserve la version IFC ou le produit Revit lors de la connexion. Après inscription, une intention de retour sans identifiant personnel est valable 30 minutes dans le même navigateur.

GET /api/download reçoit le jeton dans Authorization. Pages consulte le profil courant via le proxy, contrôle les droits puis transmet le flux R2 sans URL publique ni cache. IFC reste disponible aux comptes Free actifs vérifiés. Revit Beta 01 exige en plus un droit bêta PMB-REVIT actif. Seules les cinq versions IFC proposées et la version Revit courante sont admises. Le navigateur met le fichier en mémoire avant enregistrement.

### Préparation avant toute mise en service

1. Coordonner avec PMB-License #23. L’ancien formulaire ne peut plus inscrire de compte sur la nouvelle API. Actualiser le cache des pages et des scripts ensemble.
2. Configurer la liaison R2 MANUAL_INSTALLERS dans Pages, avec les clés exactes des manifestes sans le premier slash. Utiliser un compartiment de test pour les aperçus. Vérifier les tailles et SHA-256 des fichiers à la publication. Ne pas rendre le compartiment accessible via r2.dev ni via un autre domaine sans filtrage. Vérifier aussi les anciens alias, conserver les clés techniques nécessaires. Sans liaison le téléchargement échoue sans repli public.
3. Le déploiement Pages seul ne ferme pas le domaine de distribution. Préparer séparément le module cloudflare/distribution.js sur la route download.pimpmybim.fr/* devant R2, sans contournement en cas de panne. Purger les anciennes réponses en cache. Tester d’abord sur un domaine de validation. Confirmer sur les versions Revit déjà distribuées que le fichier Setup Beta 01 est uniquement manuel avant d’activer son blocage. Les autres ressources de mise à jour et les manifestes continuent vers l’origine.
4. **Compatibilité IFC** — définir explicitement LEGACY_IFC_UPDATES=true avant toute activation avec les clients actuels. Le manifeste beta/latest.json désigne le même EXE que le site. Tout client qui connaît cette URL peut donc encore le télécharger. La fermeture complète exige un mécanisme d’authentification des mises à jour côté client et la migration du parc. Ensuite seulement, passer à false. Le mode strict bloque les EXE IFC même si le client fournit un User-Agent d’updater. Les anciens clients anonymes échoueraient dans ce mode.
5. Contrôler en préproduction les réponses 401/403 de Pages, les droits Free et bêta, les accès GET/HEAD/Range directs, les alias R2, les empreintes des fichiers obtenus et une mise à jour réelle depuis chaque client pris en charge. Vérifier le retour depuis Brevo et Turnstile. Ne pas journaliser Authorization, les formulaires ou les profils. Aucun déploiement de ce Worker ne fait partie de la PR Pages.
