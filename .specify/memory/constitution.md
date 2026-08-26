<!--
Sync Impact Report
- Version change: (none) → 1.0.0
- Modified principles: N/A (initial adoption from template placeholders)
- Added sections: Core Principles (I–V), Contraintes produit & techniques,
  Workflow & qualité, Governance
- Removed sections: none
- Follow-up TODOs: none
-->

# Kando Character Sheet Generator Constitution

## Core Principles

### I. Règles pilotées par les données (NON-NÉGOCIABLE)

Les règles de jeu (coûts PE, prérequis, incompatibilités, plafonds, exceptions,
gains académiques, effets) MUST vivre dans un catalogue versionné en données,
pas dans des formulaires ou branches UI codées en dur. L’application MUST
interpréter ces données via un moteur de règles / calculateurs purs et
testables. Une nouvelle version des règles MUST pouvoir être administrée par
les organisateurs sans modifier le code applicatif, sauf évolution du moteur
lui-même.

**Rationale**: Kandorya évolue par errata et versions saisonnières ; coder
chaque règle dans l’UI rend les mises à jour et l’audit impossibles.

### II. Exactitude métier et auditabilité

Tout calcul de PE, caractéristiques finales, validations de prérequis, et
attribution/retrait de gains MUST être déterministe, reproductible et
traçable. Chaque modification significative de personnage, de budget PE ou
de catalogue MUST laisser un historique auditable (qui, quoi, quand, avant/
après). Les PE appartiennent au joueur, pas au personnage ; les plafonds et
exceptions MUST respecter les sources officielles actives.

**Rationale**: En GN, une erreur de points ou une validation opaque crée
conflits organisateurs/joueurs ; l’audit est une exigence opérationnelle.

### III. Hors ligne d’abord pendant les événements

Les parcours critiques d’événement (consultation/édition de fiche, validations
académiques prévues au MVP) MUST fonctionner sans réseau via stockage local
(IndexedDB ou équivalent) et une file de synchronisation. La sync MUST être
idempotente, gérer les conflits de façon explicite, et ne jamais perdre
silencieusement des changements locaux. Le mode online MUST rester la source
de vérité après réconciliation.

**Rationale**: Les événements GN ont une connectivité faible ou nulle ; une
fiche inutilisable hors ligne est un échec produit.

### IV. Rôles, confiance et cycle de vie du personnage

L’auth et les rôles (joueur, organisateur, et extensions futures) MUST
contrôler qui peut créer, soumettre, valider, activer, retirer ou déclarer
mort un personnage. Les transitions d’état MUST être explicites et
interdites hors du workflow autorisé. Les organisateurs MUST pouvoir valider
ou rejeter avec un motif ; les joueurs MUST voir l’état courant de leur
fiche sans accès aux outils d’administration du catalogue.

**Rationale**: La gouvernance Orga/joueur est au cœur du processus GN ;
contourner le workflow casse la confiance et l’équité.

### V. Simplicité terrain et UX cohérente

Chaque écran MUST servir une intention claire (créer, éditer, valider,
consulter, administrer). L’UI MUST rester utilisable sur mobile (Ionic /
Capacitor), avec feedback immédiat sur erreurs de prérequis, budget PE et
incompatibilités. Preferer des composants et flux réutilisables plutôt que
des écrans one-off. YAGNI : ne pas livrer d’évolutions (QR, équipements
zonés, exports PDF, etc.) tant que le MVP règles + fiche + académies +
offline n’est pas solide.

**Rationale**: Les utilisateurs sont sous pression temps réel pendant un
événement ; complexité UI = erreurs et abandon.

## Contraintes produit & techniques

- **Stack cible documentée** : React + TypeScript + Ionic + Capacitor côté
  client ; API REST typée (OpenAPI) et PostgreSQL côté serveur lorsque le
  backend est introduit ; calculateurs métier purs et partageables.
- **Cohérence avec** `kandorya_specification_technique.md` : toute déviation
  d’architecture ou de modèle MUST être justifiée dans la spec/plan de la
  feature concernée.
- **Sources de vérité règles** : documents officiels de saison (ex. Règles de
  Jeu, Académies) versionnés ; le catalogue en base MUST porter un identifiant
  de version exploitable.
- **Sécurité** : secrets hors repo ; tokens courts + refresh rotatif (ou
  OIDC) ; pas de fuite de données Orga vers des rôles joueur.
- **Observabilité** : erreurs utilisateur compréhensibles ; logs structurés
  côté serveur quand l’API existe ; pas de `console`-only comme seule trace
  en production.

## Workflow & qualité

- Spec-Driven Development : constitution → specify → (clarify) → plan →
  tasks → (analyze/checklist) → implement.
- Les calculateurs et le moteur de règles MUST avoir des tests unitaires sur
  les cas nominaux et les exceptions documentées (plafonds, multi-archétypes,
  gains académiques, mort/perte d’Arcanes).
- Les contrats API / schémas de sync MUST être testés dès qu’ils existent
  (contrat, migration, conflit offline).
- Revue : vérifier conformité à cette constitution avant merge ; toute
  complexité supplémentaire MUST avoir une justification écrite dans le plan
  ou la PR.
- Ne pas régresser le mode hors ligne des parcours MVP déjà couverts.

## Governance

Cette constitution prime sur les habitudes ad hoc et les raccourcis locaux.
Tout amendement MUST :

1. mettre à jour `.specify/memory/constitution.md` ;
2. incrémenter la version (MAJOR : retrait/redéfinition incompatible ;
   MINOR : nouveau principe ou guidance matérielle ; PATCH : clarification) ;
3. renseigner `Last Amended` (ISO YYYY-MM-DD) ;
4. documenter l’impact dans le Sync Impact Report (commentaire HTML en tête).

Les specs, plans et tâches générés via Spec Kit MUST être relus pour
conformité aux principes I–V. En cas de conflit entre une issue ponctuelle et
cette constitution, la constitution l’emporte jusqu’à amendement explicite.

**Version**: 1.0.0 | **Ratified**: 2026-08-20 | **Last Amended**: 2026-08-20
