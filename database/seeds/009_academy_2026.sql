-- Règles du jeu académique 2026, pp. 11–36. Array order = two novices, disciple, master, grand master.
INSERT INTO academy.discipline (ruleset_id,code,academy_code,label,source_page,curriculum)
SELECT r.id,v.code,v.academy,v.label,v.page,v.curriculum FROM rules.ruleset r
CROSS JOIN (VALUES
  ('DISC_CAC', 'COMBAT', 'Combat au corps à corps', 11, $json$
[
  {
    "description": "L’archétype Combattant vous coûte - 2PE.",
    "discounts": {
      "ARCH_COMBATTANT": 2
    }
  },
  {
    "description": "Gain compétence Constitution (niv 1).",
    "gifts": [
      "SKILL_CONSTITUTION_1"
    ]
  },
  {
    "description": "La compétence Esquive vous coûte -2 PE.",
    "discounts": {
      "SKILL_ESQUIVE": 2
    }
  },
  {
    "description": "Une annonce “Arcane Désarme” et une annonce“Arcane Recul 5” 1 fois par combat."
  },
  {
    "description": "Une annonce “Arcane Résiste ” 1 fois par combat à l’une des annonces suivantes : “Intimidation ! “ ou “Brise !”. Une annonce “Arcane Perce Armure ” 3 fois par jour."
  }
]
$json$::jsonb),
  ('DISC_DISTANCE', 'COMBAT', 'Combat à distance', 12, $json$
[
  {
    "description": "au choix non cumulable L’archétype Combattant vous coûte - 2PE. L’archétype Artisan vous coûte - 2PE.",
    "choices": {
      "ARCH_COMBATTANT": {
        "discounts": {
          "ARCH_COMBATTANT": 2
        }
      },
      "ARCH_ARTISAN": {
        "discounts": {
          "ARCH_ARTISAN": 2
        }
      }
    }
  },
  {
    "description": "Gain compétence Chasseur.",
    "gifts": [
      "SKILL_CHASSEUR"
    ]
  },
  {
    "description": "La compétence Instinct de survie vous coûte -2 PE.",
    "discounts": {
      "SKILL_INSTINCT_SURVIE": 2
    }
  },
  {
    "description": "Une annonce “Arcane Planté” et une annonce “Arcane Recul 5”: 1 fois par combat lors d’un tir qui touche sa cible."
  },
  {
    "description": "Une annonce “Arcane Tombe ” et une annonce “Arcane Brise”: 1 fois par combat lors d’un tir qui touche sa cible y compris le bouclier."
  }
]
$json$::jsonb),
  ('DISC_COMMANDEMENT', 'COMBAT', 'Combat et commandement', 13, $json$
[
  {
    "description": "L’archétype Combattant vous coûte - 2PE.",
    "discounts": {
      "ARCH_COMBATTANT": 2
    },
    "squire": {
      "description": "L’archétype Artisan vous coûte - 2PE.",
      "discounts": {
        "ARCH_ARTISAN": 2
      }
    }
  },
  {
    "description": "Gain compétence Noble.",
    "gifts": [
      "SKILL_NOBLE"
    ],
    "squire": {
      "description": "Gain compétence Premiers secours.",
      "gifts": [
        "SKILL_PREMIERS_SECOURS"
      ]
    }
  },
  {
    "description": "La compétence Porte bannière vous coûte -2 PE",
    "discounts": {
      "SKILL_PORTE_BANNIERE": 2
    },
    "squire": {
      "description": "La compétence Armurier vous coûte - 2PE.",
      "discounts": {
        "SKILL_ARMURIER": 2
      }
    }
  },
  {
    "description": "Une annonce en début de combat“Arcane Porte étendard” fait de vous un étendard vivant (précisions en annexe)."
  },
  {
    "description": "Une annonce “Arcane Brise ” sur une cible de type un arme de siège et 3 frappes “Arcane arme de siège ” sur une cible de type golem/ construct 1 fois par combat. Chaque frappe doit être espacée de 30 secondes."
  }
]
$json$::jsonb),
  ('DISC_DISSUASION', 'COMBAT', 'Combat et dissuasion', 14, $json$
[
  {
    "description": "L’archétype Combattant vous coûte - 2PE.",
    "discounts": {
      "ARCH_COMBATTANT": 2
    }
  },
  {
    "description": "Gain de la compétence Pugilat (augmente de 1 votre niveau).",
    "pugilat": 1
  },
  {
    "description": "La compétence Intimidation vous coûte -2 PE.",
    "discounts": {
      "SKILL_INTIMIDATION": 2
    }
  },
  {
    "description": "Gain compétence Crâne épais.",
    "gifts": [
      "SKILL_CRANE_EPAIS"
    ]
  },
  {
    "description": "Une annonce “Arcane Champs d’énergie ” 1 fois par combat pour vous et votre protégé (précisions en annexe)."
  }
]
$json$::jsonb),
  ('DISC_POUDRE', 'COMBAT', 'Combat et poudre', 15, $json$
[
  {
    "description": "L’archétype Combattant vous coûte - 2PE.",
    "discounts": {
      "ARCH_COMBATTANT": 2
    }
  },
  {
    "description": "Gain compétence Ambidextre.",
    "gifts": [
      "SKILL_AMBIDEXTRE"
    ]
  },
  {
    "description": "La compétence Intimidation vous coûte -2 PE.",
    "discounts": {
      "SKILL_INTIMIDATION": 2
    }
  },
  {
    "description": "- Vous pouvez lors d’un tir réussi grâce à un pistolet annoncer “Arcane recul 5 et tombe”. - Lors de l’utilisation d’un canon vous comptez comme 2 artificiers."
  },
  {
    "description": "- Vous pouvez entonner le chant des canonniers ce qui permet de réduire de 30 secondes le temps de rechargement de tous les canons à moins de 5 mètres de vous tant que vous chantez. - Un canon utilisé par un Grand Maître résiste à brise une fois par combat."
  }
]
$json$::jsonb),
  ('DISC_VIVANT', 'SCIENCES', 'Sciences du vivant', 17, $json$
[
  {
    "description": "L’archétype Médecin vous coûte - 2PE.",
    "discounts": {
      "ARCH_MEDECIN": 2
    }
  },
  {
    "description": "Gain compétence Diagnosticien.",
    "gifts": [
      "SKILL_DIAGNOSTICIEN"
    ]
  },
  {
    "description": "Les compétences Homéopathe et Praticien vous coûtent -1 PE chacun.",
    "discounts": {
      "SKILL_HOMEOPATHE": 1,
      "SKILL_PRATICIEN": 1
    }
  },
  {
    "description": "Gain de la compétence Barbier Boucher  (précisions en annexe).",
    "gifts": [
      "SKILL_BARBIER_BOUCHER"
    ]
  },
  {
    "description": "Gain de la compétence Régénération (précisions en annexe)."
  }
]
$json$::jsonb),
  ('DISC_DROIT', 'SCIENCES', 'Sciences du droit', 18, $json$
[
  {
    "description": "L’archétype Érudit vous coûte - 2PE.",
    "discounts": {
      "ARCH_ERUDIT": 2
    }
  },
  {
    "description": "Gain de compétence “parler lire et écrire” deux fois.",
    "languages": 2
  },
  {
    "description": "Vous pouvez élaborer un Contrat Magico Légal (précisions en annexe)."
  },
  {
    "description": "Annonce “Arcane Eloquence ” 3 fois par jour."
  },
  {
    "description": "Vous pouvez élaborer un Contrat Magico Légal létal (précisions en annexe)."
  }
]
$json$::jsonb),
  ('DISC_INVESTIGATION', 'SCIENCES', 'Sciences de l’investigation', 19, $json$
[
  {
    "description": "L’archétype Roublard vous coûte - 2PE",
    "discounts": {
      "ARCH_ROUBLARD": 2
    }
  },
  {
    "description": "Gain compétence Déguisement",
    "gifts": [
      "SKILL_DEGUISEMENT"
    ]
  },
  {
    "description": "La compétence “Expert au couteau” vous coûte -2PE.",
    "discounts": {
      "SKILL_EXPERT_COUTEAUX": 2
    }
  },
  {
    "description": "Annonce “Arcane Vérité” (précisions en annexe) Annonce “Arcane résiste” lors d’une annonce Vérité"
  },
  {
    "description": "Annonce ”Arcane Mandat”(précisions en annexe)"
  }
]
$json$::jsonb),
  ('DISC_ARTS', 'SCIENCES', 'Sciences des arts', 20, $json$
[
  {
    "description": "au choix non cumulable L’archétype Érudit vous coûte - 2PE L’archétype Artisan vous coûte - 2PE",
    "choices": {
      "ARCH_ERUDIT": {
        "discounts": {
          "ARCH_ERUDIT": 2
        }
      },
      "ARCH_ARTISAN": {
        "discounts": {
          "ARCH_ARTISAN": 2
        }
      }
    }
  },
  {
    "description": "Gain d'une compétence de collecte au choix.",
    "choices": {
      "SKILL_CATALYSTE": {
        "gifts": [
          "SKILL_CATALYSTE"
        ]
      },
      "SKILL_CHASSEUR": {
        "gifts": [
          "SKILL_CHASSEUR"
        ]
      },
      "SKILL_CUEILLEUR": {
        "gifts": [
          "SKILL_CUEILLEUR"
        ]
      },
      "SKILL_MINEUR": {
        "gifts": [
          "SKILL_MINEUR"
        ]
      }
    }
  },
  {
    "description": "Gain compétence “Poche secrète ”(précisions en annexe)"
  },
  {
    "description": "Annonce “arcane Eloquence ” 2 fois par jour. Annonce “Arcane résiste” lors d’une annonce Eloquence 1 fois par jour."
  },
  {
    "description": "Gain compétence Mécénat permet annonce “Arcane Zone de paix” (précisions en annexe)"
  }
]
$json$::jsonb),
  ('DISC_ASTRONOMIE', 'SCIENCES', 'Sciences de l’astronomie', 21, $json$
[
  {
    "description": "au choix non cumulable L’archétype Érudit vous coûte - 2PE L’archétype Explorateur vous coûte - 2PE",
    "choices": {
      "ARCH_ERUDIT": {
        "discounts": {
          "ARCH_ERUDIT": 2
        }
      },
      "SKILL_EXPLORATEUR": {
        "discounts": {
          "SKILL_EXPLORATEUR": 2
        }
      }
    }
  },
  {
    "description": "Gain de la compétence Identification érudit niv 1",
    "gifts": [
      "SKILL_IDENTIFICATION_1"
    ]
  },
  {
    "description": "La compétence Immunité Sommeil vous coûte - 2PE",
    "immunity": "Sommeil"
  },
  {
    "description": "Gain de la compétence Mythes et légendes niv 1. Gain de la compétence Premiers Secours.",
    "gifts": [
      "SKILL_MYTHES_LEGENDES",
      "SKILL_PREMIERS_SECOURS"
    ]
  },
  {
    "description": "Gain compétence Identification niv 2 (érudit et médical) Gain 1 PV après une observation d’une carte stellaire ou de la voûte stellaire, 1 fois par jour.",
    "gifts": [
      "SKILL_IDENTIFICATION_2"
    ]
  }
]
$json$::jsonb),
  ('DISC_ARPENTEURS', 'AVENTURE', 'Aventuriers arpenteurs', 23, $json$
[
  {
    "description": "L’archétype Artisan vous coûte - 2PE.",
    "discounts": {
      "ARCH_ARTISAN": 2
    }
  },
  {
    "description": "Gain de la compétence Cueilleur.",
    "gifts": [
      "SKILL_CUEILLEUR"
    ]
  },
  {
    "description": "La compétence “Crochetage” vous coûte -2PE (précisions en annexe). Réduction limitée aux pièges, sans Vol ni Roublard (p. 28).",
    "discounts": {
      "SKILL_CROCHETAGE": 2
    }
  },
  {
    "description": "Annonce ”Arcane Entrave” 2 fois par jour et gain de la compétence Apothicaire (précisions en annexe). Entrave est une annonce non magique, sans prérequis du sort.",
    "gifts": [
      "SKILL_APOTHICAIRE"
    ]
  },
  {
    "description": "Gain compétence “Arcane Camouflage” et la capacité \"Enduire la lame” (précisions en annexe)."
  }
]
$json$::jsonb),
  ('DISC_ITINERANTS', 'AVENTURE', 'Aventuriers itinérants', 24, $json$
[
  {
    "description": "au choix non cumulable L’archétype Artisan vous coûte - 2PE. La compétence Explorateur vous coûte - 2PE.",
    "choices": {
      "ARCH_ARTISAN": {
        "discounts": {
          "ARCH_ARTISAN": 2
        }
      },
      "SKILL_EXPLORATEUR": {
        "discounts": {
          "SKILL_EXPLORATEUR": 2
        }
      }
    }
  },
  {
    "description": "Gain de la compétence Mineur.",
    "gifts": [
      "SKILL_MINEUR"
    ]
  },
  {
    "description": "La compétence “Mythe et légende” vous coûte moins -2 PE et annonce “Arcane Alarme” (précisions en annexe).",
    "discounts": {
      "SKILL_MYTHES_LEGENDES": 2
    }
  },
  {
    "description": "Annonce “Arcane du Nerf les gars ”sur l'oculus (précisions en annexe) et de l’annonce “Arcane Lenteur”(précisions en annexe)."
  },
  {
    "description": "Annonce “Arcane Explorateur de renom”sur l'oculus (précisions en annexe) et de l’annonce “Arcane Eloquence ” 2 fois par jour."
  }
]
$json$::jsonb),
  ('DISC_SAVOIR', 'AVENTURE', 'Aventuriers du savoir', 25, $json$
[
  {
    "description": "au choix non cumulable L’archétype Érudit vous coûte - 2PE L’archétype Artisan vous coûte - 2PE",
    "choices": {
      "ARCH_ERUDIT": {
        "discounts": {
          "ARCH_ERUDIT": 2
        }
      },
      "ARCH_ARTISAN": {
        "discounts": {
          "ARCH_ARTISAN": 2
        }
      }
    }
  },
  {
    "description": "Gain de la compétence Catalyste.",
    "gifts": [
      "SKILL_CATALYSTE"
    ]
  },
  {
    "description": "Gain de compétence “Parler, lire et écrire” 2 fois . La compétence “Mythe et légende” vous coûte -2PE",
    "languages": 2,
    "discounts": {
      "SKILL_MYTHES_LEGENDES": 2
    }
  },
  {
    "description": "Gain de “l’immunité oubli” via l’annonce “Arcane résiste” et gain du sort “Arcane duplication de souvenirs” 1 fois par jour (précisions en annexe)."
  },
  {
    "description": "Annonce “Arcane analyse de la psyché” (précisions en annexe) 1 fois par jour et gain de l’immunité à corruption et possession de l’esprit (précisions en annexe) via l’annonce “Arcane résiste”."
  }
]
$json$::jsonb),
  ('DISC_ARENES', 'AVENTURE', 'Aventuriers des arènes', 26, $json$
[
  {
    "description": "L’archétype Combattant vous coûte - 2PE",
    "discounts": {
      "ARCH_COMBATTANT": 2
    }
  },
  {
    "description": "Gain de la compétence Tatouage magique.",
    "gifts": [
      "SKILL_TATOUAGES_MAGIQUES"
    ]
  },
  {
    "description": "Gain de 2 niveaux de Pugilat.",
    "pugilat": 2
  },
  {
    "description": "Annonce “Arcane résiste” à l’effet Brise 1 fois par combat Victoire en cas d'égalité sur les pugilats. (sauf contre des ogres)"
  },
  {
    "description": "Annonce “Arcane résiste” à l’annonce Eloquence. Gain de la compétence Lire et Écrire.",
    "languages": 1
  }
]
$json$::jsonb),
  ('DISC_DIVINATION', 'AVENTURE', 'Aventuriers de la divination', 27, $json$
[
  {
    "description": "au choix non cumulable L’archétype Érudit vous coûte - 2PE L’archétype Explorateur vous coûte - 2PE",
    "choices": {
      "ARCH_ERUDIT": {
        "discounts": {
          "ARCH_ERUDIT": 2
        }
      },
      "SKILL_EXPLORATEUR": {
        "discounts": {
          "SKILL_EXPLORATEUR": 2
        }
      }
    }
  },
  {
    "description": "Gain de la compétence Mythe et Légende",
    "gifts": [
      "SKILL_MYTHES_LEGENDES"
    ]
  },
  {
    "description": "Permet après une divination d’avoir un indice sur la localisation d’une ressource rare - 1 fois par évènement"
  },
  {
    "description": "Gain de la compétence Localisation 1 fois par évènement Annonce “Arcane esquive” 1 fois par jour."
  },
  {
    "description": "Après une séance de divination de 10 minutes, le Grand Maître peut accorder pour lui ou pour une personne une annonce “Arcane Résiste”, 1 fois par jour."
  }
]
$json$::jsonb),
  ('DISC_FONDAMENTALE', 'MAGIE', 'Magie fondamentale', 29, $json$
[
  {
    "description": "L’archétype Magicien vous coûte - 2PE",
    "discounts": {
      "ARCH_MAGICIEN": 2
    }
  },
  {
    "description": "Gain sort Détection magique.",
    "gifts": [
      "SPELL_DETECTION_MAGIQUE"
    ]
  },
  {
    "description": "La compétence “Immunité Silence Mana” vous coûte -2PE.",
    "immunity": "Silence Mana"
  },
  {
    "description": "Annonce “Arcane Rebond” trois fois par jour."
  },
  {
    "description": "Annonce “Arcane résiste” aux effets sur l’esprit (précisions en annexe) Gain de la compétence Manipulation de la magie (précisions en annexe)."
  }
]
$json$::jsonb),
  ('DISC_SORCELLERIE', 'MAGIE', 'Magie et sorcellerie', 30, $json$
[
  {
    "description": "L’archétype Magicien vous coûte - 2PE",
    "discounts": {
      "ARCH_MAGICIEN": 2
    }
  },
  {
    "description": "Gain de la compétence Méditation.",
    "gifts": [
      "SKILL_MEDITATION"
    ]
  },
  {
    "description": "Réduction du coût d’un sort au choix -2PE (choix définitif).",
    "spellChoice": "sort"
  },
  {
    "description": "Réduction de temps d’incantation de Projectile magique (précisions en annexe) Si vous souhaitez posséder un familier, ce dernier possède 2 points de vie. Projectile magique passe à une incantation courte à tous les niveaux."
  },
  {
    "description": "Réduction du temps d'incantation sur un sort au choix (sauf projectile magique) et gain de la compétence Étreinte tellurique (précisions en annexe).",
    "spellChoice": "incantation"
  }
]
$json$::jsonb),
  ('DISC_NECROMANCIE', 'MAGIE', 'Magie et nécromancie', 31, $json$
[
  {
    "description": "L’archétype Magicien vous coûte - 2PE",
    "discounts": {
      "ARCH_MAGICIEN": 2
    }
  },
  {
    "description": "Gain de la compétence Soins Nécromantiques",
    "gifts": [
      "SKILL_SOIN_NECROMANTIQUE"
    ]
  },
  {
    "description": "La compétence “Faire parler les morts” vous coûte -2PE.",
    "discounts": {
      "SPELL_FAIRE_PARLER_MORT": 2
    }
  },
  {
    "description": "Gain de la compétence Condamnation (précisions en annexe) 2 fois par jour vous pouvez accéder à l’évolution raciale Mort Vivant (précisions en annexe)."
  },
  {
    "description": "Annonce “Arcane transformation aspect de liche” (précisions en annexe)."
  }
]
$json$::jsonb),
  ('DISC_RITUALISTIQUE', 'MAGIE', 'Magie ritualistique', 32, $json$
[
  {
    "description": "au choix non cumulable L’archétype Érudit vous coûte - 2PE ou Gain de la compétence Ritualiste 1",
    "choices": {
      "ARCH_ERUDIT": {
        "discounts": {
          "ARCH_ERUDIT": 2
        }
      },
      "SKILL_RITUALISTE_1": {
        "gifts": [
          "SKILL_RITUALISTE_1"
        ]
      }
    }
  },
  {
    "description": "Gain de la compétence Ritualiste 1 ou si vous possédez Ritualiste 1 gain de la compétence Ritualiste 2",
    "ritual": true
  },
  {
    "description": "La compétence “Immunité Douleur” vous coûte -2PE.",
    "immunity": "Douleur"
  },
  {
    "description": "Annonce “Arcane Barrière magique” trois fois par jour (précisions en annexe). Gain de la compétence Instinct de Survie dans un lieu de pouvoir (précisions en annexe)."
  },
  {
    "description": "Gain de la compétence Résistance dans un lieu de pouvoir (précisions en annexe). Gain de la compétence Etude d’un lieu de pouvoir (précisions en annexe)"
  }
]
$json$::jsonb),
  ('DISC_EXORCISME', 'MAGIE', 'Magie d’exorcisme', 33, $json$
[
  {
    "description": "L’archétype Érudit vous coûte - 2PE",
    "discounts": {
      "ARCH_ERUDIT": 2
    }
  },
  {
    "description": "Gain de la compétence Analyse de la présence d’esprits.",
    "gifts": [
      "SKILL_ANALYSE_ESPRIT"
    ]
  },
  {
    "description": "Gain de de l’annonce “Résiste Leurre spirituel” (précisions en annexe)"
  },
  {
    "description": "Gain de la capacité “Exorcisme“ qui regroupe l’exorcisme et la purification (précisions en annexe)"
  },
  {
    "description": "Gain de la capacité “Arcane Convocation” (précisions en annexe)"
  }
]
$json$::jsonb)
) AS v(code,academy,label,page,curriculum)
WHERE r.code = 'KANDORYA_MVP'
ON CONFLICT (ruleset_id,code) DO UPDATE SET
  academy_code=EXCLUDED.academy_code, label=EXCLUDED.label,
  source_page=EXCLUDED.source_page, curriculum=EXCLUDED.curriculum
WHERE academy.discipline.curriculum = '[]'::jsonb;
