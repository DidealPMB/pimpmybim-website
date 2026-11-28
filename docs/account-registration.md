# Intégration du compte client

Le formulaire d'inscription appelle les endpoints décrits dans la PR PMB License #6 :
- `POST /api/account/register` avec `displayName`, `email`, `password` et `turnstileToken`.
- `POST /api/account/email/verify` avec le jeton de la query string `?verify=`.
- `POST /api/account/email/resend` avec `email` et un nouveau `turnstileToken`.

L'inscription ne connecte pas automatiquement l'utilisateur. Un message neutre demande de consulter sa boîte e-mail. La connexion affiche une action de renvoi lorsque l'API retourne `403 EMAIL_NOT_VERIFIED`.

## Clé publique Turnstile

Sur Cloudflare Pages, `functions/account-config.js` est servi à l'URL `/account-config` (sans extension). La fonction lit la variable publique `TURNSTILE_SITE_KEY` dans l'environnement Pages actif et la transmet à la page du compte. Configurez cette variable dans **Aperçu (Preview)** pour tester la PR, puis dans **Production** seulement lors de la mise en production.

Créez/configurez le widget Turnstile pour le hostname de la page de compte. La clé secrète reste uniquement côté API et ne doit jamais être ajoutée à ce dépôt ni à Cloudflare Pages.

La page affiche une erreur explicite tant que la Site Key publique n'est pas configurée. Le renvoi de lien et l'inscription exigent chacun une nouvelle validation Turnstile.

## Ordre de mise en service

1. Configurer la Site Key publique dans l'environnement Pages **Aperçu**.
2. Déployer l'aperçu de cette PR et vérifier que Turnstile s'affiche.
3. Déployer séparément l'API avec la clé secrète Turnstile et la clé API Brevo.
4. Tester création, mail de confirmation, connexion avant/après vérification et renvoi.

Cette PR ne configure ni le VPS ni Caddy et ne déploie pas le site en production.
