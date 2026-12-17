# Kandorya — Character Sheet Generator

Monorepo Spec-Driven (Spec Kit) pour fiches personnages GN Kandorya.

## Stack

- **Web**: Ionic React (`apps/web`)
- **API**: NestJS (`apps/api`)
- **DB**: PostgreSQL (`docker-compose.yml`)
- **Domain**: calculateurs purs (`packages/domain`)

## Quick start

See also: [`specs/001-larp-character-sheets/quickstart.md`](specs/001-larp-character-sheets/quickstart.md) and recorded results in [`quickstart-results.md`](specs/001-larp-character-sheets/quickstart-results.md).

```bash
cp .env.example .env
docker compose up -d postgres
npm install
npm run build -w @kandorya/domain -w @kandorya/validation-schemas
npm run db:migrate
npm run db:seed
npm run dev:api
# other terminal
npm run dev:web
```

Demo accounts (password `password123`):

- `player@example.com` — PLAYER  
- `orga@example.com` — ORGANIZER  
- `rules@example.com` — RULE_ADMIN  

API docs: http://localhost:3001/api/docs

## Règles / sources BDD

- `docs/rules/kandorya_academies_pe_2026.md` — coûts PE Académies 2026
- `kandorya_specification_technique.md` — spécification technique

Seeds: `database/seeds/` (FR UI strings in `004_i18n_fr_ui.sql`; EN is optional via admin import).

## Éditeur de personnage

Les onglets Personnage, Académies et Fiche remplie partagent la même fiche. Les choix
et leurs descriptions viennent du catalogue actif. Le navigateur utilise le moteur
`@kandorya/domain` pour l’aperçu immédiat, puis affiche le résultat validé par l’API.
Les dons d’archétypes restent distincts des achats dans les sauvegardes.

- Les brouillons s’enregistrent automatiquement. Après une coupure pendant l’édition,
  la synchronisation reprend au retour de la connexion.
- Les fichiers JSON `kandorya-catalogue-v1` transfèrent uniquement le nom et les codes
  de sélection. Le compte, les PE, le statut et les inscriptions restent sur le serveur.
  Les fichiers du prototype HTML utilisent des identifiants différents.
- La fiche papier reprend le format A4 en deux exemplaires. Le texte complet reste
  disponible si la liste des choix dépasse le nombre de lignes du formulaire.

## Participations aux foires

À la création d’une fiche ou dans **Journal PE**, le joueur déclare ses totaux cumulés.
Le serveur crédite immédiatement la différence sur le compte, dans la limite de 50 PE
en incluant les 10 PE initiaux. Une seconde fiche avec les mêmes totaux ne rapporte rien.
Le livret de juin 2026, page 7, prévoit 2 PE par grande foire
et 1 PE par année avec au moins un InterKando officiel depuis 2014. Les trois périodes
historiques avec les week-ends de construction sont limitées à 4, 1 et 1 PE. Par convention,
les InterKandos de 2014 sont comptés uniquement dans le total annuel.

La déclaration porte sur des nombres, sans justificatif ni liste nominative d’événements.
Les totaux ne peuvent qu’augmenter. En cas d’erreur de saisie, l’organisation peut ajuster
le solde dans le journal. Ne pas redéclarer des participations déjà créditées manuellement.

Appliquer la migration 019 avec `npm run db:migrate` avant la mise à jour de l’API.
Elle conserve les soldes et les écritures antérieures. Le test d’intégration de l’API
utilise `KANDORYA_FAIR_TEST_URL` vers une base PostgreSQL locale dédiée, nommée
`kandorya_fair_test`, avec migrations et catalogue actif. Sans cette variable, il est ignoré.

## Inscriptions et accès sur invitation

En production, le serveur Node sert l’interface et l’API sous la même origine HTTPS.
Le lien privé contient une clé dans le fragment de l’URL. Le navigateur l’échange contre un
cookie sécurisé valable sept jours. Toute personne disposant du lien peut s’inscrire.
Pour le révoquer, remplacer la clé, redéployer son empreinte et redémarrer l’application.
Les autorisations déjà accordées par l’ancien lien cessent alors de fonctionner.

Le joueur renseigne son adresse dans **Créer un compte**. Le lien reçu est valable 30 minutes.
L’ouvrir dans le navigateur qui a reçu l’invitation, puis choisir un nom et un mot de passe.
Le compte et le rôle PLAYER ne sont créés qu’à cette étape. Aucun premier inscrit ne reçoit
automatiquement de rôle d’administration. Les confirmations utilisent Sendmail ou SMTP avec TLS.
En local, `MAIL_TRANSPORT=file` écrit les messages de développement dans `.local-mail/` à la
racine du dépôt. Ce mode est interdit en production.

### Publication automatique sur o2switch

Le [workflow GenericGN](.github/workflows/o2switch.yml) compile et teste les propositions
vers `main` avec PostgreSQL 16 et Node 22. Il démarre aussi le paquet dans un dossier
temporaire, avec une invitation et des clés de test.

Après un push sur `main`, le workflow teste le commit reçu. Il interroge ensuite
l’API GitHub pour vérifier que ce commit correspond exactement à la fusion d’une
PR vers `main` dans ce dépôt. Seule une fusion confirmée et testée peut être
publiée. Le workflow vérifie à nouveau la tête de `main` juste avant le transfert.
Les pushs directs, les pushs forcés et les fermetures sans fusion ne publient rien.

Pour une application Passenger déjà initialisée, configurer dans GitHub Actions
la variable `O2SWITCH_FTPS_HOST` et les secrets `O2SWITCH_FTPS_USER` et
`O2SWITCH_FTPS_PASSWORD`. Le compte secondaire o2switch doit être limité au dossier
privé de l’application qui contient `app.js` et `runtime/settings.json`. Vérifier
la présence de `tar` dans l’environnement Node.js de l’hébergement.

La publication par FTPS explicite vérifie le domaine avant le transfert. Le lanceur
contrôle l’empreinte de l’archive avant extraction. Il réutilise la configuration privée,
les clés et la base existantes. Seules les migrations en attente sont appliquées.
Après le redémarrage par `tmp/restart.txt`, le contrôle HTTPS vérifie la révision
et l’accès privé. Si ce contrôle échoue, le script rétablit le lanceur précédent.
Les migrations restent appliquées et doivent être rétrocompatibles. Les archives
et versions décompressées sont conservées sur l’hébergement pour le retour arrière.
Surveiller l’espace disque lors de la maintenance.

### Première installation o2switch

Le dossier applicatif Passenger doit être distinct de la racine publique. Configurer la variable
privée `DATABASE_URL` dans le panneau Node.js, une base dédiée vide au premier lancement,
Node 22 en production et `app.js` comme point d’entrée. Ne pas utiliser les données de démonstration.

1. Construire depuis la racine avec `REACT_APP_API_URL=/api/v1` et `GENERATE_SOURCEMAP=false`
   dans l’environnement, puis `npm run build`.
2. Exécuter `node deploy/dependencies.cjs` puis
   `npm install --prefix .release/stage/runtime --omit=dev --ignore-scripts --no-bin-links`.
3. Exécuter `node deploy/export.cjs` sur la base de référence. Seules les tables explicitement
   sélectionnées dans `deploy/reference.cjs` alimentent le catalogue. Le script ne modifie pas la source.
4. Exécuter `node deploy/stage.cjs`. Conserver hors ligne la clé créée dans `.release/invitation.key`.
   Le fichier privé `.release/Invitation-GenericGN.html` permet d’ouvrir ou de copier le lien.
5. Transférer uniquement `app.js`, `package.json` et `runtime/` depuis `.release/stage`
   vers le dossier applicatif et redémarrer. Préserver les clés générées sur le serveur.
   Ne jamais mettre en ligne le dossier `.release` complet.

L’initialisation transactionnelle vérifie le catalogue et les compteurs avant validation.
Elle refuse une base existante étrangère à ce déploiement. Les redémarrages appliquent les
nouvelles migrations sans réimporter le catalogue ni réinitialiser les comptes.
Le fichier privé `init-status.txt` donne les compteurs **du premier import** et l’état de Sendmail.
Les changements ultérieurs du catalogue passent par l’administration ou par une migration.

## Connexion Private Larp

La connexion est facultative. Sans identifiant client, les boutons indiquent que le service est
désactivé. Les identifiants Kandorya restent utilisables.

1. L’administrateur du site Private Larp doit créer un client OAuth pour visiteurs et membres
   dans les paramètres Headless du site Wix publié, avec la
   [page de connexion Wix](https://dev.wix.com/docs/go-headless/authentication/members/wix-login-page/add-a-wix-login-page-rest).
2. Dans [les URI de retour autorisées](https://dev.wix.com/docs/go-headless/authentication/setup/allow-redirect-uris-and-domains),
   ajouter l’URL exacte du frontend suivie de `/auth/private-larp/callback`. Par exemple,
   `http://localhost:3100/auth/private-larp/callback` pour la session locale sur le port 3100.
   En production, utiliser HTTPS.
3. Dans le fichier `.env` à la racine, définir `PRIVATE_LARP_WIX_CLIENT_ID` avec l’identifiant
   public du client et `PRIVATE_LARP_REDIRECT_URI` avec cette même URL. Vérifier que `CORS_ORIGIN`
   contient l’origine du frontend. Aucun secret Wix n’est requis.
4. Appliquer `npm run db:migrate` et relancer l’API. Pour les tests du connecteur, lancer
   `npm run build -w @kandorya/api` puis `npm test -w @kandorya/api`.

À la première utilisation, se connecter à Kandorya et choisir **Paramètres → Relier mon compte
Private Larp**. Après identification sur Private Larp, vérifier le membre affiché et confirmer
avec le mot de passe Kandorya. Utiliser ensuite **Se connecter avec Private Larp**. La dissociation
se fait dans les paramètres et conserve les fiches et les droits locaux.

Le serveur vérifie le [membre courant](https://dev.wix.com/docs/api-reference/crm/members-contacts/members/member-management/members/get-my-member)
et son statut approuvé. Il utilise son identifiant stable pour la liaison. Aucune création ni
fusion automatique par e-mail. Les jetons Wix sont utilisés en mémoire puis abandonnés.
La connexion ne certifie pas la validité d’un pass payant. La déconnexion Kandorya ne ferme
pas la session sur le site Private Larp.

## Académies 2026

Le [guide du corpus](docs/rules/README.md) décrit les transcriptions et l’extraction JSONL par page.
Les disciplines et leurs effets viennent du catalogue PostgreSQL. Pour mettre à jour une base
existante, exécuter `npm run db:migrate` puis appliquer uniquement
[009_academy_2026.sql](database/seeds/009_academy_2026.sql) à la base configurée.
Le script complète les cursus vides du jeu de règles KANDORYA_MVP et préserve les cursus personnalisés.
Le peuplement normal des bases neuves inclut ce fichier.

- Dans chaque discipline, le joueur ajoute un nombre entier d’heures, dans la limite du prochain
  arcane. Si cet arcane offre un choix, le joueur le précise en ajoutant la dernière heure.
  Les anciennes séances datées restent visibles dans l’historique.
- Les rangs de Maître et Grand Maître attendent une décision dans **File Orga → Titres académiques**.
  L’organisation contrôle sur le terrain les examens, la quête, les quotas, la présence et les dérogations.
  Elle peut consigner une rétrogradation motivée. Les annonces et effets temporaires se jouent en GN.
- L’ancien compteur attribuait un arcane par séance. Les inscriptions sans détail fiable restent
  consultables. La File Orga permet de confirmer les rangs et choix à partir de la fiche papier.
  Les anciennes lignes restent dans l’historique. Aucun rang ne doit être déduit d’un compteur incohérent.
- Les réductions diminuent le coût de la fiche dans la limite de l’achat. Elles ne créditent pas le journal du compte.
  Les dons ne deviennent pas des achats. Un don déjà acheté est signalé sans remboursement automatique.
  L’immunité du catalogue étant générique, le joueur confirme l’effet acheté pour une éventuelle réduction.

## Examen des personnages

Accueil ouvre la liste des fiches. La barre de navigation expose les pages autorisées
pour le compte connecté et permet de se déconnecter depuis chaque écran.

Sur un brouillon, l’onglet Académies enregistre les disciplines, les heures en cours et les arcanes déclarés.
Leurs effets sont provisoires. La simulation reste indépendante du brouillon.
Une fois la fiche soumise, l’organisateur ouvre **File Orga → À valider → Examiner la fiche**.
Il peut confirmer le parcours et valider la fiche en une seule opération ou la renvoyer avec
un motif. Le joueur conserve ses choix pour les corriger. Les inscriptions et les gains
définitifs sont créés uniquement à la validation. Les heures en cours sont alors reprises sur
la fiche active.

Pour une installation existante, exécuter `npm run db:migrate` avant la mise à jour de
l’API afin d’ajouter le champ de déclaration de la migration 015.

## Docs

- MVP out-of-scope check: `docs/mvp-scope-check.md`
- CRA → monorepo: `docs/migration-from-cra.md`
- Live archetype → skill/spell gating: `docs/sheet-live-availability.md`
- Specs & tasks: `specs/001-larp-character-sheets/`
