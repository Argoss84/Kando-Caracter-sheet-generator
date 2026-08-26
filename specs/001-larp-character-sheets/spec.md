# Feature Specification: LARP Character Sheets (Kandorya MVP)

**Feature Branch**: `001-larp-character-sheets`

**Created**: 2026-08-20

**Status**: Draft

**Input**: User description: "help me create my application that can create, update and edit a caracter sheet for a LARP event using a lot of rules. every thing have to be on database, Rules can be added or modified. player can create a caracter and make it evolve throw all the events. tu peux utliser kandorya_specification_technique.md pour plus de détails"

## Clarifications

### Session 2026-08-24

- Q: Lorsqu’un joueur choisit des sorts sur sa fiche, que doit bloquer ou autoriser le système au moment de l’achat ? → A: Achat strict (prérequis d’acquisition) + conditions d’utilisation stockées et affichées, sans bloquer la sauvegarde de fiche (option B).
- Q: Pour le MVP, comment le système doit-il traiter les exceptions raciales et académiques qui donnent un effet de sort sans Magicien ? → A: Overrides en données ; pouvoirs distincts du sort achetable (option B).
- Q: Pour Identification niveau 2, le système doit-il exiger Identification niveau 1 comme prérequis d’achat ? → A: Non — pas de prérequis niv. 1 tant que non confirmé Orga (option A).
- Q: Le catalogue MVP doit-il proposer dès le seed tous les sorts achetables listés dans le référentiel 2026 (§5), ou seulement un sous-ensemble de démo ? → A: Seed complet — tous les sorts achetables §5 (+ chaînes / Livre de Sorts) (option A).
- Q: Au-delà des sorts, le MVP doit-il aussi appliquer dès le seed les prérequis d’achat des talents du même référentiel ? → A: Sorts + talents — seed et validation alignés sur tout le référentiel prérequis (option B).
- Q: Quand le joueur coche ou décoche un archétype, que doit se rafraîchir immédiatement dans la fiche ? → A: Compétences et sorts — disponibilité + icônes d’info mises à jour en direct (option B).
- Q: Si le joueur retire un archétype alors que des compétences ou sorts déjà cochés ne sont plus accessibles, que doit faire la fiche ? → A: Garder la sélection + marquer invalide (erreurs / cadenas) jusqu’à correction manuelle (option A).

### Session 2026-08-20

- Q: L’application doit-elle être conçue pour un déploiement multilingue avec ajout simple d’une nouvelle langue ? → A: Oui — conçue pour plusieurs langues ; l’ajout d’une nouvelle langue doit être aussi simple que possible (sans refonte applicative).
- Q: Quand on ajoute une nouvelle langue, quels textes doivent être traduits pour la considérer prête ? → A: Interface produit + libellés/descriptions du catalogue de règles (traductions en données) ; hors scope MVP pour motifs Orga/audit/e-mails (option C).
- Q: Comment un opérateur doit-il pouvoir ajouter et activer une nouvelle langue sans refonte ? → A: Admin applicatif — activer la locale et saisir/importer les traductions UI + catalogue sans release code dédiée.
- Q: Quelles langues doivent être activées et complètes dès le lancement du MVP ? → A: Français seul au lancement ; autres langues ajoutables ensuite via admin.
- Q: En cas de conflit hors ligne (même fiche modifiée localement et sur le serveur), que doit faire le système à la synchronisation ? → A: Conflit explicite — aucune perte silencieuse ; l’utilisateur choisit la version à garder.
- Q: Quand une nouvelle version du catalogue de règles est publiée, que deviennent les fiches encore en brouillon ? → A: Les brouillons passent à la nouvelle version active ; avertissement + correction si la fiche devient invalide.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Créer et éditer une fiche personnage (Priority: P1)

En tant que joueur authentifié, je veux créer une fiche de personnage (race, archétypes optionnels, compétences et autres options issues du catalogue de règles actif), voir immédiatement mon budget de points d’expérience (PE) restant et mes caractéristiques calculées, puis sauvegarder un brouillon que je peux modifier tant qu’il n’est pas validé.

**Why this priority**: Sans création/édition de fiche conforme aux règles, l’application n’a pas de valeur métier.

**Independent Test**: Avec un compte joueur, un catalogue de règles publié et un solde PE connu, créer une fiche valide, la modifier, et vérifier coûts, prérequis et stats sans intervention organisateur.

**Acceptance Scenarios**:

1. **Given** un joueur connecté avec un solde PE disponible, **When** il crée un nouveau personnage et choisit une race, **Then** la fiche affiche les valeurs de base et le coût éventuel selon le catalogue actif.
2. **Given** une fiche en brouillon, **When** le joueur ajoute ou retire des compétences/archétypes/sorts, **Then** le système recalcule coûts, prérequis d’acquisition (sorts et talents selon le référentiel 2026), incompatibilités et caractéristiques finales, et bloque l’enregistrement si le budget PE ou une règle d’acquisition est violée.
3. **Given** une fiche en brouillon valide, **When** le joueur sauvegarde, **Then** la fiche est persistée et rechargée à l’identique lors d’une session ultérieure.
4. **Given** un personnage Magicien avec Livre de Sorts, **When** le joueur parcourt les sorts achetables, **Then** seuls les sorts du catalogue achetable (pas les effets d’annonce seuls) sont proposés, avec coûts PE et prérequis d’acquisition ; les conditions d’utilisation (composant / action / incantation) sont visibles mais n’empêchent pas la sauvegarde.
5. **Given** un sort non sélectionnable faute de prérequis d’acquisition, **When** le joueur active l’icône d’information associée, **Then** le système affiche les prérequis manquants de façon compréhensible (pas de désactivation silencieuse).
6. **Given** une fiche en brouillon affichant compétences et sorts, **When** le joueur coche ou décoche un archétype, **Then** la disponibilité des compétences et des sorts (y compris états verrouillés et icônes d’information) se met à jour immédiatement sans rechargement manuel de la page.
7. **Given** des compétences ou sorts déjà cochés, **When** le joueur retire l’archétype qui les rendait accessibles, **Then** ces options restent cochées mais sont marquées invalides / verrouillées (avec explication) jusqu’à correction manuelle — aucune décochage silencieux.
---

### User Story 2 - Administrer le catalogue de règles en base (Priority: P1)

En tant qu’administrateur de règles (ou organisateur habilité), je veux ajouter, modifier et versionner les éléments de règles (races, archétypes, compétences, sorts, pouvoirs, plafonds, prérequis, exceptions, etc.) entièrement en base, puis publier une version active que les fiches utilisent, sans attendre une mise à jour du code applicatif.

**Why this priority**: Exigence explicite utilisateur et principe non négociable : tout est en base, les règles évoluent.

**Independent Test**: Publier une version de catalogue, créer une entrée (ex. compétence), l’attacher à des prérequis/coûts, puis vérifier qu’une fiche joueur voit et applique ces changements après activation de la version.

**Acceptance Scenarios**:

1. **Given** un rôle habilité catalogue, **When** il crée ou modifie une entrée de règles dans une version brouillon, **Then** les changements sont persistés et non visibles des joueurs tant que la version n’est pas publiée.
2. **Given** une version de catalogue publiée, **When** un joueur édite une fiche, **Then** seules les options et validations de cette version active s’appliquent.
3. **Given** une nouvelle version publiée, **When** un organisateur consulte l’historique des versions, **Then** il peut identifier quelle version était active à une date donnée.
4. **Given** des fiches en brouillon et une nouvelle version de catalogue publiée, **When** le joueur rouvre un brouillon, **Then** la fiche est évaluée contre la nouvelle version active, un avertissement s’affiche si elle est invalide, et la soumission reste bloquée jusqu’à correction.

---

### User Story 3 - Budget PE joueur et évolution multi-événements (Priority: P1)

En tant que joueur, je veux que mes PE appartiennent à mon compte (pas à un seul personnage), que chaque dépense soit tracée, et que mon personnage évolue d’événement en événement (ajouts de compétences, progression académique, etc.) dans la limite des règles et de mon solde.

**Why this priority**: L’évolution longue durée est le cœur de la demande « evolve through all the events ».

**Independent Test**: Attribuer des PE à un joueur, dépenser sur une fiche, participer à un second « événement » logique (gain PE / nouvelle dépense), et vérifier soldes et historique.

**Acceptance Scenarios**:

1. **Given** un joueur avec un journal PE, **When** il dépense des PE sur une fiche, **Then** le solde disponible diminue du coût effectivement retenu et une entrée d’historique est créée.
2. **Given** un personnage déjà validé ou activé, **When** le joueur propose une évolution autorisée, **Then** le système applique coûts/prérequis de la version de règles applicable et met à jour la fiche après le workflow prévu.
3. **Given** un plafond de PE selon les règles actives, **When** une attribution dépasserait le plafond, **Then** le système refuse ou plafonne selon la règle publiée et informe l’utilisateur.

---

### User Story 4 - Soumission et validation organisateur (Priority: P2)

En tant qu’organisateur, je veux examiner les fiches soumises, les valider ou les rejeter avec un motif, puis activer, retirer ou déclarer mort un personnage selon le cycle de vie métier.

**Why this priority**: Nécessaire pour la confiance Orga/joueur et l’équité en événement, après que création et règles existent.

**Independent Test**: Soumettre une fiche, la valider puis la rejeter sur un second cas, et vérifier les états visibles joueur/orga et l’audit.

**Acceptance Scenarios**:

1. **Given** une fiche brouillon valide, **When** le joueur la soumet, **Then** son état passe à « soumis » et elle devient non modifiable librement par le joueur.
2. **Given** une fiche soumise, **When** l’organisateur valide, **Then** la fiche passe à l’état validé/activé prévu et un instantané des règles utilisées est conservé pour audit.
3. **Given** une fiche soumise, **When** l’organisateur refuse avec un motif, **Then** le joueur voit le motif et peut corriger selon les règles du workflow.

---

### User Story 5 - Académies et progression (Priority: P2)

En tant que joueur (et enseignant/orga selon rôle), je veux gérer disciplines, Arcanes, heures de cours et gains académiques liés à mon personnage, dans les limites (ex. plafonds d’Arcanes/disciplines, progression Novice → Disciple → Maître → Grand Maître).

**Why this priority**: Partie structurante du MVP Kandorya, mais secondary à la fiche de base + catalogue + PE.

**Independent Test**: Inscrire un personnage à une discipline, enregistrer des Arcanes/heures valides, appliquer un gain, puis vérifier retrait automatique si les conditions ne tiennent plus.

**Acceptance Scenarios**:

1. **Given** un personnage actif, **When** il s’inscrit dans des disciplines dans les limites publiées, **Then** le système accepte ou refuse selon les plafonds du catalogue.
2. **Given** des heures/examens validés par un rôle habilité, **When** un gain académique est dû, **Then** il est attribué au personnage et apparaît sur la fiche.
3. **Given** la mort déclarée d’un personnage, **When** l’état est confirmé, **Then** les Arcanes sont perdus selon les règles publiées et l’historique le reflète.
4. **Given** un personnage avec un override racial ou académique documenté (ex. effet type Nausée / Projectile sans Magicien), **When** la fiche est validée, **Then** le gain apparaît comme pouvoir/grant distinct, sans créer un achat SPELL catalogue ni altérer les prérequis d’achat du sort de base.

---

### User Story 6 - Consultation hors ligne pendant un événement (Priority: P2)

En tant que joueur ou organisateur sur le terrain, je veux consulter et effectuer les actions critiques prévues (fiche, validations académiques du MVP) sans réseau, puis synchroniser sans perte silencieuse de données.

**Why this priority**: Contrainte opérationnelle GN ; valeur dès que les fiches existent.

**Independent Test**: Précharger les données, couper le réseau, éditer/consulter selon droits, rétablir le réseau et vérifier la réconciliation.

**Acceptance Scenarios**:

1. **Given** des données préchargées, **When** le réseau est indisponible, **Then** l’utilisateur peut ouvrir ses fiches autorisées et voir les informations essentielles.
2. **Given** des modifications locales hors ligne, **When** la connexion revient, **Then** les changements sont synchronisés ou un conflit est présenté explicitement à l’utilisateur.
3. **Given** un conflit (fiche modifiée à la fois en local et sur le serveur), **When** la sync détecte l’écart, **Then** aucune version n’est écrasée silencieusement et l’utilisateur doit choisir laquelle conserver.

---

### User Story 7 - Choisir sa langue d’affichage (Priority: P2)

En tant qu’utilisateur, je veux choisir une langue parmi les locales activées pour voir l’interface et les libellés du catalogue dans cette langue, avec repli sur la locale par défaut si une traduction manque.

**Why this priority**: Exigence produit clarifiée ; secondaire à la fiche/règles/PE mais nécessaire pour valider le déploiement multilingue.

**Independent Test**: Activer une seconde locale avec traductions UI + catalogue, basculer la préférence utilisateur, vérifier libellés et repli.

**Acceptance Scenarios**:

1. **Given** au moins deux locales activées avec traductions, **When** l’utilisateur change sa langue préférée, **Then** l’UI et les libellés catalogue s’affichent dans la nouvelle locale (ou repli configuré).
2. **Given** une clé catalogue non traduite dans la locale choisie, **When** l’utilisateur ouvre la fiche, **Then** le libellé de repli s’affiche — pas une clé technique brute.

---

### Edge Cases

- Personnage sans archétype, ou avec plusieurs archétypes simultanés.
- Tentative d’achat de compétence hors catégorie sans archétype ouvrant l’accès (sauf génériques).
- Tentative d’achat d’un sort sans Magicien et/ou sans Livre de Sorts ; chaîne Projectile Magique 2/3 sans niveau inférieur.
- Conditions d’utilisation de sort incomplètes ou non représentées en jeu : informatives uniquement — ne bloquent pas l’enregistrement de la fiche.
- Override racial/académique : n’ouvre pas l’achat libre de tous les sorts ; ne remplace que ce que l’override contourne explicitement.
- Identification niveau 2 sans Identification niveau 1 : achat autorisé (pas de chaîne inventée).
- Changement d’archétype : disponibilité compétences/sorts et icônes d’info rafraîchies immédiatement (pas de rechargement page).
- Retrait d’archétype laissant des options cochées inaccessibles : conserver la sélection, marquer invalide, pas de décochage silencieux.
- Dépassement des plafonds normaux (PV, PA, PA magique) sans exception catalogue.
- Solde PE insuffisant au moment de la soumission alors que le brouillon était valide plus tôt.
- Publication d’une nouvelle version de règles alors que des fiches sont en brouillon : les brouillons sont réévalués contre la nouvelle version active ; le joueur est averti et doit corriger si invalide.
- Publication d’une nouvelle version alors que des fiches sont déjà soumises : les fiches soumises conservent le snapshot / version utilisée pour la revue Orga en cours (pas de bascule silencieuse du contenu soumis).
- Mort du personnage et perte des Arcanes ; réutilisation du compte joueur pour un nouveau personnage.
- Deux appareils du même joueur modifiant la même fiche hors ligne (résolution par choix utilisateur, pas last-write-wins).
- Rôle insuffisant tentant d’éditer le catalogue ou de valider une fiche.
- Locale demandée sans traduction complète : affichage d’une langue de repli visible, sans mélange silencieux incompréhensible des clés techniques.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow authenticated players to create, update, and save character sheets as drafts.
- **FR-002**: System MUST persist all game-rule definitions (races, archetypes, skills, spells, prayers, ceremonies, languages, titles, powers, costs, prerequisites, incompatibilities, caps, and exceptions) in the database as a versioned catalog.
- **FR-003**: System MUST allow authorized roles to add and modify catalog entries and to publish an active rules version without requiring an application code change for content updates.
- **FR-003a**: When a new catalog version becomes active, existing draft sheets MUST be re-evaluated against that version; the player MUST be warned and MUST correct the draft before submission if it becomes invalid. Already-submitted sheets MUST keep the rules snapshot used for the ongoing organizer review (no silent rewrite of submitted content).
- **FR-004**: System MUST interpret the active catalog when validating character choices (costs, prerequisites, incompatibilities, caps, exceptions) rather than hard-coding rule content in screens.
- **FR-004a**: For purchasable spells, the system MUST enforce acquisition prerequisites from the active catalog (at minimum Magicien + Livre de Sorts, plus any explicit lower-rank chain such as Projectile Magique) and MUST block purchase when those fail; use requirements (components, action, incantation, special conditions) MUST be stored as catalog data and shown to the player but MUST NOT block sheet save/submit by themselves.
- **FR-004b**: Announcement-only effects that are not purchasable spells in the published rules list (e.g. Oubli, Sommeil, Pétrification, Terreur, Coma, Douleur) MUST NOT appear as purchasable SPELL catalog entries solely because their names exist as in-play announcements.
- **FR-004c**: Racial and academic alternatives that grant a spell-like effect without Magicien (or that bypass/replace some requirements) MUST be modeled as catalog overrides / distinct grants attached to race or academy features—not as free purchasable SPELL rows and not by silently rewriting the base spell’s purchase requirements. The base SPELL acquisition path remains Magicien + Livre de Sorts (+ explicit chains).
- **FR-004d**: Unless an acquisition chain is explicit in the published rules (or later confirmed by organizers), the system MUST NOT invent lower-rank prerequisites. In particular, Identification niveau 2 MUST NOT require Identification niveau 1 by default.
- **FR-004e**: MVP catalog seed MUST include every purchasable spell from `docs/rules/kandorya_2026_prerequis_sorts_talents.md` §5 (including PE costs, Magicien + Livre de Sorts acquisition, and explicit chains such as Projectile Magique 1→2→3), not a demo subset only.
- **FR-004f**: MVP catalog seed and sheet validation MUST also apply acquisition prerequisites for talents from the same reference (category/archetype access including multi-archetype OR access, explicit feature chains such as Constitution / Cambriolage / Ritualiste 2 / Porte-Étendard, and free grants such as Livre de Sorts / Vol / Prières where published).
- **FR-004g**: When a spell is not selectable because acquisition prerequisites are unmet, the sheet UI MUST show an information icon (or equivalent affordance) that explains the unmet prerequisites; locked options MUST remain visible and MUST NOT be silently disabled without explanation. The same affordance SHOULD apply to gated talents using the same picker pattern.
- **FR-004h**: When the player selects or deselects an archetype on the sheet editor, the UI MUST immediately refresh acquisition availability for both skills and spells (selectable state, blockers, and info-icon content) to match the new archetype set—without requiring a full page reload.
- **FR-004i**: When an archetype change makes previously selected skills or spells no longer acquirable, the system MUST NOT silently uncheck those selections; they MUST remain selected and be shown as invalid/locked (with validation errors and/or info blockers) until the player corrects them manually.
- **FR-005**: System MUST calculate and display final character statistics from sheet choices and applicable catalog effects.
- **FR-006**: System MUST treat experience points (PE) as belonging to the player account, enforce published caps, and record a durable PE journal for gains and spends.
- **FR-007**: System MUST retain the effective cost paid at purchase time and a snapshot of the rules version used at validation time.
- **FR-008**: System MUST support character lifecycle states including at least draft, submitted, validated/active, withdrawn, and dead, with role-restricted transitions.
- **FR-009**: Players MUST be able to evolve a character across successive events within rules and available PE (additional purchases, academic progression, and other MVP-allowed changes).
- **FR-010**: Organizers MUST be able to approve or reject submitted sheets with a visible reason on rejection.
- **FR-011**: System MUST support Academies flows in MVP scope: disciplines, Arcanes, course hours, and grant/revoke of academic benefits under published limits.
- **FR-012**: System MUST keep a complete auditable history of significant changes to characters, PE, and catalog publications (who, what, when, before/after).
- **FR-013**: System MUST support offline use for MVP-critical sheet consultation/editing and academic validations; on sync, conflicting local vs server edits MUST surface as an explicit user choice with no silent overwrite of either side.
- **FR-014**: System MUST prevent players from accessing catalog administration tools reserved for authorized roles.
- **FR-015**: System MUST NOT include out-of-scope evolutions in this feature: body-zone equipment detail, in-play usage counters UI, QR codes, Scriptorium/research modules, PDF export, or academy statistics dashboards.
- **FR-016**: System MUST be designed for multi-language deployment from day one: product UI chrome and catalog entry labels/descriptions are externalized from code so a new language can be added without application redesign or code changes for wording.
- **FR-017**: Users MUST be able to choose (and persist) their preferred display language among enabled locales.
- **FR-018**: When a translation is missing for the selected locale, the system MUST fall back to a configured default locale in a predictable way (never show raw internal keys to end users when a fallback exists).
- **FR-019**: Catalog rule entries MUST store stable language-independent codes; localized labels and descriptions MUST be maintainable as data per enabled locale (same operational path as other catalog content).
- **FR-020**: Rejection reasons, audit narratives, and notification/email bodies are NOT required to be fully localized in this MVP (fallback language acceptable for those surfaces).
- **FR-021**: Authorized operators MUST be able to enable a new locale and create/update/import translations for product UI chrome and catalog labels/descriptions through administration features, without a dedicated application code release for that language.
- **FR-022**: MVP launch MUST ship with French as the only required complete enabled locale; the product MUST still allow enabling additional locales later without redesign.

### Key Entities

- **Player account**: Identity, roles, PE balance and PE journal; preferred display locale.
- **Character sheet**: One character belonging to a player; lifecycle state; race; archetypes; selected options; computed stats; link to rules snapshot when validated.
- **Rules catalog version**: Publishable set of rule definitions that sheets evaluate against.
- **Rule entry**: Typed catalog item (race, skill, spell, etc.) with costs, prerequisites, effects, and exceptions; stable language-independent codes with localized labels/descriptions.
- **Spell / talent entry**: Catalog feature with PE cost, acquisition requirements (archetype/feature chains), and optional use requirements (component / action / incantation) for display; acquisition and use requirements remain separate concerns.
- **Requirement override**: Race- or academy-sourced alternative that may bypass or replace specific acquisition/use fields for a target effect while leaving the base purchasable SPELL definition unchanged.
- **Rules source (spells & talents)**: `docs/rules/kandorya_2026_prerequis_sorts_talents.md` is the reference for purchasable spells, talent prerequisites, and what must not be seeded as SPELL.
- **Locale / translation set**: Enabled language managed by authorized operators; translated UI strings and catalog labels/descriptions; import/update without code release.
- **Academic record**: Disciplines, Arcanes, hours, ranks, and grants attached to a character.
- **Audit event**: Immutable record of a significant change for organizers and compliance.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new player can create a valid draft character sheet compliant with the active catalog in under 15 minutes without organizer help.
- **SC-002**: 100% of rule content changes required for a seasonal update can be performed by an authorized admin through catalog administration (no code deploy for content-only changes).
- **SC-003**: In a scripted sample of at least 20 representative builds (including multi-archetype and academy paths), calculated costs and final stats match the expected results from the published rules with zero silent mismatches.
- **SC-003a**: With Magicien + Livre de Sorts, a player can browse and purchase any spell from the full §5 purchasable list when PE and acquisition rules allow; Projectile Magique 2/3 remain blocked without the lower rank.
- **SC-003b**: Scripted talent builds that violate an explicit prerequisite chain from the same reference (e.g. Cambriolage without Crochetage, Ritualiste 2 without Ritualiste 1) are rejected; valid multi-archetype OR-access talents (e.g. Ambidextre via Roublard or Combattant) are accepted.
- **SC-003c**: In usability checks, 100% of locked spells in the picker expose an information control that lists at least one human-readable unmet prerequisite.
- **SC-003d**: After toggling an archetype on the draft sheet, skill and spell availability states update in the same interaction (no manual page reload) so newly opened options become selectable and newly closed options show as locked with info.
- **SC-003e**: After removing an archetype that gated already-selected skills/spells, those selections remain checked and appear invalid until the player manually clears or fixes them (zero silent unchecks in scripted checks).
- **SC-004**: After a rejected submission, 90% of players in usability testing understand the rejection reason and can attempt a correction without organizer clarification.
- **SC-005**: During a simulated offline event window of at least 4 hours, users can open preloaded sheets and complete MVP offline actions; on reconnect, 100% of local changes are either synced cleanly or presented as an explicit user choice between local and server versions (no silent data loss).
- **SC-006**: Organizers can retrieve who changed a given character or PE balance and what changed, for any significant edit, within 1 minute from the audit history.
- **SC-007**: A player can reuse remaining PE across successive event cycles on the same or a new character according to published rules, with journal entries reconciling to the displayed balance.
- **SC-008**: An authorized operator can enable a new display language and supply UI + catalog label/description translations such that players can switch to it and complete sheet browse/edit flows without a code release dedicated to that language.
- **SC-009**: In a checklist of critical user-facing screens (auth, sheet edit, catalog browse, submission), 100% of visible UI and catalog labels render in the selected enabled locale or its configured fallback—no raw message keys shown to end users.
- **SC-010**: At MVP go-live, French is the only locale that must be complete; enabling a second locale afterward is demonstrable via admin without a language-specific code release.

## Assumptions

- Scope for this specification is the **MVP** described in `kandorya_specification_technique.md` §3.1, enriched by the user request (create/update/edit sheets, DB-backed editable rules, multi-event evolution, multi-language readiness). Items in §3.2 are explicitly out of scope (FR-015).
- Domain is the Kandorya LARP ruleset (sources: Règles de Jeu / Académies saison 2026, plus `docs/rules/kandorya_2026_prerequis_sorts_talents.md` for spell/talent prerequisites); structural principles listed in the technical doc §2 apply as business constraints.
- Sheet validation for spells enforces acquisition prerequisites only; use requirements are catalog metadata shown to players (not save blockers).
- Identification niveau 2 has no default dependency on niveau 1 (explicit-in-rules only for chains).
- MVP ships the full purchasable spell list from the 2026 prerequisites reference (§5), not a reduced demo set.
- Talent acquisition rules from the same reference (access + explicit chains + multi-archetype OR) are in MVP seed/validation scope alongside spells.
- Open rules ambiguities deferred to organizer confirmation (not invented by the app): material requirements for academic « Duplication de souvenirs »; any future change to Identification niv. 2 chain.
- Authentication and role model follow the documented roles (player, organizer, rule admin, academy-related roles, etc.); exact identity provider is a later planning choice.
- “Everything in database” means rule content (including localized catalog labels/descriptions), characters, PE, academic data, audit, and locale/translation sets operable from admin.
- Soft-delete / no physical erase of historical business data is required for audit integrity.
- One player may own multiple characters over time; PE remains on the player account.
- **Default and day-one complete locale is French only**; additional locales are first-class and addable later via admin without redesign or code release.
- Offline sync conflicts are resolved by explicit end-user choice between local and server versions (never silent overwrite).
- Draft sheets follow the newly published active catalog version (warn + require fix if invalid); submitted sheets keep their review snapshot.
- Rule entry **codes** stay language-independent; labels/descriptions are localized per enabled locale (UI + catalog).
- Rejection/audit/notification copy may remain in the default locale for MVP.
- Product UI chrome translations are administered alongside catalog translations (not via per-language engineering releases).
- The existing early Ionic scaffold in the repository is a starting point; this spec does not prescribe implementation stack (see plan phase).
