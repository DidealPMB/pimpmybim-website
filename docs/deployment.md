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
