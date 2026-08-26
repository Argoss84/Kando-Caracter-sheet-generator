# Kandorya 2026 — Prérequis des sorts et talents

> **Sources :**
> - *Les Chroniques de Kandorya — Règles de Jeu, version 2026*
> - *Règles du jeu académique 2026*
>
> **Objectif :** référentiel des prérequis d'acquisition et d'utilisation des sorts et compétences, destiné à la création/validation de personnages et au seed d'une base de données.

## 1. Définitions

- **Prérequis d'acquisition** : condition nécessaire pour acheter ou obtenir une capacité.
- **Prérequis d'utilisation** : matériel, cible, contexte, geste ou action nécessaire au moment de l'utiliser.
- **Accès de catégorie** : archétype ouvrant normalement l'accès au talent.
- **Override** : exception raciale ou académique qui contourne/remplace certains prérequis sans modifier la règle de base.

## 2. Archétypes et catégories

| Catégorie | Accès normal |
|---|---|
| Génériques | Aucun archétype |
| Craft | Artisan |
| Médical | Médecin |
| Foi | Croyant |
| Connaissances | Érudit |
| Illégal | Roublard |
| Magie — compétences | Magicien |
| Martial | Combattant |
| Sorts | Magicien + Livre de Sorts |

Une compétence présente dans plusieurs catégories est accessible si le personnage possède **au moins un** archétype correspondant.

Exemples :

```text
Ambidextre             = Roublard OU Combattant
Contrebandier          = Artisan OU Roublard
Expert aux couteaux    = Roublard OU Combattant
Instinct de survie     = Roublard OU Combattant
Tatouages magiques     = Artisan OU Érudit OU Combattant
Analyse présence esprit= Érudit OU Magicien
Identification         = Médecin OU Érudit
Ritualiste 1           = Croyant OU Érudit
```

## 3. Sens de « nécessite »

Lorsqu'un talent est indiqué comme « nécessite X », X doit avoir été **acheté auparavant**.

Exemple :

```text
Érudit
└── Ritualiste 1
    └── Ritualiste 2
```

---

# 4. Règles générales des sorts

## 4.1 Acquisition normale

```text
Magicien
└── Livre de Sorts
    └── Sort acheté
```

`Livre de Sorts` est accordé gratuitement par l'archétype Magicien.

## 4.2 Format de lancement

```text
COMPOSANT / ACTION / INCANTATION
```

### Actions

| Action | Règle |
|---|---|
| Contact | Paume de la main au contact de la cible |
| Canalisation | Posture statique, concentration et psalmodie pendant le lancement/maintien |
| Visuel | Cible visible, 20 m maximum et à portée de voix |
| Spécial | Geste détaillé dans la capacité |

### Incantations

| Type | Minimum |
|---|---|
| Instantanée | Actions + nom du sort |
| Courte | 1 phrase, au moins 5 mots d'au moins 2 syllabes |
| Moyenne | 5 phrases, au moins 25 mots d'au moins 2 syllabes |
| Longue | 10 phrases, au moins 50 mots d'au moins 2 syllabes |

## 4.3 Restrictions générales

Pour un lancement normal :

- maximum **2 PA d'équipements défensifs** ;
- respecter les composants, l'action et l'incantation ;
- incantation et nom du sort normalement criés à haute voix ;
- être attaqué/blessé ou commencer à combattre physiquement brise la concentration ;
- impossible de lancer normalement un sort en fuite ;
- respecter les phases de fatigue magique et le compteur depuis le dernier repos récupérateur.

---

# 5. Liste complète des sorts achetables 2026

> **Important :** `Oubli`, `Sommeil`, `Pétrification`, `Terreur`, `Coma` et `Douleur` sont des annonces/effets présents dans les règles, mais **ne figurent pas comme entrées de sorts achetables dans la liste de sortilèges 2026 fournie**.

| Sort | PE | Acquisition | Composant | Action | Incantation | Conditions particulières |
|---|---:|---|---|---|---|---|
| Alarme | 2 | Magicien + Livre de Sorts | Clochette + ficelle | Contact | Longue | À installer sur un objet |
| Analyse de la Psyché | 3 | Magicien + Livre de Sorts | Maquillage facial | Contact | Longue | Impossible sur soi-même ; symboles dessinés sur le visage |
| Armure magique | 3 | Magicien + Livre de Sorts | Poudre magique | Contact | Moyenne | +1 PA magique non cumulatif ; ruban bleu |
| Barrière magique | 3 | Magicien + Livre de Sorts | Deux rubans bleus | Posture en croix | Instantanée | Deux rubans en mains ; bras tendus ; immobile |
| Capture d'âme | 5 | Magicien + Livre de Sorts | Cadavre frais + objet catalyseur | Visuel | Longue | Défunt <5 min ; objet adéquat ; validation Orga ; actuellement inutilisable selon livret 2026 |
| Champ d'énergie | 3 | Magicien + Livre de Sorts | Balle molle + cordelette | Rotation aérienne | Courte | +1 case de sort/personne supplémentaire ; max 3 ; lanceur immobile et sans autre sort pendant maintien |
| Désarmement | 3 | Magicien + Livre de Sorts | Mains vides | Visuel | Courte | Cible = arme tenue ; pas au milieu d'une bataille dense |
| Détection magique | 2 | Magicien + Livre de Sorts | Mains vides | Canalisation sur sujet | Longue | Présence Orga ou PC Orga après RP |
| Dissipation de barrière | 3 | Magicien + Livre de Sorts | Objet cassable | Visuel | Moyenne | Briser le composant après incantation |
| Entraves | 4 | Magicien + Livre de Sorts | Poignée d'herbe | Visuel | Courte | — |
| Faire Parler un Mort | 5 | Magicien + Livre de Sorts | Objet réceptacle | Contact | Longue | Défunt mort depuis max 24 h ; tête présente et intacte |
| Flammèche | 1 | Magicien + Livre de Sorts | Briquet ou allumette | Contact | Courte | Interaction avec élément adéquat et sûre |
| Langue morte | 2 | Magicien + Livre de Sorts | Foulard | Visuel | Longue | Foulard noué au cou sans serrer ; le dénouer rompt l'effet |
| Lenteur | 4 | Magicien + Livre de Sorts | Deux postures agressives | Visuel + Canalisation | Courte | Troisième posture : saisir son poignet ; décompte 20 s |
| Localisation | 6 | Magicien + Livre de Sorts | Carte + pendule | Canalisation | Longue | Trace physique de la cible + lien émotionnel préalable + Orga |
| Lumière | 1 | Magicien + Livre de Sorts | Objet lumineux/lampe camouflée | Contact | Courte | Objet lumineux adéquat |
| Nausée | 2 | Magicien + Livre de Sorts | Liquide | Visuel | Moyenne | Verser le liquide dans sa main pendant l'incantation |
| Peur | 5 | Magicien + Livre de Sorts | Tête réduite ou poupée | Visuel | Moyenne | Brandir le composant vers la cible |
| Projectile Magique niv. 1 | 2 | Magicien + Livre de Sorts | Ballon mou coloré | Visuel + jet | Moyenne | Ballon tenu au-dessus de la tête durant incantation |
| Projectile Magique niv. 2 | 4 | Magicien + Livre de Sorts + **niv. 1** | Ballon mou coloré | Visuel + jet | Moyenne | Niveau inférieur obligatoire |
| Projectile Magique niv. 3 | 6 | Magicien + Livre de Sorts + **niv. 2** | Ballon mou coloré | Visuel + jet | Moyenne | Niveau inférieur obligatoire |
| Rafale de vent | 3 | Magicien + Livre de Sorts | Éventail | Visuel | Courte | Geste large vers la zone |
| Soin Nécromantique | 3 | Magicien + Livre de Sorts | Os | Contact | Longue | Cible obligatoirement Mort-Vivante |
| Silence | 4 | Magicien + Livre de Sorts | Mage/croyant ennemi en incantation | Visuel | Instantanée | Cible doit être en train de préparer sort/prière/cérémonie/rituel non finalisé |
| Surdité | 3 | Magicien + Livre de Sorts | Poudre magique | Visuel | Moyenne | Poudre versée d'une main à l'autre |
| Transfert de vie | 6 | Magicien + Livre de Sorts | Foulard ou ruban | Double contact | Longue | Un donneur parfaitement sain + une cible blessée ; lanceur non donneur ; aucun Mort-Vivant ; mage se bande les yeux |
| Vérité | 6 | Magicien + Livre de Sorts | Bague portée | Visuel | Courte | Main portant la bague devant le visage ; question fermée Oui/Non |

## 5.1 Dépendance Projectile Magique

```text
Magicien
└── Livre de Sorts
    └── Projectile Magique 1
        └── Projectile Magique 2
            └── Projectile Magique 3
```

---

# 6. Talents génériques

| Talent | PE | Prérequis d'acquisition | Conditions d'utilisation notables |
|---|---:|---|---|
| Assommer | 1 | Aucun | Attaquant non repéré ; cible non engagée dans un combat |
| Constitution 1 — Résistant | 3 | Aucun | Limite normale totale de 5 PV |
| Constitution 2 — Endurant | 5 | **Constitution 1** | Limite normale totale de 5 PV |
| Constitution 3 — Force de la nature | 7 | **Constitution 2** | Limite normale totale de 5 PV |
| Crâne épais | 6 | Aucun | — |
| Explorateur | 3 | Aucun | Accès Oculus |
| Immunité | 5/effet | Aucun | Choisir un effet ; chaque nouvel effet coûte à nouveau 5 PE |
| Lire / Écrire / Parler | 1/langue | Aucun pour langue libre | Certaines langues nécessitent apprentissage + Orga |
| Mythes et Légendes | 4 | Aucun | 1 fois/GN |
| Noble | 3 | Aucun | Certaines actions de Fief demandent un titre de propriété |
| Pugilat | 2/niveau | Aucun | Combat à mains nues accepté par les participants |
| 1er secours | 2 | Aucun | 1 min de RP ; stabilise sans rendre de PV |

## 6.1 Langues

Pour certaines langues :

```text
Lire / Écrire / Parler
+ temps d'apprentissage
+ validation Orga
+ éventuelle condition particulière
```

Langues connues demandant apprentissage/validation :

- Parlatois
- Pragma
- Peau-verte, sauf Gobelins/Orcs/Ogres
- Draveki
- Dominion
- Faérique
- Nephilim
- autres langues découvertes en jeu

| Difficulté | Durée | Avec code craqué |
|---|---:|---:|
| Facile | 1 h | pas de réduction utile |
| Accessible | 2 h | 1 h |
| Difficile | 3 h | 2 h |
| Très difficile | 4 h | 3 h |

---

# 7. Talents CRAFT / Artisan

Accès normal :

```text
Artisan
```

| Talent | PE | Prérequis spécifique |
|---|---:|---|
| Alchimiste | 4 | Aucun |
| Apothicaire | 4 | Aucun |
| Armurier | 3 | Aucun |
| Bricoleur | 3 | Aucun |
| Catalyste | 3 | Aucun |
| Chasseur | 3 | Aucun |
| Contrebandier | 2 | Aucun ; également accessible via Roublard |
| Cueilleur | 3 | Aucun |
| Cuisinier | 4 | Aucun |
| Fin Gourmet | 4 / 2 | **Chasseur OU Cueilleur OU Apothicaire OU Alchimiste OU Cuisinier** |
| Forgeron | 4 | Aucun |
| Grimoire d'Artisanat | 0 | **Une compétence d'Artisanat** |
| Ingénieur | 4 | Aucun |
| Mineur | 3 | Aucun |
| Orfèvre | 4 | Aucun |
| Page supplémentaire Grimoire Artisanat | 2 | **Grimoire d'Artisanat** |
| Tatouages magiques | 3 | Aucun ; également accessible via Érudit ou Combattant |

### Tatouages magiques — utilisation

```text
Encre de Tatouage
+ zone du corps tatouée à plus de 50 %
```

L'encre est un prérequis matériel d'utilisation, pas d'achat.

---

# 8. Talents médicaux / Médecin

Accès normal :

```text
Médecin
```

`Identification` est également accessible via Érudit.

| Talent | PE | Prérequis spécifique |
|---|---:|---|
| Barbier-Boucher | 5 | **Praticien** |
| Diagnosticien | 3 | Aucun |
| Homéopathe | 3 | **Diagnosticien** |
| Identification niv. 1 | 3 | Aucun |
| Identification niv. 2 | 4 | **Aucune dépendance niv. 1 explicitement écrite dans le texte 2026** |
| Praticien | 4 | **Diagnosticien** |
| Soin d'urgence | 3 | Aucun |

> Pour `Identification niv. 2`, ne pas imposer automatiquement `niv. 1` dans la BDD sans validation Orga : contrairement à d'autres compétences, le document n'emploie pas « nécessite niveau 1 ».

---

# 9. Talents de Foi / Croyant

Accès normal :

```text
Croyant
```

Le Croyant reçoit gratuitement `Prières`.

| Talent | PE | Prérequis spécifique | Usage notable |
|---|---:|---|---|
| Oracle | 3 | Aucun | Autel sacré + Orga ; 1 fois/GN |
| Prêtre | 2 | Aucun | Ouvre l'acquisition et la direction de cérémonies |
| Prières | 0 | Accordé par Croyant | Conditions de prière |
| Ritualiste 1 | 1 | Aucun ; aussi accessible via Érudit | Participation aux rituels |
| Zélote | 2 | Aucun | Jusqu'à 2 symboles sacrés de même religion |

### Prière

```text
Croyant
└── Prières
    + prière connue
    + autel sacré lié à la croyance dans la zone
    + 1 symbole sacré
    + 5 phrases / 25 mots minimum
```

### Cérémonie

```text
Croyant
└── Prêtre
    └── cérémonie connue
        + 500 mots minimum
        + autel sacré
        + symboles sacrés
```

Dépendance explicite connue :

```text
Profanation d'autel sacré — Cérémonie
└── Profanation de symbole sacré — Prière
```

---

# 10. Talents de Connaissance / Érudit

Accès normal :

```text
Érudit
```

| Talent | PE | Prérequis spécifique |
|---|---:|---|
| Analyse de la présence d'Esprit | 2 | Aucun ; également Magicien |
| Identification niv. 1 | 3 | Aucun |
| Identification niv. 2 | 4 | Pas de dépendance niv. 1 explicitement écrite |
| Mythes et Légendes | 2 | Aucun |
| Ritualiste 1 | 1 | Aucun ; également Croyant |
| Ritualiste 2 | 3 | **Ritualiste 1** |
| Tatouages magiques | 3 | Aucun ; également Artisan/Combattant |

### Ritualiste 2

```text
Érudit
└── Ritualiste 1
    └── Ritualiste 2
```

### Analyse de la présence d'Esprit — utilisation

```text
Contact avec le réceptacle
+ litanie d'au moins 50 mots
+ maximum 2 utilisations/jour
```

---

# 11. Talents illégaux / Roublard

Accès normal :

```text
Roublard
```

Le Roublard reçoit `Vol` gratuitement.

| Talent | PE | Prérequis spécifique |
|---|---:|---|
| Ambidextre | 2 | Aucun ; également Combattant |
| Assassinat | 16 | **Assommer** |
| Cambriolage | 2 | **Vol ET Crochetage** |
| Contrebandier | 2 | Aucun ; également Artisan |
| Déguisement | 3 | Aucun |
| Crochetage | 4 | **Vol** |
| Expert aux couteaux | 2 | Aucun ; également Combattant |
| Instinct de survie | 3 | Aucun ; également Combattant |
| Vol | 0 | Accordé par Roublard |

### Chaîne Cambriolage

```text
Roublard
└── Vol
    └── Crochetage
        └── Cambriolage
```

`Cambriolage` nécessite en plus de **prévenir un Orga avant utilisation**.

### Assassinat

```text
Roublard
+ Assommer
└── Assassinat
```

Usage : victime complètement prise par surprise + dague en mousse + respect des règles de sécurité.

---

# 12. Talents de Magie / Magicien

Accès normal :

```text
Magicien
```

| Talent | PE | Prérequis spécifique |
|---|---:|---|
| Analyse de la présence d'Esprit | 2 | Aucun ; également Érudit |
| Familier de Sort | 2 | Aucun autre talent |
| Livre de Sorts | 0 | Accordé par Magicien |
| Méditation | 2 | Aucun |

### Familier de Sort

Choix associé obligatoire :

```text
1 sort coûtant strictement moins de 6 PE
```

Conditions :

- 1 utilisation du sort du Familier par période entre deux repos récupérateurs ;
- le lancement ne compte pas dans le compteur du Magicien ;
- les conditions normales du sort restent à respecter ;
- si sort à niveaux : le Familier connaît de base le niveau 1 ;
- représentation physique crédible du Familier obligatoire ;
- toucher/tenir le Familier lors du lancement.

---

# 13. Talents martiaux / Combattant

Accès normal :

```text
Combattant
```

| Talent | PE | Prérequis spécifique |
|---|---:|---|
| Ambidextre | 2 | Aucun ; également Roublard |
| Esquive | 5 | Aucun |
| Expert aux couteaux | 2 | Aucun ; également Roublard |
| Intimidation | 5 | Aucun |
| Instinct de survie | 3 | Aucun ; également Roublard |
| Porte-Bannière | 3 | Aucun |
| Porte-Étendard | 5 | **Porte-Bannière** |
| Tatouages magiques | 3 | Aucun ; également Artisan/Érudit |

### Porte-Étendard

```text
Combattant
└── Porte-Bannière
    └── Porte-Étendard
```

Usage normal : faction d'au moins 50 personnages et fanions adaptés pour les bénéficiaires.

---

# 14. Toutes les dépendances explicites — résumé

```text
Constitution 2
└── Constitution 1

Constitution 3
└── Constitution 2

Fin Gourmet
└── Chasseur OU Cueilleur OU Apothicaire OU Alchimiste OU Cuisinier

Grimoire d'Artisanat
└── une compétence d'Artisanat

Page supplémentaire Grimoire Artisanat
└── Grimoire d'Artisanat

Barbier-Boucher
└── Praticien

Homéopathe
└── Diagnosticien

Praticien
└── Diagnosticien

Ritualiste 2
├── Érudit
└── Ritualiste 1

Assassinat
├── accès Roublard
└── Assommer

Crochetage
├── accès Roublard
└── Vol

Cambriolage
├── accès Roublard
├── Vol
└── Crochetage

Porte-Étendard
├── accès Combattant
└── Porte-Bannière

Tout sort achetable
├── Magicien
└── Livre de Sorts

Projectile Magique 2
└── Projectile Magique 1

Projectile Magique 3
└── Projectile Magique 2

Profanation d'autel sacré
└── Profanation de symbole sacré
```


---

# 15. Exceptions raciales aux prérequis normaux

Ces capacités ne changent pas le prérequis du sort dans le catalogue. Elles créent un **chemin alternatif**.

## 15.1 Abyssi — Malédiction de l'eau

Effet `Nausée` :

- 1 fois/jour ;
- phrase d'au moins 10 mots ;
- désigner la cible du doigt ;
- ne compte pas comme magie ;
- ne respecte pas les prérequis du sort normal.

```yaml
source: RACE_ABYSSI
target_effect: NAUSEE
bypass:
  magician: true
  components: true
  normal_action: true
  normal_incantation: true
counts_as_magic: false
```

## 15.2 Fataë

Capacités raciales :

- `Sommeil` : 1 fois/jour ;
- Fataë blanche : `Soin d'urgence` 1 fois/jour ;
- Fataë noire : `Nausée` 1 fois/jour.

Ces entrées doivent être modélisées comme pouvoirs raciaux et non comme achats du catalogue de sorts.

## 15.3 Nephilim

`Peur` :

- 1 fois/jour ;
- même effet que le sort ;
- sans ingrédient.

## 15.4 Obsidien Ortheis — Champ d'énergie

- 2 fois/jour ;
- peut inclure une personne à protéger ;
- Magicien non requis ;
- composants et temps d'incantation normaux conservés.

```yaml
bypass:
  magician: true
preserve:
  components: true
  incantation: true
```

## 15.5 Obsidien Airain — Projectile Magique

- Magicien non requis ;
- composants et temps d'incantation normaux conservés.

---

# 16. Exceptions académiques

## 16.1 Aventuriers Arpenteurs — Entrave

Arcane Maître :

- 2 fois/jour ;
- ne compte pas comme magie ;
- Magicien non requis ;
- les prérequis du sort sont explicitement ignorés.

```yaml
target_effect: ENTRAVE
bypass:
  magician: true
  spell_requirements: true
counts_as_magic: false
```

## 16.2 Aventuriers Itinérants — Alarme

Arcane Disciple :

- 1 fois/jour ;
- utilisée lorsqu'un coffre est verrouillé ;
- Magicien non requis.

Cette capacité académique doit rester distincte du sort `Alarme` acheté normalement.

## 16.3 Aventuriers Itinérants — Lenteur

Arcane Maître :

- jeter une pièce d'au moins 1 PA vers l'adversaire ;
- annoncer `Arcane Lenteur` ;
- Magicien non requis.

Cette variante remplace les prérequis normaux de `Lenteur`.

## 16.4 Aventuriers du Savoir — Duplication de souvenirs

Arcane Maître :

- 1 fois/jour ;
- Magicien non requis ;
- ne compte pas comme sort ;
- les prérequis matériels du sort référencé doivent être respectés.

> **Ambiguïté 2026 :** le livret académique renvoie à un sort « Duplication de souvenir », mais cette entrée n'est pas présente dans la liste de sortilèges achetables du livret général 2026 fourni. Les composants exacts doivent rester `À CONFIRMER`.

## 16.5 Aventuriers du Savoir — Analyse de la Psyché

Arcane Grand Maître :

- 1 fois/jour ;
- Magicien non requis ;
- ne compte pas comme sort ;
- prérequis matériels du sort normal conservés.

Référence :

```text
Maquillage facial / Contact / Incantation Longue
```

## 16.6 Aventuriers de la Divination — Localisation

Arcane Maître :

- Magicien non requis.

L'annexe ne supprime pas explicitement les autres prérequis. Modélisation recommandée :

```yaml
bypass:
  magician: true
preserve_other_requirements: true
```

## 16.7 Magie et Sorcellerie — Projectile Magique

Au rang Maître, les prérequis deviennent, pour tous les niveaux :

```text
Ballon mou coloré / Visuel + Jet / Incantation Courte
```

La chaîne d'acquisition des niveaux reste indépendante :

```text
niv. 2 nécessite niv. 1
niv. 3 nécessite niv. 2
```

## 16.8 Magie Ritualistique — Barrière magique

Arcane Maître :

- Magicien non requis ;
- utilisation autour du lieu d'un rituel ;
- corde avec ruban bleu au sol ;
- diamètre max 10 m.

À stocker comme **variante académique**.

## 16.9 Combat et Dissuasion — Champ d'énergie

Arcane Grand Maître :

- ne compte pas comme sort ;
- prérequis matériels normaux du Champ d'énergie conservés.

---

# 17. Talents multiclasse — accès logique

```yaml
AMBIDEXTRE:
  archetype_any: [ROUBLARD, COMBATTANT]

CONTREBANDIER:
  archetype_any: [ARTISAN, ROUBLARD]

EXPERT_COUTEAUX:
  archetype_any: [ROUBLARD, COMBATTANT]

INSTINCT_SURVIE:
  archetype_any: [ROUBLARD, COMBATTANT]

TATOUAGES_MAGIQUES:
  archetype_any: [ARTISAN, ERUDIT, COMBATTANT]

ANALYSE_PRESENCE_ESPRIT:
  archetype_any: [ERUDIT, MAGICIEN]

IDENTIFICATION:
  archetype_any: [MEDECIN, ERUDIT]

RITUALISTE_1:
  archetype_any: [CROYANT, ERUDIT]
```

---

# 18. Éléments qui ne doivent pas être créés comme sorts achetables

Les effets suivants apparaissent dans les annonces ou dans d'autres systèmes, mais pas comme sorts achetables dans la liste 2026 fournie :

- Coma
- Douleur
- Oubli
- Pétrification
- Sommeil
- Terreur

Ils peuvent provenir de :

- talents ;
- Immunité comme effet ciblé ;
- prières/cérémonies ;
- races ;
- Académies ;
- objets ;
- alchimie/potions ;
- PNJ/Orga.

La présence d'un nom dans les **annonces** ne doit donc pas générer automatiquement un enregistrement `SPELL`.

---

# 19. Modélisation PostgreSQL recommandée

## 19.1 Prérequis d'acquisition

```sql
CREATE TYPE requirement_kind AS ENUM (
    'HAS_ARCHETYPE',
    'HAS_FEATURE',
    'HAS_ANY_FEATURE',
    'HAS_ALL_FEATURES',
    'HAS_CATEGORY_ACCESS',
    'HAS_RACE',
    'ORG_APPROVAL',
    'CUSTOM'
);

CREATE TABLE feature_requirement (
    id UUID PRIMARY KEY,
    feature_id UUID NOT NULL REFERENCES feature(id),

    requirement_kind requirement_kind NOT NULL,
    required_feature_id UUID REFERENCES feature(id),

    group_code VARCHAR(100),
    minimum_rank INTEGER,

    parameters JSONB NOT NULL DEFAULT '{}',

    explicit_in_rules BOOLEAN NOT NULL DEFAULT TRUE,
    notes TEXT
);
```

## 19.2 Conditions d'utilisation

```sql
CREATE TABLE feature_use_requirement (
    id UUID PRIMARY KEY,
    feature_id UUID NOT NULL REFERENCES feature(id),

    requirement_type VARCHAR(50) NOT NULL,
    parameters JSONB NOT NULL DEFAULT '{}',

    source_variant VARCHAR(50) NOT NULL DEFAULT 'BASE'
);
```

Ne pas mélanger :

```text
HAS_FEATURE: CROCHETAGE
```

avec :

```text
REQUIRES_ORGA_BEFORE_USE
```

Le premier empêche l'achat ; le second contrôle l'utilisation.

## 19.3 Overrides raciaux/académiques

```sql
CREATE TABLE feature_requirement_override (
    id UUID PRIMARY KEY,

    source_feature_id UUID NOT NULL REFERENCES feature(id),
    target_feature_id UUID NOT NULL REFERENCES feature(id),

    bypass_archetype BOOLEAN NOT NULL DEFAULT FALSE,
    bypass_components BOOLEAN NOT NULL DEFAULT FALSE,
    bypass_action BOOLEAN NOT NULL DEFAULT FALSE,
    bypass_incantation BOOLEAN NOT NULL DEFAULT FALSE,

    replacement_requirements JSONB,
    counts_as_magic BOOLEAN,

    notes TEXT
);
```

---

# 20. Seed des dépendances principales

```yaml
requirements:

  CONSTITUTION_2:
    all: [CONSTITUTION_1]

  CONSTITUTION_3:
    all: [CONSTITUTION_2]

  FIN_GOURMET:
    archetype_any: [ARTISAN]
    feature_any:
      - CHASSEUR
      - CUEILLEUR
      - APOTHICAIRE
      - ALCHIMISTE
      - CUISINIER

  GRIMOIRE_ARTISANAT:
    archetype_any: [ARTISAN]
    tag_any: [CRAFT_ARTISANAT_SPECIALTY]

  GRIMOIRE_ARTISANAT_EXTRA_PAGE:
    all: [GRIMOIRE_ARTISANAT]

  BARBIER_BOUCHER:
    archetype_any: [MEDECIN]
    all: [PRATICIEN]

  HOMEOPATHE:
    archetype_any: [MEDECIN]
    all: [DIAGNOSTICIEN]

  PRATICIEN:
    archetype_any: [MEDECIN]
    all: [DIAGNOSTICIEN]

  RITUALISTE_2:
    archetype_any: [ERUDIT]
    all: [RITUALISTE_1]

  ASSASSINAT:
    archetype_any: [ROUBLARD]
    all: [ASSOMMER]

  CROCHETAGE:
    archetype_any: [ROUBLARD]
    all: [VOL]

  CAMBRIOLAGE:
    archetype_any: [ROUBLARD]
    all: [VOL, CROCHETAGE]

  PORTE_ETENDARD:
    archetype_any: [COMBATTANT]
    all: [PORTE_BANNIERE]

  ALL_PURCHASABLE_SPELLS:
    archetype_any: [MAGICIEN]
    all: [LIVRE_DE_SORTS]

  PROJECTILE_MAGIQUE_2:
    all: [PROJECTILE_MAGIQUE_1]

  PROJECTILE_MAGIQUE_3:
    all: [PROJECTILE_MAGIQUE_2]

  PROFANATION_AUTEL:
    all: [PROFANATION_SYMBOLE_PRIERE]
```

---

# 21. Exemple de structure d'un sort en seed

```yaml
- code: SPELL_VERITE
  type: SPELL
  name: Vérité
  pe_cost: 6

  purchase_requirements:
    archetype_all:
      - MAGICIEN
    feature_all:
      - LIVRE_DE_SORTS

  use_requirements:
    components:
      - type: RING
        must_be_worn: true

    action:
      type: VISUAL
      max_distance_m: 20
      requires_voice_range: true

    incantation:
      type: SHORT

    post_cast:
      gesture: PASS_RING_HAND_BEFORE_TARGET_FACE
      question_type: CLOSED_YES_NO
      max_questions: 1
```

---

# 22. Exemple de structure d'un talent

```yaml
- code: SKILL_CAMBRIOLAGE
  type: SKILL
  category: ILLEGAL
  name: Cambriolage
  pe_cost: 2

  purchase_requirements:
    archetype_any:
      - ROUBLARD
    feature_all:
      - VOL
      - CROCHETAGE

  use_requirements:
    - type: ORGANIZER_NOTIFICATION
      required: true
    - type: TARGET_MARKING
      value: EN_JEU
```

---

# 23. Exemple d'override académique

```yaml
- source: ARCANE_SORCELLERIE_MASTER
  target: PROJECTILE_MAGIQUE

  applies_to_ranks:
    - 1
    - 2
    - 3

  replacement_use_requirements:
    component:
      type: SOFT_COLORED_BALL
    action:
      - VISUAL
      - THROW
    incantation:
      type: SHORT

  preserve_purchase_requirements: true
```

---

# 24. Ambiguïtés à faire confirmer par l'Orga

## 24.1 Identification niveau 2

Le livret affiche un niveau 1 et un niveau 2 mais n'écrit pas explicitement :

```text
niveau 2 nécessite niveau 1
```

Recommandation :

```yaml
code: IDENTIFICATION_LEVEL_2
explicit_lower_rank_requirement: false
requires_orga_confirmation: true
```

## 24.2 Duplication de souvenirs

Le livret académique référence ce sort, mais le descriptif matériel correspondant n'est pas présent dans la liste générale 2026 fournie.

```yaml
code: ARCANE_DUPLICATION_SOUVENIRS
material_requirements_status: TO_CONFIRM
```

## 24.3 Gains académiques directs

Lorsqu'un Arcane **accorde** directement un talent, il ne faut pas imposer rétroactivement l'archétype normal sauf si le texte le demande.

Exemple :

```text
Arcane → gain de Catalyste
```

doit être enregistré :

```yaml
acquisition_type: ACADEMIC_GRANT
bypass_normal_category_access: true
```

---

# 25. Algorithme de validation recommandé

## 25.1 Achat d'un talent

```text
1. Lire toutes les catégories du talent.
2. Vérifier qu'au moins un archétype ouvre une catégorie.
3. Vérifier HAS_FEATURE / HAS_ANY_FEATURE / HAS_ALL_FEATURES.
4. Vérifier les choix obligatoires.
5. Vérifier si une exception ou un grant permet de contourner l'accès normal.
6. Vérifier le budget PE.
```

## 25.2 Achat d'un sort

```text
Magicien
AND Livre de Sorts
AND niveau inférieur si nécessaire
AND budget PE suffisant
```

## 25.3 Utilisation d'un sort

```text
sort possédé/accordé
AND override applicable éventuel
AND composants
AND action
AND incantation
AND cible/contexte
AND restrictions générales
```

## 25.4 Override

```text
1. Charger la définition BASE.
2. Charger les overrides du personnage.
3. Supprimer uniquement ce que l'override contourne explicitement.
4. Remplacer uniquement les champs explicitement remplacés.
5. Conserver tous les autres prérequis.
```

---

# 26. Résumé de données

```yaml
ruleset: KANDORYA_2026

scope:
  - purchasable_spells
  - character_skills
  - acquisition_requirements
  - use_requirements
  - racial_overrides
  - academic_overrides

known_ambiguities:
  - IDENTIFICATION_LEVEL_2_REQUIREMENT
  - DUPLICATION_SOUVENIRS_MATERIAL_REQUIREMENTS

important_rule:
  announcement_name_does_not_imply_purchasable_spell: true
```
