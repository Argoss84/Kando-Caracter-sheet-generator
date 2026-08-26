# Règles — sources catalogue

| Fichier | Usage |
|---------|--------|
| [kandorya_academies_pe_2026.md](./kandorya_academies_pe_2026.md) | Coûts PE de base (§2) + effets académiques |
| [kandorya_2026_prerequis_sorts_talents.md](./kandorya_2026_prerequis_sorts_talents.md) | Prérequis d'acquisition / utilisation sorts & talents ; overrides |
| `../../kandorya_specification_technique.md` | Modèle de données / architecture |

## Seeds

| Seed | Contenu |
|------|---------|
| `database/seeds/003_ruleset_mvp.sql` | Archétypes + compétences §2 PE |
| `database/seeds/005_spells_2026.sql` | Tous les sorts achetables §5 + Livre de Sorts |
| `database/seeds/006_talent_prerequisites_2026.sql` | Chaînes talents + accès multi-archétypes |
| `database/seeds/007_requirement_overrides_2026.sql` | Overrides raciaux/académiques (pas des SPELL achetables) |

**Ne pas seed** comme `SPELL` : Oubli, Sommeil, Pétrification, Terreur, Coma, Douleur (annonces / autres systèmes uniquement).
