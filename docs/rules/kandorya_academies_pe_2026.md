# Kandorya 2026 — Coûts, réductions et remboursements de PE des Académies

> **Périmètre :** *Règles de Jeu Kandorya 2026* et *Règles du jeu académique 2026*.  
> **But :** référentiel exhaustif des effets académiques ayant un impact direct ou indirect sur les PE d'un personnage.

## 1. Principes de calcul

### 1.1 Coût des Arcanes

Les Arcanes ne sont pas achetés avec des PE : ils sont acquis en jeu par apprentissage. Aucun coût en PE n'est indiqué pour rejoindre une Académie, suivre une Discipline ou obtenir un Arcane.

Une Discipline peut demander une rétribution ou compensation **en jeu** pour l'accès aux cours, mais aucun tarif en PE n'est défini.

```text
coût_pe_arcane = 0
```

### 1.2 Trois types d'effets à distinguer

- `REFUND` : remboursement sur un élément que le personnage doit déjà posséder. Le livret académique marque généralement ces cas par `* vous devez déjà posséder la compétence`.
- `DISCOUNT` : réduction attachée à un achat ou à une cible choisie. Cas notable : Magie et Sorcellerie, Disciple, -2 PE sur un sort choisi définitivement.
- `FREE_GRANT` : compétence, sort ou niveau accordé gratuitement. Un gain gratuit n'est pas automatiquement un remboursement si le personnage possédait déjà l'élément.

### 1.3 Convention comptable

```text
Achat d'un élément       = PE négatifs
Remboursement académique = PE positifs
Gain gratuit             = coût facturé 0 PE
```

Exemple :

```text
Combattant acheté : -4 PE
Arcane :            +2 PE
Coût net :           2 PE
```

---

## 2. Coûts de base utiles

### 2.1 Archétypes

| Élément | Coût |
|---|---:|
| Artisan | 2 PE |
| Combattant | 4 PE |
| Croyant | 4 PE |
| Érudit | 2 PE |
| Magicien | 4 PE |
| Médecin | 4 PE |
| Roublard | 4 PE |

> **Explorateur** est une compétence générique à 3 PE dans le livret général, et non un archétype.

### 2.2 Compétences génériques

| Élément | Coût |
|---|---:|
| Constitution 1 | 3 PE |
| Crâne épais | 6 PE |
| Explorateur | 3 PE |
| Immunité | 5 PE par effet |
| Lire / Écrire / Parler | 1 PE par langue |
| Mythes et Légendes | 4 PE |
| Mythes et Légendes pour un Érudit | 2 PE |
| Noble | 3 PE |
| Pugilat | 2 PE / niveau |
| Premiers secours | 2 PE |

### 2.3 Artisanat / médical / martial / illégal / magie

| Élément | Coût |
|---|---:|
| Ambidextre | 2 PE |
| Analyse de la présence d'Esprit | 2 PE |
| Apothicaire | 4 PE |
| Armurier | 3 PE |
| Barbier-Boucher | 5 PE |
| Catalyste | 3 PE |
| Chasseur | 3 PE |
| Crochetage | 4 PE |
| Cueilleur | 3 PE |
| Déguisement | 3 PE |
| Diagnosticien | 3 PE |
| Esquive | 5 PE |
| Expert aux couteaux | 2 PE |
| Homéopathe | 3 PE |
| Instinct de survie | 3 PE |
| Intimidation | 5 PE |
| Méditation | 2 PE |
| Mineur | 3 PE |
| Porte-bannière | 3 PE |
| Porte-étendard | 5 PE |
| Praticien | 4 PE |
| Ritualiste 1 | 1 PE |
| Ritualiste 2 | 3 PE |
| Soin Nécromantique | 3 PE |
| Tatouages magiques | 3 PE |

> Le coût de base de **Faire parler les morts** n'est pas suffisamment explicite dans les extraits du livret général disponibles. Le remboursement académique, lui, est explicitement de 2 PE : conserver le coût de base comme donnée `à confirmer`.

---

# 3. Académie du Combat

## 3.1 Combat au corps à corps

| Rang | Cible | Coût normal | Effet académique | Coût net | Type |
|---|---|---:|---:|---:|---|
| Novice 1 | Combattant | 4 PE | +2 PE | 2 PE | `REFUND` |
| Novice 2 | Constitution 1 | 3 PE | Gratuit | 0 PE | `FREE_GRANT` |
| Disciple | Esquive | 5 PE | +2 PE | 3 PE | `REFUND` |

**Remboursement maximal direct : 4 PE.**

## 3.2 Combat à distance

Novice 1 : **choix non cumulable**.

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice 1 — A | Combattant | 4 PE | +2 PE | 2 PE |
| Novice 1 — B | Artisan | 2 PE | +2 PE | 0 PE |
| Novice 2 | Chasseur | 3 PE | Gratuit | 0 PE |
| Disciple | Instinct de survie | 3 PE | +2 PE | 1 PE |

**Remboursement maximal direct : 4 PE.**

## 3.3 Combat et Commandement

### Parcours standard

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice | Combattant | 4 PE | +2 PE | 2 PE |
| Novice suivant | Noble | 3 PE | Gratuit | 0 PE |
| Disciple | Porte-bannière | 3 PE | +2 PE | 1 PE |

### Parcours Écuyer

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice Écuyer | Artisan | 2 PE | +2 PE | 0 PE |
| Novice suivant | Premiers secours | 2 PE | Gratuit | 0 PE |
| Disciple Écuyer | Armurier | 3 PE | +2 PE | 1 PE |

**Remboursement maximal direct : 4 PE par parcours.**

## 3.4 Combat et Dissuasion

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice 1 | Combattant | 4 PE | +2 PE | 2 PE |
| Novice 2 | Pugilat +1 | 2 PE | Gratuit | 0 PE |
| Disciple | Intimidation | 5 PE | +2 PE | 3 PE |
| Maître | Crâne épais | 6 PE | Gratuit | 0 PE |

**Remboursement maximal direct : 4 PE.**

## 3.5 Combat et Poudre

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice 1 | Combattant | 4 PE | +2 PE | 2 PE |
| Novice 2 | Ambidextre | 2 PE | Gratuit | 0 PE |
| Disciple | Intimidation | 5 PE | +2 PE | 3 PE |

**Remboursement maximal direct : 4 PE.**

---

# 4. Académie des Sciences

## 4.1 Sciences du Vivant

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice 1 | Médecin | 4 PE | +2 PE | 2 PE |
| Novice 2 | Diagnosticien | 3 PE | Gratuit | 0 PE |
| Disciple | Homéopathe | 3 PE | +1 PE | 2 PE |
| Disciple | Praticien | 4 PE | +1 PE | 3 PE |
| Maître | Barbier-Boucher | 5 PE | Gratuit | 0 PE |
| Grand Maître | Régénération | pas de coût standard exploitable | Gratuit | 0 PE |

**Remboursement maximal direct : 4 PE.**

## 4.2 Sciences du Droit

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice 1 | Érudit | 2 PE | +2 PE | 0 PE |
| Novice 2 | Lire / Écrire / Parler ×2 | 2 PE | Gratuit | 0 PE |

**Remboursement maximal direct : 2 PE.**

## 4.3 Sciences de l'Investigation

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice 1 | Roublard | 4 PE | +2 PE | 2 PE |
| Novice 2 | Déguisement | 3 PE | Gratuit | 0 PE |
| Disciple | Expert aux couteaux | 2 PE | +2 PE | 0 PE |

**Remboursement maximal direct : 4 PE.**

## 4.4 Sciences des Arts

Novice 1 : **choix non cumulable**.

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice 1 — A | Érudit | 2 PE | +2 PE | 0 PE |
| Novice 1 — B | Artisan | 2 PE | +2 PE | 0 PE |
| Novice 2 | Compétence de collecte au choix | généralement 3 PE | Gratuit | 0 PE |

**Remboursement maximal direct : 2 PE.**

## 4.5 Sciences de l'Astronomie

Novice 1 : **choix non cumulable**.

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice 1 — A | Érudit | 2 PE | +2 PE | 0 PE |
| Novice 1 — B | Explorateur | 3 PE | +2 PE | 1 PE |
| Novice 2 | Identification Érudit niv. 1 | 3 PE de référence | Gratuit | 0 PE |
| Disciple | Immunité Sommeil | 5 PE | +2 PE | 3 PE |
| Maître | Mythes et Légendes niv. 1 | variante académique | Gratuit | 0 PE |
| Maître | Premiers secours | 2 PE | Gratuit | 0 PE |

**Remboursement maximal direct : 4 PE.**

---

# 5. Académie de l'Aventure

## 5.1 Aventuriers Arpenteurs

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice 1 | Artisan | 2 PE | +2 PE | 0 PE |
| Novice 2 | Cueilleur | 3 PE | Gratuit | 0 PE |
| Disciple | Crochetage | 4 PE | +2 PE | 2 PE |
| Maître | Apothicaire | 4 PE | Gratuit | 0 PE |

**Remboursement maximal direct : 4 PE.**

## 5.2 Aventuriers Itinérants

Novice 1 : **choix non cumulable**.

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice 1 — A | Artisan | 2 PE | +2 PE | 0 PE |
| Novice 1 — B | Explorateur | 3 PE | +2 PE | 1 PE |
| Novice 2 | Mineur | 3 PE | Gratuit | 0 PE |
| Disciple | Mythes et Légendes | 4 PE / 2 PE Érudit | +2 PE | 2 PE / 0 PE |

**Remboursement maximal direct : 4 PE.**

## 5.3 Aventuriers du Savoir

Novice 1 : **choix non cumulable**.

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice 1 — A | Érudit | 2 PE | +2 PE | 0 PE |
| Novice 1 — B | Artisan | 2 PE | +2 PE | 0 PE |
| Novice 2 | Catalyste | 3 PE | Gratuit | 0 PE |
| Disciple | Lire / Écrire / Parler ×2 | 2 PE | Gratuit | 0 PE |
| Disciple | Mythes et Légendes | 4 PE / 2 PE Érudit | +2 PE | 2 PE / 0 PE |

**Remboursement maximal direct : 4 PE.**

## 5.4 Aventuriers des Arènes

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice 1 | Combattant | 4 PE | +2 PE | 2 PE |
| Novice 2 | Tatouages magiques | 3 PE | Gratuit | 0 PE |
| Disciple | Pugilat +2 niveaux | 4 PE | Gratuit | 0 PE |
| Grand Maître | Lire et Écrire | capacité académique spécifique | Gratuit | 0 PE |

**Remboursement maximal direct : 2 PE.**

## 5.5 Aventuriers de la Divination

Novice 1 : **choix non cumulable**.

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice 1 — A | Érudit | 2 PE | +2 PE | 0 PE |
| Novice 1 — B | Explorateur | 3 PE | +2 PE | 1 PE |
| Novice 2 | Mythes et Légendes | 4 PE / 2 PE Érudit | Gratuit | 0 PE |

**Remboursement maximal direct : 2 PE.**

---

# 6. Académie de la Magie

## 6.1 Magie Fondamentale

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice 1 | Magicien | 4 PE | +2 PE | 2 PE |
| Novice 2 | Détection magique | à référencer | Gratuit | 0 PE |
| Disciple | Immunité Silence Mana | 5 PE | +2 PE | 3 PE |

**Remboursement maximal direct : 4 PE.**

## 6.2 Magie et Sorcellerie

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice 1 | Magicien | 4 PE | +2 PE | 2 PE |
| Novice 2 | Méditation | 2 PE | Gratuit | 0 PE |
| Disciple | Un sort choisi définitivement | variable | -2 PE | coût du sort - 2 PE |

**Remboursement/réduction maximal direct : 4 PE.**

La réduction du Disciple doit mémoriser le sort choisi :

```text
selected_spell_id = UUID
discount_pe = 2
choice_locked = true
```

## 6.3 Magie et Nécromancie

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice 1 | Magicien | 4 PE | +2 PE | 2 PE |
| Novice 2 | Soin Nécromantique | 3 PE | Gratuit | 0 PE |
| Disciple | Faire parler les morts | à confirmer | +2 PE | coût de base - 2 PE |

**Remboursement maximal direct : 4 PE.**

## 6.4 Magie Ritualistique

Premier Arcane : **choix non cumulable**.

| Rang | Cible | Coût normal | Effet |
|---|---|---:|---|
| Novice 1 — A | Érudit | 2 PE | +2 PE |
| Novice 1 — B | Ritualiste 1 | 1 PE | Gratuit |
| Novice 2 | Ritualiste 1 si absent | 1 PE | Gratuit |
| Novice 2 | Ritualiste 2 si R1 déjà possédé | 3 PE | Gratuit |
| Disciple | Immunité Douleur | 5 PE | +2 PE |

**Remboursement maximal :**
- voie Érudit : **4 PE** ;
- voie Ritualiste : **2 PE**, plus les compétences Ritualiste gratuites.

## 6.5 Magie d'Exorcisme

| Rang | Cible | Coût normal | Effet | Coût net |
|---|---|---:|---:|---:|
| Novice 1 | Érudit | 2 PE | +2 PE | 0 PE |
| Novice 2 | Analyse de la présence d'Esprit | 2 PE | Gratuit | 0 PE |

**Remboursement maximal direct : 2 PE.**

---

# 7. Tableau exhaustif des effets directs sur les PE

| Académie | Discipline | Rang | Cible | Effet PE |
|---|---|---|---|---:|
| Combat | Corps à corps | Novice | Combattant | +2 |
| Combat | Corps à corps | Disciple | Esquive | +2 |
| Combat | Distance | Novice | Combattant **ou** Artisan | +2 |
| Combat | Distance | Disciple | Instinct de survie | +2 |
| Combat | Commandement | Novice | Combattant | +2 |
| Combat | Commandement Écuyer | Novice | Artisan | +2 |
| Combat | Commandement | Disciple | Porte-bannière | +2 |
| Combat | Commandement Écuyer | Disciple | Armurier | +2 |
| Combat | Dissuasion | Novice | Combattant | +2 |
| Combat | Dissuasion | Disciple | Intimidation | +2 |
| Combat | Poudre | Novice | Combattant | +2 |
| Combat | Poudre | Disciple | Intimidation | +2 |
| Sciences | Vivant | Novice | Médecin | +2 |
| Sciences | Vivant | Disciple | Homéopathe | +1 |
| Sciences | Vivant | Disciple | Praticien | +1 |
| Sciences | Droit | Novice | Érudit | +2 |
| Sciences | Investigation | Novice | Roublard | +2 |
| Sciences | Investigation | Disciple | Expert aux couteaux | +2 |
| Sciences | Arts | Novice | Érudit **ou** Artisan | +2 |
| Sciences | Astronomie | Novice | Érudit **ou** Explorateur | +2 |
| Sciences | Astronomie | Disciple | Immunité Sommeil | +2 |
| Aventure | Arpenteurs | Novice | Artisan | +2 |
| Aventure | Arpenteurs | Disciple | Crochetage | +2 |
| Aventure | Itinérants | Novice | Artisan **ou** Explorateur | +2 |
| Aventure | Itinérants | Disciple | Mythes et Légendes | +2 |
| Aventure | Savoir | Novice | Érudit **ou** Artisan | +2 |
| Aventure | Savoir | Disciple | Mythes et Légendes | +2 |
| Aventure | Arènes | Novice | Combattant | +2 |
| Aventure | Divination | Novice | Érudit **ou** Explorateur | +2 |
| Magie | Fondamentale | Novice | Magicien | +2 |
| Magie | Fondamentale | Disciple | Immunité Silence Mana | +2 |
| Magie | Sorcellerie | Novice | Magicien | +2 |
| Magie | Sorcellerie | Disciple | Sort au choix définitif | -2 sur coût |
| Magie | Nécromancie | Novice | Magicien | +2 |
| Magie | Nécromancie | Disciple | Faire parler les morts | +2 |
| Magie | Ritualistique | Novice | Érudit **ou** Ritualiste 1 gratuit | +2 si Érudit |
| Magie | Ritualistique | Disciple | Immunité Douleur | +2 |
| Magie | Exorcisme | Novice | Érudit | +2 |

---

# 8. Remboursement maximal direct par Discipline

| Discipline | Maximum |
|---|---:|
| Combat au corps à corps | 4 PE |
| Combat à distance | 4 PE |
| Combat et Commandement | 4 PE |
| Combat et Commandement — Écuyer | 4 PE |
| Combat et Dissuasion | 4 PE |
| Combat et Poudre | 4 PE |
| Sciences du Vivant | 4 PE |
| Sciences du Droit | 2 PE |
| Sciences de l'Investigation | 4 PE |
| Sciences des Arts | 2 PE |
| Sciences de l'Astronomie | 4 PE |
| Aventuriers Arpenteurs | 4 PE |
| Aventuriers Itinérants | 4 PE |
| Aventuriers du Savoir | 4 PE |
| Aventuriers des Arènes | 2 PE |
| Aventuriers de la Divination | 2 PE |
| Magie Fondamentale | 4 PE |
| Magie et Sorcellerie | 4 PE |
| Magie et Nécromancie | 4 PE |
| Magie Ritualistique | 4 PE voie Érudit / 2 PE voie Ritualiste |
| Magie d'Exorcisme | 2 PE |


---

# 9. Gains gratuits avec valeur PE standard identifiable

Ces valeurs servent à comparer la valeur économique d'un Arcane. Elles **ne doivent pas être créditées automatiquement comme remboursement**.

| Discipline | Gain gratuit | Valeur PE de référence |
|---|---|---:|
| Combat corps à corps | Constitution 1 | 3 PE |
| Combat distance | Chasseur | 3 PE |
| Commandement | Noble | 3 PE |
| Commandement Écuyer | Premiers secours | 2 PE |
| Dissuasion | Pugilat +1 | 2 PE |
| Dissuasion | Crâne épais | 6 PE |
| Poudre | Ambidextre | 2 PE |
| Sciences du Vivant | Diagnosticien | 3 PE |
| Sciences du Vivant | Barbier-Boucher | 5 PE |
| Sciences du Droit | Lire / Écrire / Parler ×2 | 2 PE |
| Investigation | Déguisement | 3 PE |
| Sciences des Arts | Compétence de collecte | généralement 3 PE |
| Astronomie | Identification niv. 1 | 3 PE de référence |
| Astronomie | Premiers secours | 2 PE |
| Arpenteurs | Cueilleur | 3 PE |
| Arpenteurs | Apothicaire | 4 PE |
| Itinérants | Mineur | 3 PE |
| Savoir | Catalyste | 3 PE |
| Savoir | Lire / Écrire / Parler ×2 | 2 PE |
| Arènes | Tatouages magiques | 3 PE |
| Arènes | Pugilat +2 niveaux | 4 PE |
| Divination | Mythes et Légendes | 4 PE générique / 2 PE Érudit |
| Sorcellerie | Méditation | 2 PE |
| Nécromancie | Soin Nécromantique | 3 PE |
| Ritualistique | Ritualiste 1 | 1 PE |
| Ritualistique | Ritualiste 2 | 3 PE |
| Exorcisme | Analyse de la présence d'Esprit | 2 PE |

## 9.1 Gains non valorisables directement en PE

Certains gains académiques n'ont pas d'équivalent d'achat standard fiable :

- Régénération académique ;
- Arcane Vérité ;
- Arcane Mandat ;
- Contrats Magico-Légaux ;
- Poche secrète ;
- Mécénat / Zone de Paix ;
- capacités Oculus ;
- Localisation académique ;
- Camouflage ;
- Enduire la lame ;
- résistances académiques ;
- transformations nécromantiques ;
- Manipulation de la magie ;
- Étreinte tellurique ;
- capacités d'Exorcisme ;
- autres annonces propres aux Arcanes.

Pour la BDD :

```text
pe_reference_value = NULL
```

---

# 10. Cas particuliers de calcul

## 10.1 Ne jamais rembourser plus que ce qui a été réellement payé sans règle explicite

Politique recommandée :

```text
remboursement_effectif =
    min(
        remboursement_academique,
        montant_pe_reellement_paye_sur_la_cible
    )
```

Exemple :

```text
Érudit :
coût normal = 2
coût réellement payé = 2
remboursement académique = 2
remboursement effectif = 2
```

Si Érudit avait été obtenu gratuitement :

```text
coût réellement payé = 0
remboursement effectif recommandé = 0
```

Cette règle évite de créer des PE à partir d'une capacité gratuite.

## 10.2 Réductions raciales et autres sources

Le livret général contient déjà des coûts spéciaux, par exemple :

- le Lutin peut obtenir Roublard pour 2 PE ;
- le Faune possédant Artisan peut obtenir Cueilleur pour 1 PE.

Le règlement académique ne donne pas une règle générale explicite sur le cumul de toutes les réductions.

Le modèle doit donc conserver :

```text
base_cost
actual_paid_cost
discount_sources[]
academic_refund
```

et permettre à l'organisation de définir une politique de cumul.

## 10.3 Mythes et Légendes

Deux coûts existent :

```text
Personnage standard : 4 PE
Érudit              : 2 PE
```

Avec remboursement académique de 2 PE :

```text
Standard : 4 - 2 = 2 PE
Érudit   : 2 - 2 = 0 PE
```

## 10.4 Immunités

Une Immunité coûte 5 PE **par effet choisi**.

Les trois remboursements académiques concernés sont donc indépendants :

| Académie | Immunité | Base | Remboursement | Net |
|---|---|---:|---:|---:|
| Astronomie | Sommeil | 5 | 2 | 3 |
| Magie Fondamentale | Silence Mana | 5 | 2 | 3 |
| Magie Ritualistique | Douleur | 5 | 2 | 3 |

## 10.5 Magie et Sorcellerie — sort choisi

Le Disciple choisit définitivement un sort bénéficiant de 2 PE de réduction.

```json
{
  "effect_type": "DISCOUNT",
  "amount_pe": 2,
  "target_type": "SPELL",
  "choice_required": true,
  "choice_locked": true
}
```

L'application doit empêcher le changement libre de cible après validation.

## 10.6 Gain gratuit déjà possédé

Exemple :

```text
Le personnage a payé Constitution 1 = 3 PE.
Plus tard, son Arcane lui accorde Constitution 1 gratuitement.
```

Le texte académique ne dit pas explicitement :

```text
remboursez 3 PE
```

Par défaut :

```text
FREE_GRANT_ALREADY_OWNED
```

doit être signalé à l'organisation ou traité selon une règle configurable, mais **pas automatiquement remboursé**.

---

# 11. Perte d'un Arcane

Les règles académiques prévoient notamment la perte des Arcanes à la mort du personnage et certaines pertes lors des rétrogradations.

Pour une comptabilité cohérente, chaque remboursement doit garder la référence vers l'Arcane qui l'a créé.

Modèle recommandé :

```text
Arcane actif
→ remboursement actif

Arcane perdu/révoqué
→ remboursement académique révoqué
```

Exemple :

```text
Achat Combattant              -4 PE
Remboursement académique      +2 PE
Solde lié à Combattant        -2 PE

Perte de l'Arcane :
annulation du remboursement   -2 PE
Solde lié à Combattant        -4 PE
```

> **Décision Orga à confirmer :** les règles indiquent clairement la perte d'Arcanes, mais ne détaillent pas précisément le devenir des PE déjà réaffectés après remboursement. La révocation du remboursement est une recommandation d'implémentation, pas une règle textuelle explicite.

---

# 12. Modèle PostgreSQL conseillé

## 12.1 Effets PE académiques

```sql
CREATE TYPE pe_effect_type AS ENUM (
    'REFUND',
    'DISCOUNT',
    'FREE_GRANT'
);

CREATE TABLE academic_pe_effect (
    id UUID PRIMARY KEY,
    academic_arcane_id UUID NOT NULL,

    effect_type pe_effect_type NOT NULL,

    target_feature_id UUID,
    amount_pe INTEGER,

    requires_already_owned BOOLEAN NOT NULL DEFAULT FALSE,
    choice_required BOOLEAN NOT NULL DEFAULT FALSE,
    choice_locked BOOLEAN NOT NULL DEFAULT FALSE,

    exclusive_group VARCHAR(100),

    notes TEXT
);
```

## 12.2 Transactions appliquées au personnage

```sql
CREATE TABLE character_pe_transaction (
    id UUID PRIMARY KEY,
    character_id UUID NOT NULL,

    transaction_type VARCHAR(40) NOT NULL,

    target_feature_id UUID,
    source_arcane_id UUID,

    pe_delta INTEGER NOT NULL,

    original_paid_amount INTEGER,
    applied_refund_amount INTEGER,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    reversed_at TIMESTAMPTZ,
    reversal_reason TEXT
);
```

Types de transaction conseillés :

```text
FEATURE_PURCHASE
ACADEMIC_REFUND
ACADEMIC_DISCOUNT
ACADEMIC_REFUND_REVERSAL
MANUAL_ADJUSTMENT
```

---

# 13. Seed exhaustif des effets PE

```yaml
academic_pe_effects:

  # ==========================================================
  # ACADEMIE DU COMBAT
  # ==========================================================

  - discipline: COMBAT_MELEE
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_COMBATTANT
    amount_pe: 2
    requires_owned: true

  - discipline: COMBAT_MELEE
    rank: DISCIPLE
    type: REFUND
    target: SKILL_ESQUIVE
    amount_pe: 2
    requires_owned: true

  - discipline: COMBAT_DISTANCE
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_COMBATTANT
    amount_pe: 2
    requires_owned: true
    exclusive_group: COMBAT_DISTANCE_NOVICE_CHOICE

  - discipline: COMBAT_DISTANCE
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_ARTISAN
    amount_pe: 2
    requires_owned: true
    exclusive_group: COMBAT_DISTANCE_NOVICE_CHOICE

  - discipline: COMBAT_DISTANCE
    rank: DISCIPLE
    type: REFUND
    target: SKILL_INSTINCT_SURVIE
    amount_pe: 2
    requires_owned: true

  - discipline: COMBAT_COMMAND
    track: STANDARD
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_COMBATTANT
    amount_pe: 2
    requires_owned: true

  - discipline: COMBAT_COMMAND
    track: STANDARD
    rank: DISCIPLE
    type: REFUND
    target: SKILL_PORTE_BANNIERE
    amount_pe: 2
    requires_owned: true

  - discipline: COMBAT_COMMAND
    track: SQUIRE
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_ARTISAN
    amount_pe: 2
    requires_owned: true

  - discipline: COMBAT_COMMAND
    track: SQUIRE
    rank: DISCIPLE
    type: REFUND
    target: SKILL_ARMURIER
    amount_pe: 2
    requires_owned: true

  - discipline: COMBAT_DETERRENCE
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_COMBATTANT
    amount_pe: 2
    requires_owned: true

  - discipline: COMBAT_DETERRENCE
    rank: DISCIPLE
    type: REFUND
    target: SKILL_INTIMIDATION
    amount_pe: 2
    requires_owned: true

  - discipline: COMBAT_POWDER
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_COMBATTANT
    amount_pe: 2
    requires_owned: true

  - discipline: COMBAT_POWDER
    rank: DISCIPLE
    type: REFUND
    target: SKILL_INTIMIDATION
    amount_pe: 2
    requires_owned: true

  # ==========================================================
  # ACADEMIE DES SCIENCES
  # ==========================================================

  - discipline: SCIENCE_LIVING
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_MEDECIN
    amount_pe: 2
    requires_owned: true

  - discipline: SCIENCE_LIVING
    rank: DISCIPLE
    type: REFUND
    target: SKILL_HOMEOPATHE
    amount_pe: 1
    requires_owned: true

  - discipline: SCIENCE_LIVING
    rank: DISCIPLE
    type: REFUND
    target: SKILL_PRATICIEN
    amount_pe: 1
    requires_owned: true

  - discipline: SCIENCE_LAW
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_ERUDIT
    amount_pe: 2
    requires_owned: true

  - discipline: SCIENCE_INVESTIGATION
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_ROUBLARD
    amount_pe: 2
    requires_owned: true

  - discipline: SCIENCE_INVESTIGATION
    rank: DISCIPLE
    type: REFUND
    target: SKILL_EXPERT_COUTEAUX
    amount_pe: 2
    requires_owned: true

  - discipline: SCIENCE_ARTS
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_ERUDIT
    amount_pe: 2
    requires_owned: true
    exclusive_group: SCIENCE_ARTS_NOVICE_CHOICE

  - discipline: SCIENCE_ARTS
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_ARTISAN
    amount_pe: 2
    requires_owned: true
    exclusive_group: SCIENCE_ARTS_NOVICE_CHOICE

  - discipline: SCIENCE_ASTRONOMY
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_ERUDIT
    amount_pe: 2
    requires_owned: true
    exclusive_group: SCIENCE_ASTRONOMY_NOVICE_CHOICE

  - discipline: SCIENCE_ASTRONOMY
    rank: NOVICE_1
    type: REFUND
    target: SKILL_EXPLORATEUR
    amount_pe: 2
    requires_owned: true
    exclusive_group: SCIENCE_ASTRONOMY_NOVICE_CHOICE

  - discipline: SCIENCE_ASTRONOMY
    rank: DISCIPLE
    type: REFUND
    target: IMMUNITY_SOMMEIL
    amount_pe: 2
    requires_owned: true

  # ==========================================================
  # ACADEMIE DE L'AVENTURE
  # ==========================================================

  - discipline: ADVENTURE_RANGERS
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_ARTISAN
    amount_pe: 2
    requires_owned: true

  - discipline: ADVENTURE_RANGERS
    rank: DISCIPLE
    type: REFUND
    target: SKILL_CROCHETAGE
    amount_pe: 2
    requires_owned: true

  - discipline: ADVENTURE_ITINERANTS
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_ARTISAN
    amount_pe: 2
    requires_owned: true
    exclusive_group: ADVENTURE_ITINERANTS_NOVICE_CHOICE

  - discipline: ADVENTURE_ITINERANTS
    rank: NOVICE_1
    type: REFUND
    target: SKILL_EXPLORATEUR
    amount_pe: 2
    requires_owned: true
    exclusive_group: ADVENTURE_ITINERANTS_NOVICE_CHOICE

  - discipline: ADVENTURE_ITINERANTS
    rank: DISCIPLE
    type: REFUND
    target: SKILL_MYTHES_LEGENDES
    amount_pe: 2
    requires_owned: true

  - discipline: ADVENTURE_KNOWLEDGE
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_ERUDIT
    amount_pe: 2
    requires_owned: true
    exclusive_group: ADVENTURE_KNOWLEDGE_NOVICE_CHOICE

  - discipline: ADVENTURE_KNOWLEDGE
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_ARTISAN
    amount_pe: 2
    requires_owned: true
    exclusive_group: ADVENTURE_KNOWLEDGE_NOVICE_CHOICE

  - discipline: ADVENTURE_KNOWLEDGE
    rank: DISCIPLE
    type: REFUND
    target: SKILL_MYTHES_LEGENDES
    amount_pe: 2
    requires_owned: true

  - discipline: ADVENTURE_ARENA
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_COMBATTANT
    amount_pe: 2
    requires_owned: true

  - discipline: ADVENTURE_DIVINATION
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_ERUDIT
    amount_pe: 2
    requires_owned: true
    exclusive_group: ADVENTURE_DIVINATION_NOVICE_CHOICE

  - discipline: ADVENTURE_DIVINATION
    rank: NOVICE_1
    type: REFUND
    target: SKILL_EXPLORATEUR
    amount_pe: 2
    requires_owned: true
    exclusive_group: ADVENTURE_DIVINATION_NOVICE_CHOICE

  # ==========================================================
  # ACADEMIE DE LA MAGIE
  # ==========================================================

  - discipline: MAGIC_FUNDAMENTAL
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_MAGICIEN
    amount_pe: 2
    requires_owned: true

  - discipline: MAGIC_FUNDAMENTAL
    rank: DISCIPLE
    type: REFUND
    target: IMMUNITY_SILENCE_MANA
    amount_pe: 2
    requires_owned: true

  - discipline: MAGIC_SORCERY
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_MAGICIEN
    amount_pe: 2
    requires_owned: true

  - discipline: MAGIC_SORCERY
    rank: DISCIPLE
    type: DISCOUNT
    target_type: SPELL
    amount_pe: 2
    choice_required: true
    choice_locked: true

  - discipline: MAGIC_NECROMANCY
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_MAGICIEN
    amount_pe: 2
    requires_owned: true

  - discipline: MAGIC_NECROMANCY
    rank: DISCIPLE
    type: REFUND
    target: SKILL_FAIRE_PARLER_MORTS
    amount_pe: 2
    requires_owned: true

  - discipline: MAGIC_RITUALISTIC
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_ERUDIT
    amount_pe: 2
    requires_owned: true
    exclusive_group: MAGIC_RITUALISTIC_NOVICE_1_CHOICE

  - discipline: MAGIC_RITUALISTIC
    rank: NOVICE_1
    type: FREE_GRANT
    target: SKILL_RITUALISTE_1
    exclusive_group: MAGIC_RITUALISTIC_NOVICE_1_CHOICE

  - discipline: MAGIC_RITUALISTIC
    rank: DISCIPLE
    type: REFUND
    target: IMMUNITY_DOULEUR
    amount_pe: 2
    requires_owned: true

  - discipline: MAGIC_EXORCISM
    rank: NOVICE_1
    type: REFUND
    target: ARCHETYPE_ERUDIT
    amount_pe: 2
    requires_owned: true
```

---

# 14. Contrôles à implémenter

Lorsqu'un Arcane est validé :

```text
1. Charger les effets de l'Arcane.
2. Vérifier les groupes de choix exclusifs.
3. Pour REFUND :
   - vérifier que la cible est possédée ;
   - récupérer le prix réellement payé ;
   - appliquer le remboursement autorisé.
4. Pour DISCOUNT :
   - demander la cible si nécessaire ;
   - verrouiller le choix si le règlement le demande.
5. Pour FREE_GRANT :
   - créer le gain avec coût 0 ;
   - ne pas rembourser un ancien achat automatiquement.
6. Recalculer les PE disponibles.
7. Exécuter la validation complète de la fiche.
8. Écrire une transaction d'audit.
```

Exemple de résultat API :

```json
{
  "academic_effect": {
    "discipline": "COMBAT_MELEE",
    "rank": "DISCIPLE",
    "type": "REFUND",
    "target": "SKILL_ESQUIVE",
    "configured_refund_pe": 2,
    "actual_paid_pe": 5,
    "applied_refund_pe": 2
  },
  "pe_before": 6,
  "pe_after": 8
}
```

---

# 15. Points à faire confirmer par l'organisation

1. **Cumul de réductions :** les réductions académiques se cumulent-elles toujours avec les réductions raciales ou autres ?
2. **Remboursement supérieur au montant payé :** peut-on recevoir 2 PE si l'élément a coûté moins de 2 PE au personnage ?
3. **Gain gratuit déjà acheté :** une compétence accordée gratuitement par une Académie rembourse-t-elle son coût si elle avait déjà été achetée ?
4. **Perte d'un Arcane :** faut-il reprendre les PE précédemment remboursés ?
5. **Faire parler les morts :** quel est son coût de référence exact en PE pour la version 2026 ?
6. **Détection magique :** quel coût PE de référence doit être enregistré pour le sort offert ?
7. **Identification académique :** doit-elle utiliser exactement les mêmes entrées que l'Identification du livret général ou des variantes propres aux Académies ?
8. **Lire et Écrire des Arènes :** s'agit-il de la compétence générale complète ou d'une capacité académique plus limitée ?

---

# 16. Sources

- **Les Chroniques de Kandorya — Règles de Jeu, version 2026** : création de personnage, Archétypes, Compétences et Magie.
- **Règles du jeu académique 2026** :
  - Académie du Combat ;
  - Académie des Sciences ;
  - Académie de l'Aventure ;
  - Académie de la Magie ;
  - annexes associées.

---

# 17. Formule finale recommandée

```text
PE_restants =
    PE_disponibles_du_joueur
    - somme_des_achats_reels
    + somme_des_remboursements_academiques_actifs
```

Avec :

```text
remboursement_effectif =
    MIN(
        remboursement_academique_autorise,
        montant_reellement_paye
    )
```

Cette séparation permet à l'application de distinguer sans ambiguïté :

- le coût de base ;
- le prix réellement payé ;
- une réduction préalable ;
- un remboursement académique ;
- une compétence gratuite ;
- un choix académique exclusif ;
- une réduction attachée à un sort choisi ;
- une révocation liée à la perte d'un Arcane.
