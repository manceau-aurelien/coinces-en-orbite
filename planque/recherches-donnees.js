window.RECHERCHES = (function() {
  const C = {};
  const def = (id, o) => {
    C[id] = Object.assign({ id }, o);
  };
  def("profil", {
    titre: "Un profil",
    type: "axe",
    reglage: { o: null, d: null, b: null },
    focus: ["o", "d", "b"],
    definition: [
      "Un profil, c'est un terrien vu à travers trois réglages de sa machine : où regarde son projecteur (l'oreille), ce que laisse passer son filtre (les doigts), et ce qu'il fait de son bloc-notes face aux autres (le bras).",
      "Deux réglages par geste, trois gestes : huit familles. Chaque ligne de ce tableau en est une. Les trois dernières colonnes ne sont pas des réglages de plus : ce sont trois façons de regarder la même famille, en ne gardant à chaque fois que deux gestes sur trois."
    ],
    pasDire: "Un profil n'est pas une case dans laquelle on enferme quelqu'un : c'est un réglage par défaut. Sous l'effort, un terrien peut faire autrement. Ça lui coûte, c'est tout.",
    questions: [
      "Huit familles suffisent-elles ? Avec la main et le poignet, mes terriens se répartissent en 32. Je ne sais pas encore à partir de combien de cases on commence à décrire des personnes plutôt que des moyennes.",
      "Un terrien peut-il changer de réglage au fil de sa vie, ou seulement apprendre à le compenser ?"
    ]
  });
  def("g-bras", {
    titre: "Le bras",
    type: "geste",
    reglage: { o: null, d: null, b: "both" },
    focus: ["b"],
    definition: [
      "Le bras règle ce que le terrien fait de ce qu'il a en tête quand il faut agir face aux autres. Défensif : il protège le lien d'abord. Offensif : il tranche, quitte à frotter.",
      "Dans ma machine, c'est la sortie. Deux terriens peuvent avoir exactement le même bloc-notes et ne rien en faire de pareil : l'un se tait pour garder tout le monde dans le même bateau, l'autre met les pieds dans le plat."
    ],
    observer: "Je le repère quand un terrien croise les bras au repos : quel avant-bras passe dessus. Attention aux bras croisés « pour la photo » et aux gens qui se tiennent chaud.",
    questions: [
      "Le bras se voit dans le geste, mais aussi dans la vitesse à laquelle un désaccord sort de la bouche. Lequel des deux est le plus fiable ?",
      "Un défensif qui protège les siens peut devenir très ferme. Où passe la frontière avec l'offensif ?"
    ]
  });
  def("g-doigt", {
    titre: "Les doigts",
    type: "geste",
    reglage: { o: null, d: "both", b: null },
    focus: ["d"],
    definition: [
      "Les doigts règlent le filtre à l'entrée de la machine : ce qui a le droit d'entrer par les yeux et les oreilles. Cognitif : passent d'abord les faits, l'utile, ce qui se vérifie. Affectif : passent d'abord les ressentis, l'ambiance, les non-dits.",
      "Le reste n'est pas perdu : il est arrêté au filtre. C'est pour ça que deux terriens assis dans la même réunion n'en rapportent pas la même histoire."
    ],
    observer: "Je le lis quand un terrien croise les doigts, mains jointes : quel index repose tout en haut. De loin, pouces et index se confondent : il faut un gros plan.",
    questions: [
      "Mes premières notes disaient « fixé sur le but » pour le cognitif et « porté par le chemin » pour l'affectif. On m'a fait remarquer que le but et le chemin, c'est l'affaire de la main. Je garde faits et ressentis, mais je n'ai pas fini de démêler les deux.",
      "Chez un égocentrique, le projecteur reste tourné vers lui : le filtre trie-t-il aussi ses propres pensées ? Mes planches font comme si. Je n'en suis pas sûre."
    ]
  });
  def("g-oreille", {
    titre: "L'oreille",
    type: "geste",
    reglage: { o: "both", d: null, b: null },
    focus: ["o"],
    definition: [
      "L'oreille règle le projecteur : vers où va l'attention par défaut. Allocentrique : il éclaire la pièce, les autres, ce qui se passe entre eux. Égocentrique : il reste tourné vers le dedans, vers ce que le terrien construit lui-même.",
      "Ce que le projecteur éclaire entre dans le bloc-notes de trois cases. Le reste attend dehors, ou n'entre jamais."
    ],
    observer: "Je le vois quand un terrien décroche son téléphone et le porte à une oreille. Il faut une vraie prise à l'oreille, et les deux mains libres au moment où ça sonne : une main qui tient un stylo fausse tout.",
    pasDire: "Allocentrique ne veut pas dire bavard, égocentrique ne veut pas dire silencieux ni égoïste. Ça dit seulement où la pensée prend appui.",
    questions: [
      "Mes terriens confondent souvent « tourné vers les autres » et « bavard ». Comment montrer qu'un allocentrique silencieux pense quand même avec toute la pièce ?",
      "L'oreille au téléphone est-elle un réglage de l'attention, ou seulement une habitude de la main qui tient le combiné ?"
    ]
  });
  def("a-role", {
    titre: "Le rôle dans le groupe",
    type: "axe",
    reglage: { o: null, d: "both", b: "both" },
    focus: ["d", "b"],
    axe: ["d", "b"],
    definition: [
      "Quand un groupe de terriens doit aller quelque part ensemble, chacun prend une fonction sans qu'on la lui donne. Je la lis au croisement du bras (ce qu'il fait des choses) et des doigts (ce qu'il laisse entrer).",
      "Quatre géométries apparaissent. Offensif et faits : la ligne droite, on prend ce qui a fait ses preuves et on avance. Offensif et ressentis : les filaments, on part à l'instinct dans toutes les directions. Défensif et faits : on grave dans le marbre, avec méthode. Défensif et ressentis : on s'occupe des terriens qui vivent le chantier.",
      "L'oreille sépare ensuite chaque géométrie en deux rôles : tourné vers le groupe, ou depuis soi."
    ],
    questions: [
      "Un terrien garde-t-il le même rôle dans tous ses groupes ? Mes enregistrements suggèrent que non : le même peut coordonner au travail et lancer les idées entre amis.",
      "Le mot « rôle » laisse croire qu'on le choisit. Pour moi, c'est plutôt la place où il tombe quand personne ne décide pour lui."
    ]
  });
  def("a-adaptation", {
    titre: "L'adaptation aux autres",
    type: "axe",
    reglage: { o: "both", d: null, b: "both" },
    focus: ["o", "b"],
    axe: ["o", "b"],
    definition: [
      "C'est le croisement qui se voit le plus vite, dès les premières minutes d'une rencontre : où va l'attention (l'oreille) et comment le terrien occupe l'espace face aux autres (le bras).",
      "Quatre postures. Allocentrique et offensif : il va vers les autres et s'impose. Allocentrique et défensif : il s'ajuste aux autres pour garder tout le monde ensemble. Égocentrique et offensif : il reste dans son centre et s'impose quand même. Égocentrique et défensif : il ne s'impose pas et ne s'ajuste pas en direct : il lui faut être accepté pour ouvrir sa porte.",
      "Les doigts affinent chaque posture en deux comportements."
    ],
    questions: [
      "Dans la machine, c'est le projecteur qui rencontre la sortie. Est-ce pour ça que c'est ce qu'on voit en premier chez un inconnu ?",
      "Un terrien très adapté aux autres peut devenir un caméléon. À partir de quand s'adapter devient-il disparaître ?"
    ]
  });
  def("a-intelligence", {
    titre: "Le type d'intelligence",
    type: "axe",
    reglage: { o: "both", d: "both", b: null },
    focus: ["o", "d"],
    axe: ["o", "d"],
    definition: [
      "Ce croisement ne mesure pas un niveau. Il décrit comment l'esprit d'un terrien capte et traite ce qu'il reçoit : où va le projecteur (l'oreille) et ce que laisse passer le filtre (les doigts).",
      "Allocentrique et faits : l'intelligence de terrain, chaque information est jugée à ce qu'elle permet de faire. Égocentrique et faits : le laboratoire intérieur, un modèle bâti pierre après pierre. Allocentrique et ressentis : l'intelligence humaine, qui lit les tensions d'une pièce avant de les analyser. Égocentrique et ressentis : l'instinct intérieur, par résonances et fulgurances.",
      "Le bras décide ensuite ce que cette intelligence fait de ce qu'elle a compris."
    ],
    pasDire: "Aucune de ces intelligences n'est au-dessus des autres. Un cognitif n'est pas plus intelligent qu'un affectif : il trie autre chose.",
    questions: [
      "Les terriens ont des tests qui mesurent l'intelligence avec un seul nombre. Ce que je décris ici ne rentre dans aucun. Est-ce mon modèle qui est faux, ou leur nombre qui est trop petit ?"
    ]
  });
  def("p-off", {
    titre: "Offensif",
    type: "pole",
    geste: "b",
    reglage: { o: null, d: null, b: "off" },
    focus: ["b"],
    definition: [
      "Le bras offensif existe par la compétence et l'impact. Il ne cherche pas d'abord à être aimé : il cherche à être respecté pour ce qu'il sait faire. Un désaccord ne l'inquiète pas, il le réveille.",
      "Dans la machine : quoi qu'il y ait dans le bloc-notes, il le sort et il tranche."
    ],
    pasDire: "Offensif ne veut pas dire agressif ni méchant : c'est un rapport franc à l'action et à la contradiction.",
    questions: [
      "Sa tolérance au choc est aussi son angle mort : il écrase parfois des sensibilités sans s'en apercevoir. Le sait-il après coup, ou jamais ?",
      "Est-ce que l'offensif cherche le conflit, ou est-ce qu'il ne le voit simplement pas comme un danger ?"
    ]
  });
  def("p-def", {
    titre: "Défensif",
    type: "pole",
    geste: "b",
    reglage: { o: null, d: null, b: "def" },
    focus: ["b"],
    definition: [
      "Le bras défensif construit sa solidité sur le lien, la confiance mutuelle et la paix du groupe. Préserver la relation compte plus que gagner une joute. Là où d'autres voient un débat, lui sent d'abord le risque de cassure.",
      "Dans la machine : avant de sortir quoi que ce soit du bloc-notes, il pèse ce que ça coûterait au lien. Souvent, il garde dedans."
    ],
    pasDire: "Défensif ne veut pas dire timide, faible ou soumis : il peut être très ferme dès qu'il protège les siens.",
    questions: [
      "Ce qu'il garde dedans pour acheter la paix, où va-t-il ? Mes terriens défensifs encaissent en silence, puis certains coupent tout d'un coup.",
      "Est-ce de la prudence ou une autre forme de courage ?"
    ]
  });
  def("p-cog", {
    titre: "Cognitif",
    type: "pole",
    geste: "d",
    reglage: { o: null, d: "cog", b: null },
    focus: ["d"],
    definition: [
      "Un filtre d'acier. Les doigts cognitifs laissent entrer les faits, l'utile, ce qui se vérifie. Ils mettent de côté le brouhaha émotionnel et les détails hors sujet pour garder la ligne droite. Pour ce terrien, l'efficacité et la cohérence passent avant le confort de l'échange.",
      "Dans ma réunion : il voit que Marc a coupé Julie. Il ne voit pas forcément que Julie est blessée."
    ],
    pasDire: "Cognitif ne mesure pas l'intelligence : c'est un filtre orienté vers les faits, pas un brevet de génie.",
    questions: [
      "Son angle mort, ce sont les signaux faibles : la fatigue d'un proche, la crise muette d'une équipe. Est-ce qu'il ne les capte pas, ou est-ce qu'il les capte et les classe comme du bruit ?"
    ]
  });
  def("p-aff", {
    titre: "Affectif",
    type: "pole",
    geste: "d",
    reglage: { o: null, d: "aff", b: null },
    focus: ["d"],
    definition: [
      "Un capteur grand ouvert. Avant même d'analyser un argument, les doigts affectifs laissent entrer l'atmosphère d'une pièce, les non-dits, la tension cachée entre deux phrases. Ce terrien sent très tôt quand quelque chose sonne juste ou sonne faux.",
      "Dans ma réunion : il voit que Julie est blessée. Il ne retient pas forcément ce qu'elle était en train de dire."
    ],
    pasDire: "Affectif ne veut pas dire irrationnel, naïf ou incapable de logique : son raisonnement part simplement d'une perception globale.",
    questions: [
      "Son filtre laisse tant passer qu'il sature vite dans le bruit. Un filtre peut-il se refermer un peu, ou seulement s'épuiser ?"
    ]
  });
  def("p-allo", {
    titre: "Allocentrique",
    type: "pole",
    geste: "o",
    reglage: { o: "allo", d: null, b: null },
    focus: ["o"],
    definition: [
      "Le projecteur allocentrique éclaire le dehors. La pensée de ce terrien prend appui sur les autres : une parole, un regard, un silence qui en dit long. Même quand il se tait, l'autre est déjà dans son équation, et son idée s'affine en temps réel au contact de l'échange.",
      "Dans ma réunion : ses trois cases se remplissent de la pièce. Sa propre idée peut se faire pousser dehors."
    ],
    pasDire: "Allocentrique ne veut pas dire bavard, superficiel ni incapable d'être seul.",
    questions: [
      "Privé d'écho extérieur, il tourne en rond et doute plus vite de son jugement. Le silence l'éteint-il, ou lui manque-t-il seulement un interlocuteur ?"
    ]
  });
  def("p-ego", {
    titre: "Égocentrique",
    type: "pole",
    geste: "o",
    reglage: { o: "ego", d: null, b: null },
    focus: ["o"],
    definition: [
      "Le projecteur égocentrique reste tourné vers le dedans. Ce terrien habite d'abord son laboratoire intérieur : il évalue les choses depuis son propre référentiel avant de les confronter au dehors. Quand il parle, ce n'est pas pour chercher son idée, c'est pour poser quelque chose de déjà charpenté.",
      "Dans ma réunion : son idée tient bon dans le bloc-notes. Julie qui va mal, il la verra après coup."
    ],
    pasDire: "Égocentrique ne veut pas dire égoïste, narcissique ni forcément silencieux : cela désigne seulement le point d'appui de la pensée.",
    questions: [
      "Il voit les autres après coup plutôt qu'en direct. Est-ce un retard, ou une autre façon de voir, plus lente et plus profonde ?"
    ]
  });
  const famille = (id, nom, o, d, b, termes, texte, tension, questions) => def(id, {
    titre: nom,
    type: "profil",
    reglage: { o, d, b },
    focus: ["o", "d", "b"],
    termes,
    definition: texte,
    tension,
    questions
  });
  famille("f-challenger", "Challenger", "allo", "cog", "off", ["t-animateur", "t-independant", "t-pratique"], [
    "Un moteur d'efficacité tourné vers le concret. Son filtre retient les faits utiles, son projecteur prend appui sur l'échange pour tester, débattre et ajuster, et son bras va droit à la confrontation pour faire prévaloir ce qui tient.",
    "Dans ma réunion, il a les mêmes trois cases que tout allocentrique, mais remplies de faits : Marc a coupé Julie, Julie n'a pas fini sa phrase, Tom ne suit plus. Et il le dit : « Stop. Julie, vas-y. »"
  ], "Perçu comme dur ou sec, il peut blesser sans le vouloir en balayant les états d'âme. Face à un blocage, il pousse plus fort sur les faits au lieu de vérifier ce qui coince chez les personnes en face.", [
    "Il respecte d'abord ceux qui tiennent parole dans l'action. Les autres, les voit-il seulement ?",
    "Il gagne le point, pas toujours l'allié. S'en aperçoit-il ?"
  ]);
  famille("f-emotif", "Émotif", "ego", "aff", "def", ["t-compassionnel", "t-fusionnel", "t-empirique"], [
    "Le sanctuaire intérieur. Son filtre laisse entrer les ambiances et les nuances, son projecteur les traite dans le silence de sa vie intérieure, et son bras évite les chocs gratuits pour préserver son équilibre et des liens vrais.",
    "Dans ma réunion, il sent que quelque chose s'est cassé, sans savoir exactement quoi. Il se retire en lui : ce n'est plus le moment de se livrer."
  ], "Les ambiances agressives, bruyantes ou purement comptables le saturent vite. Plutôt que d'entrer dans le bras de fer, il se retire complètement pour couper court au trop-plein.", [
    "Il touche juste dans les échanges calmes et profonds. Combien de terriens le croisent sans jamais voir ce qu'il porte ?"
  ]);
  famille("f-narcissique", "Narcissique", "ego", "cog", "off", ["t-promoteur", "t-excentre", "t-speculative"], [
    "L'ingénierie solitaire qui s'impose. Son projecteur reste sur son propre laboratoire, son filtre ne garde que les faits pour bâtir une architecture exigeante, et son bras redescend dans l'arène pour faire valoir sa solution sans demander la permission.",
    "Dans ma réunion : « Les chiffres sont clairs : on fait comme ça. » Il a calculé, il a raison sur le planning, et Julie n'est pas entrée dans son équation."
  ], "Il a du mal à entendre ce qui ne rentre pas dans son modèle et peut balayer les réactions sensibles des autres comme des détails parasites. S'il échoue, il accuse vite l'exécution extérieure.", [
    "Le nom de cette famille me gêne : les terriens y entendent un défaut. Ce que j'observe, c'est un projecteur tourné vers soi et une sortie franche, pas forcément de l'amour de soi."
  ]);
  famille("f-idealiste", "Idéaliste", "allo", "aff", "def", ["t-revelateur", "t-solidaire", "t-sociale"], [
    "La boussole éthique et relationnelle. Son projecteur est branché sur les autres, son filtre est perméable aux atmosphères et aux nuances, et son bras cherche à apaiser et réparer plutôt qu'à heurter. Il tire son élan du sens et de l'attention portée à chacun.",
    "Dans ma réunion, ses trois cases sont des ressentis : Marc est à bout, Julie est blessée, Tom est mal à l'aise. Il se tait et cherche le regard de Julie."
  ], "À force de prendre sur lui pour ne pas abîmer le lien, il peut absorber les tensions autour de lui jusqu'à la saturation. Face à la mauvaise foi, il encaisse fort avant de trouver la bonne limite.", [
    "Le plus facile à repérer quand il s'inquiète pour les autres… et le dernier à demander qu'on s'inquiète pour lui. Qui veille sur lui ?"
  ]);
  famille("f-tribal", "Tribal", "allo", "aff", "off", ["t-federateur", "t-autonome", "t-interpersonnelle"], [
    "La ferveur d'une meute. Son filtre capte les vibrations et les attentes en face de lui, son projecteur prend appui sur le contact direct, et son bras transforme cette lecture en force de persuasion. Il entraîne et soude son camp par l'élan plutôt que par des démonstrations froides.",
    "Dans ma réunion : « Hé ! On est une équipe, ici. Julie, on t'écoute. » Il a senti la cassure et il recolle le groupe à voix haute."
  ], "Son enthousiasme peut lui faire sous-estimer les contraintes matérielles. Et s'il se sent trahi par les siens, sa colère devient très personnelle et sans détour.", [
    "Ce qui l'anime à fond aujourd'hui peut changer demain si l'ambiance change. Est-ce de l'inconstance, ou une fidélité au groupe plus qu'aux idées ?"
  ]);
  famille("f-cartesien", "Cartésien", "ego", "cog", "def", ["t-regulateur", "t-dependant", "t-logique"], [
    "Le gardien de la forteresse logique. Son projecteur élabore sa lecture au calme, son filtre s'appuie sur la preuve, les mots explicites et l'enchaînement rigoureux, et son bras préserve son espace et ses liens loin des chocs frontaux. Ce qui est vérifié et dit clairement le sécurise.",
    "Dans ma réunion, il a son idée et les preuves qui la tiennent. Il parlera si on lui pose une question précise, sur un point qu'il maîtrise : il lui faut une place objective."
  ], "Face à un climat flou, émotionnel ou imprévisible, il peut se verrouiller dans son analyse : vérifier encore, accumuler les preuves, s'agripper au cadre pour garder prise.", [
    "Ce que les terriens prennent pour de la froideur est peut-être seulement de la prudence. Comment le savoir sans lui demander ?"
  ]);
  famille("f-creatif", "Créatif", "ego", "aff", "off", ["t-initiateur", "t-individualiste", "t-analogique"], [
    "L'étincelle de rupture. Son filtre capte les signaux subtils et l'atmosphère du monde, son projecteur s'isole pour faire mûrir une vision neuve loin des modes, et son bras la défend avec une assurance entière.",
    "Dans ma réunion : « Et si on oubliait ce planning ? J'ai une tout autre piste. » Ce qui se joue entre Marc et Julie lui a échappé : cette réunion l'étouffait."
  ], "Le sentiment d'être incompris ou enfermé dans des cases ridicules peut déclencher chez lui des coups d'éclat tranchants et un rejet sec d'une autorité qu'il juge médiocre.", [
    "Il bouscule les habitudes et supporte mal la routine. Qui, autour de lui, transforme ses étincelles en quelque chose qui dure ?"
  ]);
  famille("f-relationnel", "Relationnel", "allo", "cog", "def", ["t-coordinateur", "t-consensuel", "t-fonctionnelle"], [
    "La clarté concrète au service de l'entente. Son projecteur prend appui sur l'échange, son filtre s'appuie sur des faits solides, et son bras évite les ruptures brutales. Les repères nets lui servent justement à mettre tout le monde d'accord.",
    "Dans ma réunion, il a vu les faits : Marc a coupé Julie, Julie n'a pas fini sa phrase. Il se tait et prépare un repère clair : « On fait un tour de table ? Chacun finit sa phrase. »"
  ], "Pour ne pas fâcher, il lui arrive de retarder un recadrage nécessaire. Sous pression, il se replie sur le pratique et garde la tension relationnelle pour lui.", [
    "Il semble très à l'aise en groupe, mais il veille en permanence à ce que personne ne casse l'équilibre. Ce travail invisible, qui le remarque ?"
  ]);
  const terme = (id, nom, axe, famille2, texte, questions, pasDire) => {
    const f = C[famille2];
    def(id, { titre: nom, type: axe, famille: famille2, reglage: Object.assign({}, f.reglage), axe: C["a-" + axe].axe, focus: C["a-" + axe].axe, definition: texte, questions, pasDire });
  };
  terme("t-animateur", "Animateur", "role", "f-challenger", [
    "Offensif et faits : sa géométrie est une ligne droite. Face à un objectif, il ne théorise pas l'inconnu, il prend ce qui a fait ses preuves et avance.",
    "Allocentrique, il fait cette ligne droite avec le groupe : il met le collectif en mouvement par l'exemple et l'action directe, il dynamise le terrain et entraîne l'équipe vers le résultat immédiat."
  ], ["Il entraîne par l'exemple. Et quand le groupe ne suit pas son rythme, ralentit-il, ou part-il seul ?"]);
  terme("t-promoteur", "Promoteur", "role", "f-narcissique", [
    "Même ligne droite que l'Animateur : offensif et faits, on va au résultat par ce qui marche.",
    "Mais son projecteur reste sur son propre système. Le Promoteur porte sa méthode ou son projet comme un étendard et cherche à faire reconnaître la pertinence de son modèle pour atteindre le but."
  ], ["Promouvoir son modèle, est-ce le servir lui, ou servir le groupe avec l'outil qu'il croit le meilleur ? Vu de dehors, je n'arrive pas toujours à trancher."]);
  terme("t-federateur", "Fédérateur", "role", "f-tribal", [
    "Offensif et ressentis : au lieu d'une ligne droite, un faisceau de filaments qui explorent à l'instinct. On défriche, on teste, on réinvente la manière de faire.",
    "Allocentrique, il fait de cette exploration une aventure collective : il capte l'humeur ambiante et rassemble les énergies dispersées en un élan enthousiaste autour d'une idée nouvelle."
  ], ["Sa contagion est sa force. Que devient le groupe le jour où il part ?"]);
  terme("t-initiateur", "Initiateur", "role", "f-creatif", [
    "Les mêmes filaments que le Fédérateur : offensif et ressentis, il ouvre des chemins à l'instinct.",
    "Mais à l'écoute de son ressenti intérieur, l'Initiateur lance seul la première étincelle : il ose sortir des sentiers battus pour ouvrir une brèche que le groupe pourra ensuite explorer."
  ], ["Il ouvre la brèche et passe souvent à la suivante. Est-ce un rôle complet, ou la moitié d'un rôle qui attend son coéquipier ?"]);
  terme("t-coordinateur", "Coordinateur", "role", "f-relationnel", [
    "Défensif et faits : on inscrit le travail dans le marbre. On organise les étapes, on sécurise la qualité, on veille à ce que le chantier avance avec ordre et sans heurts.",
    "Allocentrique, le Coordinateur fait ce travail avec les personnes : il connaît les forces de chacun, distribue les tâches avec diplomatie et fait circuler l'information."
  ], ["Il connaît les habitudes de chacun comme un texte qu'il a relu cent fois. Est-ce de la mémoire, ou une forme d'attention que je ne sais pas encore nommer ?"]);
  terme("t-regulateur", "Régulateur", "role", "f-cartesien", [
    "Même marbre que le Coordinateur : défensif et faits, il veut un édifice qui tienne.",
    "Mais son projecteur est sur la cohérence interne du système : le Régulateur vérifie la conformité, corrige les écarts et garantit la fiabilité de l'ensemble. Le Coordinateur organise les personnes ; lui, il contrôle les règles."
  ], ["Les terriens le remercient rarement : quand il fait bien son travail, il ne se passe rien. Comment mesure-t-on une catastrophe évitée ?"]);
  terme("t-revelateur", "Révélateur", "role", "f-idealiste", [
    "Défensif et ressentis : ce duo s'intéresse d'abord au terrien qui vit le chantier, pas à sa mécanique. Il veille à l'épanouissement des personnes et interroge le sens de ce qu'on fait.",
    "Allocentrique, le Révélateur tourne ce miroir vers l'autre : par ses questions et son écoute, il aide chacun à voir ses propres talents et à trouver sa juste place."
  ], ["Il révèle les autres. Qui le révèle, lui ?"]);
  terme("t-compassionnel", "Compassionnel", "role", "f-emotif", [
    "Le même miroir que le Révélateur : défensif et ressentis, il prend soin des personnes plus que du chantier.",
    "Mais le miroir du Compassionnel est nourri par son propre vécu : il accueille la douleur ou le doute d'autrui en les reliant à ce qu'il a lui-même traversé."
  ], ["Comprendre l'autre à travers sa propre histoire, c'est profond, mais est-ce que ça ne risque pas de lui prêter une histoire qui n'est pas la sienne ?"]);
  terme("t-independant", "Indépendant", "adaptation", "f-challenger", [
    "Allocentrique et offensif : il s'intéresse à la dynamique du groupe, mais sous l'angle de l'action et de la compétence. Sa légitimité, il la prouve par les actes. Il s'implique pleinement tant qu'il garde sa liberté de mouvement.",
    "Avec le filtre des faits, il cherche à convaincre par des éléments tangibles. Un système indépendant fonctionne par lui-même, avec stabilité : il avance sans chercher à endoctriner personne."
  ], ["Convaincre plutôt que persuader : la différence se voit-elle dans ce qu'il dit, ou dans ce qu'il accepte d'entendre en retour ?"]);
  terme("t-autonome", "Autonome", "adaptation", "f-tribal", [
    "Même posture que l'Indépendant : allocentrique et offensif, il va vers le groupe et s'y affirme.",
    "Mais avec le filtre des ressentis, il persuade plutôt qu'il ne démontre. Un système autonome se fixe ses propres règles et entraîne la tribu dans son élan. Ce qui l'anime à fond aujourd'hui peut évoluer demain si l'ambiance ou l'enjeu collectif change."
  ], ["Il se fixe ses propres règles… et entraîne les autres dedans. Où finit l'autonomie, où commence l'influence ?"]);
  terme("t-consensuel", "Consensuel", "adaptation", "f-relationnel", [
    "Allocentrique et défensif : il observe les codes et la sensibilité des autres avant de prendre position, et ménage chacun pour éviter l'affrontement.",
    "Avec le filtre des faits, son consensus se bâtit autour d'un contrat, d'une règle ou d'un projet commun. Son empathie s'inscrit dans le temps : il mémorise les habitudes de chacun et repère un comportement qui détonne comme un mot faux dans un livre. Fidèle, il entretient ses liens dans la durée."
  ], ["S'adapter aux autres au point de devenir un caméléon : à quel moment le consensus coûte-t-il sa propre voix ?"]);
  terme("t-solidaire", "Solidaire", "adaptation", "f-idealiste", [
    "Même posture que le Consensuel : allocentrique et défensif, il s'ajuste aux autres pour garder tout le monde ensemble.",
    "Mais avec le filtre des ressentis, il est solidaire d'une personne dans la vérité de l'instant. Son empathie s'inscrit dans l'espace présent : en face-à-face, il perçoit les faux-semblants et ressent l'état de l'autre par résonance. Il change aussi d'atmosphère quand il change de lieu."
  ], ["Une empathie de l'instant : que reste-t-il du lien quand on n'est plus dans la même pièce ?"]);
  terme("t-excentre", "Excentré", "adaptation", "f-narcissique", [
    "Égocentrique et offensif : c'est la combinaison qui se plie le moins aux conventions sociales. Il garde son propre référentiel et affirme sa compétence sans craindre la friction. Aucune hypocrisie : si un sujet ne l'intéresse pas, il ne fera pas semblant.",
    "Avec le filtre des faits, il se place volontairement en marge du centre, observe et juge selon son propre système. Il n'intervient dans le collectif que lorsque ça rejoint son domaine ou ses intérêts."
  ], ["Être en marge du centre, est-ce une distance qu'il choisit, ou celle que le groupe lui laisse ?"]);
  terme("t-individualiste", "Individualiste", "adaptation", "f-creatif", [
    "Même posture que l'Excentré : égocentrique et offensif, sans faire semblant.",
    "Mais avec le filtre des ressentis, il fonctionne sans demi-mesure : si la flamme de l'intérêt est allumée, il s'engage avec une intensité flamboyante ; si elle s'éteint, il se retire aussitôt pour suivre son propre chemin."
  ], ["Les terriens entendent « égoïste » dans ce mot. Ce que je vois, c'est un engagement entier mais conditionnel. Faut-il un autre nom ?"]);
  terme("t-dependant", "Dépendant", "adaptation", "f-cartesien", [
    "Égocentrique et défensif : il ne s'impose pas et ne s'ajuste pas en direct sur les autres. Son mode d'adaptation, c'est d'être accepté par le groupe pour pouvoir ouvrir sa porte. Peu à l'aise dans le brouhaha, il choisit avec soin ses personnes et ses lieux.",
    "Avec le filtre des faits, il lui faut sentir qu'il a une place objective : des faits concrets, un cadre maîtrisé, quelques piliers fiables sur lesquels s'appuyer. Il ne porte pas de masque social : son comportement reste droit et authentique."
  ], ["Le mot « dépendant » me gêne : il fait penser à une faiblesse. Ce que je décris, c'est un besoin de piliers fiables avant d'avancer. Mes premières notes disaient aussi « authentique ». Lequel garder ?"], "Dépendant ne veut pas dire faible ni incapable d'être seul : il lui faut des repères sûrs, pas quelqu'un qui décide à sa place.");
  terme("t-fusionnel", "Fusionnel", "adaptation", "f-emotif", [
    "Même posture que le Dépendant : égocentrique et défensif, il lui faut être accepté pour ouvrir sa porte.",
    "Mais avec le filtre des ressentis, les faits ne suffisent pas : il doit être accepté pour ce qu'il est, sentir que le groupe vibre de la même énergie que lui. Il recherche l'intimité d'un lien d'exception où il se sent pleinement compris, sans avoir à se travestir pour plaire au plus grand nombre."
  ], ["Une place objective pour le Dépendant, une même énergie pour le Fusionnel : c'est moins concret, et je ne sais pas encore l'observer de dehors. À quoi voit-on qu'un groupe « vibre » ?"]);
  terme("t-pratique", "Pratique", "intelligence", "f-challenger", [
    "Allocentrique et faits : l'intelligence de terrain. Chaque information, chaque échange est aussitôt jugé à une seule question : à quoi ça sert, concrètement, pour avancer ?",
    "Avec le bras offensif, elle vise l'efficacité immédiate : elle saisit tout de suite le levier qui résout un problème matériel et donne un résultat."
  ], ["Les terriens appellent ça parfois « débrouillardise » et la mettent sous les diplômes. Je ne vois pas pourquoi."]);
  terme("t-fonctionnelle", "Fonctionnelle", "intelligence", "f-relationnel", [
    "La même intelligence de terrain que la Pratique : allocentrique et faits, elle juge chaque information à son utilité.",
    "Avec le bras défensif, elle comprend comment un ensemble humain et technique fonctionne : elle agence les compétences, les étapes et les accords pour que tout s'articule sans heurts."
  ], ["Elle voit le groupe comme une mécanique qui doit tourner rond. Est-ce que les terriens qui la portent se voient eux-mêmes comme une pièce de la mécanique ?"]);
  terme("t-speculative", "Spéculative", "intelligence", "f-narcissique", [
    "Égocentrique et faits : le laboratoire intérieur. L'esprit poursuit un but précis mais traite les données en circuit fermé, sans besoin de validation pendant qu'il réfléchit. Il bâtit un modèle cohérent et écarte ce qui ne s'y intègre pas.",
    "Avec le bras offensif, elle projette des hypothèses audacieuses, calcule plusieurs coups d'avance et construit des systèmes destinés à maîtriser un sujet."
  ], ["Plusieurs coups d'avance, c'est aussi plusieurs coups loin du terrain. Quand le réel contredit le modèle, qui a tort pour elle ?"]);
  terme("t-logique", "Logique", "intelligence", "f-cartesien", [
    "Le même laboratoire intérieur que la Spéculative : égocentrique et faits, un modèle bâti pierre après pierre.",
    "Avec le bras défensif, c'est une pensée analytique rigoureuse et prudente : elle vérifie la cohérence de chaque cause et de chaque effet pour éliminer toute faille ou contradiction."
  ], ["La Spéculative projette, la Logique vérifie. Peut-on être l'un sans l'autre longtemps ?"]);
  terme("t-interpersonnelle", "Interpersonnelle", "intelligence", "f-tribal", [
    "Allocentrique et ressentis : l'intelligence humaine. Elle comprend le monde à travers les personnes et capte les non-dits, les tensions ou les élans d'une pièce avant toute analyse.",
    "Avec le bras offensif, elle lit instantanément les rapports de force et les attentes d'un groupe pour trouver les mots qui touchent, persuader et entraîner l'adhésion."
  ], ["Lire un groupe pour l'entraîner : la frontière avec la manipulation tient-elle à l'intelligence, ou seulement à l'intention ?"]);
  terme("t-sociale", "Sociale", "intelligence", "f-idealiste", [
    "La même intelligence humaine que l'Interpersonnelle : allocentrique et ressentis, elle lit les personnes avant les dossiers.",
    "Avec le bras défensif, c'est une réceptivité fine qui décode la vérité émotionnelle derrière les apparences pour créer un espace d'écoute sûr et révéler le potentiel de chacun."
  ], ["L'Interpersonnelle mobilise le groupe, la Sociale le comprend. Laquelle des deux les terriens appellent-ils « intelligence sociale » ? Ils mélangent souvent."]);
  terme("t-analogique", "Analogique", "intelligence", "f-creatif", [
    "Égocentrique et ressentis : l'instinct intérieur. Une idée n'a de valeur que si elle résonne au-dedans ; ce terrien comprend les choses d'un bloc, par fulgurances ou par empreintes sensibles.",
    "Avec le bras offensif, elle relie par éclairs des domaines éloignés, fonctionne par images et métaphores, et projette des visions originales qui bousculent les cadres."
  ], ["Elle pense par images. Comment explique-t-elle à un Logique ce qu'elle a vu, sans perdre l'image en route ?"]);
  terme("t-empirique", "Empirique", "intelligence", "f-emotif", [
    "Le même instinct intérieur que l'Analogique : égocentrique et ressentis, par résonance.",
    "Avec le bras défensif, c'est une connaissance enracinée dans l'épreuve et le vécu : elle comprend les êtres et les situations en les faisant résonner avec la mémoire de ses propres expériences."
  ], ["Une intelligence qui grandit avec ce qu'on a traversé. Un terrien jeune peut-il l'avoir déjà, ou faut-il avoir vécu ?"]);
  const tableau = [
    ["f-challenger", "p-off", "p-cog", "p-allo", "t-animateur", "t-independant", "t-pratique"],
    ["f-emotif", "p-def", "p-aff", "p-ego", "t-compassionnel", "t-fusionnel", "t-empirique"],
    ["f-narcissique", "p-off", "p-cog", "p-ego", "t-promoteur", "t-excentre", "t-speculative"],
    ["f-idealiste", "p-def", "p-aff", "p-allo", "t-revelateur", "t-solidaire", "t-sociale"],
    ["f-tribal", "p-off", "p-aff", "p-allo", "t-federateur", "t-autonome", "t-interpersonnelle"],
    ["f-cartesien", "p-def", "p-cog", "p-ego", "t-regulateur", "t-dependant", "t-logique"],
    ["f-creatif", "p-off", "p-aff", "p-ego", "t-initiateur", "t-individualiste", "t-analogique"],
    ["f-relationnel", "p-def", "p-cog", "p-allo", "t-coordinateur", "t-consensuel", "t-fonctionnelle"]
  ];
  const entetes = [
    ["profil", "Profil"],
    ["g-bras", "Bras"],
    ["g-doigt", "Doigt"],
    ["g-oreille", "Oreille"],
    ["a-role", "Rôle dans le groupe / société", "bras + doigts"],
    ["a-adaptation", "Adaptation aux autres", "oreille + bras"],
    ["a-intelligence", "Type d'intelligence", "oreille + doigts"]
  ];
  return { concepts: C, tableau, entetes };
})();
