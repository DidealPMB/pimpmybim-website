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

### Ordre de bascule compatible, uniquement après accord

1. Vérifier les contrôles des deux révisions. Conserver les références des images API et Admin actuelles, du déploiement Pages précédent et des routes et liaisons Cloudflare. Ne copier aucun secret dans le rapport. Suspendre brièvement les nouvelles inscriptions avec le commutateur existant et laisser fonctionner les connexions.
2. Sur OVH, refaire un dump PostgreSQL au format personnalisé à accès restreint et contrôler sa lecture intégrale. Vérifier que la dernière migration est AddCompaniesAndActivationAudit. Appliquer le SQL transactionnel de AddRegistrationIdentity puis démarrer API et Admin Web. Vérifier la santé, la connexion d’un ancien compte et GET /api/account/terms/current avec registrationSchema égal à 2. Au moindre échec, arrêter ici.
3. Dans Pages, lier MANUAL_INSTALLERS au bucket de distribution uniquement sur l’environnement de production de confiance. Ne donner aucun accès au bucket réel aux aperçus des contributions publiques. Vérifier que r2.dev est désactivé et qu’aucun alias ne contourne le filtrage. Conserver les variables et secrets existants. Publier la révision validée, purger les variantes avec et sans extension de account et downloads ainsi que leurs scripts, y compris les URL versionnées. Vérifier Cache-Control, puis réactiver les inscriptions. Tester les deux formulaires, la vérification par e-mail, la reprise, les deux téléchargements et le refus Revit sans droit.
4. La nouvelle page vérifie le contrat avant envoi. Un ancien HTML avec le nouveau script recharge le formulaire une seule fois. Un onglet contenant encore les deux anciens fichiers reçoit un 409 REGISTRATION_FORM_OUTDATED sans création de compte. Son ancien script peut afficher une erreur générique. Il faut recharger l’onglet. Aucune identité n’est déduite d’un pseudonyme.
5. Le 30 décembre 2026, les sept profils bêta Revit (2023, 2024, 2025-net8, 2025-net10, 2026-net8, 2026-net10 et 2027) utilisaient chacun un ZIP accessible, distinct du Setup de la bêta 38. Recontrôler ces flux avant la bascule. En dernier, activer le Worker de distribution avec la configuration de cloudflare/wrangler.toml sur la route Revit uniquement et LEGACY_IFC_UPDATES=true. Vérifier que le Setup Revit direct est refusé, que sa copie authentifiée est intacte et que les manifestes, les ZIP et les EXE IFC restent accessibles, y compris en requêtes partielles. Ne modifier ni les objets, ni les manifestes, ni les installateurs.
6. **Contournement résiduel assumé** — les EXE IFC restent téléchargeables sans compte via leurs URL publiques connues des anciens updaters. Les ZIP techniques Revit restent publics également. Le contrôle des droits du logiciel reste en vigueur. Tant que le Worker n’est pas activé, le Setup Revit est lui aussi accessible directement.

### Retour arrière

- Si une mise à jour échoue, remettre immédiatement la route de distribution précédente et contrôler les manifestes et les fichiers. Le Setup Revit peut alors redevenir public.
- Si le site ou l’API échoue, suspendre les inscriptions, rétablir les routes et le déploiement Pages précédents avec leurs liaisons, purger les mêmes URL, puis rétablir les images Admin et API précédentes. Tester la connexion, les droits et les mises à jour avant de rouvrir les inscriptions. Ne pas recréer les volumes.
- Conserver les trois colonnes nullables. Ne pas exécuter Down ni restaurer automatiquement le dump, afin de préserver les écritures intervenues depuis la bascule.
