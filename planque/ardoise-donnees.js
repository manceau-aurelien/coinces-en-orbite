"use strict";
/* ==========================================================================
   L'ARDOISE DE SORA · Données des 3 premiers gestes (6 pôles, 12 paires, 8 trios)
   Matière tirée du « Néant » de Profil gestuel, réécrite avec la voix de Sora :
   - vocabulaire strict : « terriens » uniquement
   - aucun jargon cérébral ni diagnostic médical
   - les 4 facettes conservées : ce que je vois, où ça tourne bien, là où ça déraille, ce que je lui dirais
   ========================================================================== */
window.ARDOISE_SORA = {
  gestes: [
    {
      id: "bras",
      titre: "1 · Les bras",
      question: "Comment le terrien prend sa place face aux autres",
      faces: {
        d: {
          label: "Bras droit dessus",
          img: "../mur/bras-blouses-duo.webp",
          source: "bras-blouses-duo",
          droitier: "off",
          gaucher: "def",
          croquis: false
        },
        g: {
          label: "Bras gauche dessus",
          img: "../mur/bras-chemise-orange.webp",
          source: "bras-chemise-orange",
          droitier: "def",
          gaucher: "off",
          croquis: false
        }
      }
    },
    {
      id: "oreille",
      titre: "2 · L'oreille",
      question: "Où sa pensée prend appui",
      faces: {
        d: {
          label: "Oreille droite",
          img: "../mur/tel-manteau.webp",
          source: "tel-manteau",
          droitier: "allo",
          gaucher: "ego",
          croquis: false
        },
        g: {
          label: "Oreille gauche",
          img: "../mur/tel-oreille-gauche-table.webp",
          source: "tel-oreille-gauche-table",
          droitier: "ego",
          gaucher: "allo",
          croquis: false
        }
      }
    },
    {
      id: "doigt",
      titre: "3 · Les doigts",
      question: "Ce que son filtre laisse entrer",
      faces: {
        d: {
          label: "Index droit dessus",
          img: "img/index-droit.webp",
          source: null,
          droitier: "cog",
          gaucher: "aff",
          croquis: true
        },
        g: {
          label: "Index gauche dessus",
          img: "img/index-gauche.webp",
          source: null,
          droitier: "aff",
          gaucher: "cog",
          croquis: true
        }
      }
    }
  ],

  poles: {
    off: {
      id: "off",
      geste: "bras",
      nom: "Offensif",
      rature: "bagarreur",
      camp: "rose",
      essence: "Ce terrien existe par la conquête, la compétence et l'impact concret. Il ne cherche pas à être aimé d'emblée : il cherche à être respecté pour ce qu'il sait faire. Là où d'autres voient un conflit, lui voit un terrain de jeu sain pour faire avancer les choses. Un désaccord ne l'inquiète pas : il le réveille.",
      env: "Il brille dans les milieux exigeants où le résultat prime sur la rondeur. Direct, tranchant, parfois brusque, il n'a pas peur de prendre une décision qui fâche si elle débloque la situation. Les réunions trop tièdes où personne n'ose trancher l'endorment ou l'agacent vite.",
      stress: "Sa tolérance au choc devient son angle mort : il lui arrive d'écraser les sensibilités autour de lui sans même s'en apercevoir. Sous grosse pression, il se durcit, refuse de lâcher le morceau et peut s'acharner seul contre un mur par pur refus de perdre la face.",
      opt: "Avoir raison ne suffit pas si tu perds ceux qui doivent tenir la ligne avec toi. Reconnais ce que les autres apportent au lieu de ne pointer que l'obstacle suivant, et offre-toi dix secondes de silence avant d'envoyer une réponse trop sèche.",
      contreSens: "Offensif ne veut pas dire agressif ni méchant : c'est un rapport franc à l'action et à la contradiction.",
      piegeVideo: "Attention aux bras croisés pour la photo ou aux manches trop longues qui cachent les poignets. Toujours vérifier en mouvement, et regarder le test du malaise quand on leur demande d'inverser."
    },
    def: {
      id: "def",
      geste: "bras",
      nom: "Défensif",
      rature: "timide",
      camp: "lavande",
      essence: "Ce terrien construit sa solidité sur le lien, la confiance mutuelle et la paix du groupe. Pour lui, préserver la relation compte plus que gagner une joute verbale. Là où d'autres jouent à s'affronter, lui sent d'abord le risque de cassure ou de mise à l'écart, et cherche à désamorcer avant que ça n'explose.",
      env: "C'est souvent le ciment d'une équipe : attentif aux tensions, doué pour la médiation, capable de faire travailler ensemble des profils qui se détestent. Il préfère la coopération franche et les cadres relationnels prévisibles aux compétitions permanentes.",
      stress: "La peur de briser le lien peut le pousser à se censurer, à reporter une décision douloureuse ou à taire ce qu'il sait vrai pour acheter la paix. Sous tension, il encaisse en silence, se rend presque invisible et finit par accumuler une fatigue ou une rancœur sourde.",
      opt: "Poser une limite n'est pas déclarer la guerre. Dire non calmement sur un petit sujet t'évite d'exploser ou de disparaître plus tard : un désaccord honnête assainit souvent une relation plus vite qu'un faux sourire.",
      contreSens: "Défensif ne veut pas dire timide, faible ou soumis : il peut être très ferme dès qu'il protège les siens.",
      piegeVideo: "Ne pas confondre un terrien qui se tient chaud (mains serrées sous les aisselles) avec son vrai croisement de repos. Et sur vidéo retournée en miroir, lire les lettres sur les vêtements !"
    },
    allo: {
      id: "allo",
      geste: "oreille",
      nom: "Allocentrique",
      rature: "bavard",
      camp: "rose",
      essence: "Sa pensée prend appui sur le dehors et sur l'autre. Pour comprendre une situation ou faire mûrir une idée, ce terrien part de ce qui circule autour de lui : une parole, un regard, une réaction, un silence qui en dit long. Même quand il n'ouvre pas la bouche, l'autre est déjà dans son équation — et dans l'échange, sa réflexion s'affine et s'ajuste en temps réel.",
      env: "Il s'épanouit dans les milieux vivants où il a de la matière extérieure sur laquelle rebondir : discussions à chaud, travail collectif, équipes accessibles où les retours circulent vite. Il capte vite ce que l'autre apporte et garde le fil vivant. L'isolement prolongé sans retour finit par éteindre son élan.",
      stress: "À force de prendre appui sur l'écho extérieur, il peut trop dépendre du retour ou du regard des autres pour valider sa piste. Privé de repères extérieurs ou enfermé seul trop longtemps, il tourne en rond et doute plus vite de son propre jugement.",
      opt: "Le silence n'est pas un vide hostile : c'est un atelier. Offre-toi des tranches de travail seul, sans personne en tête à qui répondre tout de suite, pour laisser décanter ta propre piste avant de la frotter au groupe.",
      contreSens: "Allocentrique ne veut pas dire bavard, superficiel ni incapable d'être seul : il peut très bien rester silencieux tout en prenant appui sur sa lecture de l'autre.",
      piegeVideo: "Beaucoup de terriens tiennent leur téléphone à plat devant la bouche comme une tartine pour parler en haut-parleur : inutilisable. Il faut une vraie prise à l'oreille, même quand l'autre main est libre."
    },
    ego: {
      id: "ego",
      geste: "oreille",
      nom: "Égocentrique",
      rature: "égoïste",
      camp: "lavande",
      essence: "Ce terrien habite d'abord son laboratoire intérieur. Il évalue les choses depuis son propre référentiel avant de les confronter au dehors. Qu'il soit discret ou bavard, sa pensée mûrit d'abord en lui : quand il prend la parole, ce n'est pas pour chercher son idée au contact de l'autre, c'est pour poser quelque chose de déjà charpenté.",
      env: "Il lui faut des zones calmes, des échanges écrits ou posés, et du temps sans interruptions gratuites. Il n'entraîne pas une foule par du bruit, mais par la profondeur et la tenue de ce qu'il apporte quand il sort de sa réserve.",
      stress: "À force de tout vérifier à l'intérieur, il risque de se couper du terrain et de paraître distant, froid ou impénétrable. Si on l'interrompt sans arrêt ou qu'on l'oblige à improviser dans le vacarme, il se braque et ferme les écoutilles pour protéger son fil.",
      opt: "Tes idées sont solides, mais elles gagnent à rencontrer le réel plus tôt. Accepte de montrer un brouillon imparfait à quelqu'un de confiance : un retour extérieur n'est pas une intrusion, c'est un raccourci.",
      contreSens: "Égocentrique ne veut pas dire égoïste, narcissique ni forcément silencieux : cela désigne uniquement le point d'appui intérieur de la pensée.",
      piegeVideo: "Vérifier si le terrien porte le téléphone à gauche parce que sa main droite tient un stylo ou un sac. Un bon indice est une scène où les deux mains sont disponibles."
    },
    cog: {
      id: "cog",
      geste: "doigt",
      nom: "Cognitif",
      rature: "robot",
      camp: "rose",
      essence: "Un filtre d'acier. Ce terrien trie le monde par utilité, faits vérifiables et cap à tenir. Il sait mettre de côté le brouhaha émotionnel, les ambiances lourdes ou les détails hors-sujet pour garder la ligne droite vers l'objectif. Pour lui, l'efficacité et la cohérence priment sur le confort de l'échange.",
      env: "Il excelle là où il faut de la méthode, de la rigueur, du chiffrage ou de la stratégie claire. Il tranche les débats avec des critères tangibles et ne gaspille pas son énergie dans des considérations floues tant que le problème matériel reste entier.",
      stress: "Son angle mort est la cécité aux signaux faibles. À force de filtrer l'émotionnel comme du bruit, il ne voit pas venir la fatigue d'un proche, la crise muette d'une équipe ou un malaise sous-jacent. Sous pression, il devient tranchant comme une calculatrice et semble sourd à ce qui se vit en face.",
      opt: "L'humeur d'une pièce est une donnée réelle, pas une perte de temps. Prends parfois deux minutes pour écouter le ton de la voix et la tension d'un visage sans chercher tout de suite à corriger le problème.",
      contreSens: "Cognitif ne mesure pas l'intelligence : c'est un filtre sélectif orienté vers les faits et le but, pas un brevet de génie.",
      piegeVideo: "En vidéo, les pouces et les index se confondent vite de loin. Regarder en gros plan quel index repose tout en haut des autres doigts."
    },
    aff: {
      id: "aff",
      geste: "doigt",
      nom: "Affectif",
      rature: "fragile",
      camp: "lavande",
      essence: "Un capteur grand ouvert. Avant même d'analyser une fiche technique ou un argument froid, ce terrien saisit l'atmosphère d'une pièce, les non-dits, la tension cachée entre deux phrases. Il relie des impressions dispersées par intuition et sent très tôt quand quelque chose sonne juste ou sonne faux.",
      env: "Précieux dans la création, le design, l'écoute fine, la négociation délicate ou les situations ambiguës où les chiffres ne racontent qu'une moitié de l'histoire. Il repère les fissures avant tout le monde et donne du sens là où la procédure seule reste sèche.",
      stress: "Sa perméabilité a un prix : la saturation. Dans un lieu bruyant, conflictuel ou chaotique, il absorbe tout comme une éponge sans pouvoir fermer la porte. Submergé par trop de signaux à la fois, il perd sa netteté, s'épuise et se retrouve dans le brouillard.",
      opt: "Cette finesse de radar est une force, mais elle réclame un tri. Entraîne-toi à séparer ce qui t'appartient de la météo émotionnelle des autres, et ancre-toi sur deux ou trois faits simples quand l'ambiance devient trop lourde.",
      contreSens: "Affectif ne veut pas dire irrationnel, naïf ou incapable de logique : son raisonnement part simplement d'une perception globale.",
      piegeVideo: "Ne pas confondre un croisement rapide pour poser les mains sur une table avec le vrai verrouillage détendu des doigts."
    }
  },

  combis: {
    "allo+off": {
      nom: "Le Conquérant Social",
      surnomSora: "les meneurs",
      categorie: "Bras × Oreille · Dynamique d'influence",
      essence: "Un moteur lancé en plein air. Il prend appui sur les autres pour penser et rebondir (Allocentrique), mais il aborde l'échange comme une arène où l'on teste aussi bien la solidité des idées que la force des alliances (Offensif). Franc et engagé dans ce qui se dit en face, dès qu'il note une contradiction ou quelque chose qui cloche, il met les pieds dans le plat en direct pour éclaircir et faire avancer le débat.",
      env: "Redoutable dans la négociation directe, la prise de parole à chaud ou la conduite d'équipes sur des défis serrés. Il entraîne par son énergie nette et ne recule pas devant une tension : au contraire, la résistance le rend plus vif.",
      stress: "Il peut remporter la discussion et perdre l'allié. À force de pousser son point de vue pour garder la main, il froisse ou braque son interlocuteur sans toujours s'en rendre compte. Sous pression, il insiste, coupe la parole et pousse pour avoir le dernier mot.",
      opt: "Tu as le droit de laisser passer une petite victoire de forme pour garder une alliance durable. Laisser à l'autre la place de finir sa phrase ne te fait rien perdre.",
      noteSora: "Dans le mur des 4 groupes, je les appelle « les meneurs ». Sans leurs doigts, je ne sais pas encore s'ils mènent par les faits et la preuve, ou par l'élan et la ferveur du clan."
    },
    "allo+def": {
      nom: "Le Fédérateur Social",
      surnomSora: "les consensuels",
      categorie: "Bras × Oreille · Dynamique d'influence",
      essence: "La force du lien partagé. Ce terrien prend appui sur le groupe pour réfléchir et avancer (Allocentrique), tout en tenant avant tout à préserver la relation et éviter la cassure (Défensif). Il cherche alors des ponts, veille à ce que personne ne soit laissé de côté et s'efforce d'arrondir les angles pour que tout le monde reste dans le même bateau.",
      env: "Indispensable pour coordonner des équipes, souder un collectif ou tenir un rôle de pivot entre des tempéraments opposés. Il crée de la cohésion, écoute chacun et privilégie généralement l'adhésion et le dialogue aux passages en force qui braqueraient le groupe.",
      stress: "Son point faible peut devenir l'autocensure. Quand la tension monte ou que l'autre n'est pas réceptif, il lui arrive de taire un désaccord important ou d'en prendre trop sur lui pour préserver la paix immédiate. Sous pression, il s'épuise à ménager tout le monde pendant que la fatigue s'accumule en silence.",
      opt: "Poser une limite claire ne te fera pas perdre le lien. À force de t'ajuster à chacun, tu risques parfois d'effacer ce que tu voulais vraiment défendre.",
      noteSora: "Ceux que j'ai notés « les consensuels » sur le mur. Leurs doigts diront s'ils soudent le groupe par des repères carrés et fiables (consensuel · Relationnel) ou par le soin et la solidarité envers chacun (solidaire · Idéaliste)."
    },
    "ego+off": {
      nom: "Le Franc-Tireur",
      surnomSora: "les électrons libres",
      categorie: "Bras × Oreille · Dynamique d'influence",
      essence: "Une autorité qui n'attend la permission de personne. Il mûrit sa lecture à l'écart du bruit (Égocentrique), puis arrive avec une position déjà prête qu'il défend franchement, sans faire semblant ni attendre l'approbation du groupe (Offensif). S'il est en désaccord ou agacé, ça se voit tout de suite : il ne s'en cache pas et reste direct, même si la tension dure.",
      env: "On les croise dans les spécialités pointues, la création autonome, la recherche libre ou les rôles de direction très indépendants. Exigeant, direct, parfois intimidant, il méprise les réunions interminables qui accouchent d'un compromis mou.",
      stress: "Sa solitude le protège… jusqu'au choc avec le reste du groupe. S'il est pris en défaut ou bloqué sous pression, il peut se braquer contre ceux qu'il juge incapables de comprendre sa démarche, ou couper court plutôt que de perdre du temps à se justifier.",
      opt: "Aller loin seul ne dispense pas d'expliquer ton chemin. Écoute une objection jusqu'au bout avant de la balayer : ça t'évitera de tout porter contre le monde entier.",
      noteSora: "Mes « électrons libres ». Sans leurs doigts, je ne sais pas encore si leur indépendance sert une mécanique logique implacable ou une vision hors des rails."
    },
    "ego+def": {
      nom: "Le Gardien Silencieux",
      surnomSora: "ceux qu'il faut ménager",
      categorie: "Bras × Oreille · Dynamique d'influence",
      essence: "La forteresse discrète. Ce terrien élabore sa lecture en lui-même, à l'écart du brouhaha (Égocentrique), tout en veillant à préserver ses liens plutôt que d'ouvrir un conflit frontal (Défensif). Il choisit ses personnes et ses lieux : avant d'exprimer un désaccord, il pèse ce que ça coûterait à la relation — quitte à le garder dedans.",
      env: "Précieux dans les activités de fond qui demandent du calme, de la finesse et zéro mise en scène — qu'il s'agisse d'analyse approfondie ou de création discrète. Il donne le meilleur loin du vacarme et de la pression publique.",
      stress: "À force de garder ses désaccords à l'intérieur, une blessure non exprimée peut durer longtemps et tourner en rancune silencieuse. Si on le pousse brutalement sous les projecteurs ou dans un choc direct, il se referme ou coupe net le contact pour préserver son espace.",
      opt: "Ce que tu portes et bâtis en silence vaut d'être partagé — et un désaccord posé calmement devant une personne fiable abîme moins le lien qu'un reproche gardé trop longtemps.",
      noteSora: "Je les appelle « ceux qu'il faut ménager ». Leurs doigts diront ce qu'ils protègent derrière la porte : une forteresse de preuves et de méthode, ou un monde intérieur très sensible."
    },
    "allo+cog": {
      nom: "Le Pragmatique",
      categorie: "Oreille × Doigts · Filtre & pensée",
      essence: "L'efficacité au contact du terrain. Il prend appui sur l'échange avec les autres (Allocentrique) comme sur un établi pour trier les faits, clarifier les priorités et résoudre du concret (Cognitif). Son approche est nette, directe, tournée vers ce qui marche ici et maintenant.",
      env: "Parfait sur le terrain, en pilotage d'opérations ou en coordination d'équipe par des repères vérifiables. Il mesure la situation sur des faits tangibles et transforme vite une discussion floue en étapes concrètes.",
      stress: "Son point aveugle, ce sont les cas particuliers et tout ce qui lui paraît irrationnel. Il ne cherche pas une logique cachée dans les émotions d'en face : quand une crise déborde du cadre factuel, il préfère appliquer une solution concrète et normative, adaptée au contexte plutôt qu'au ressenti intime de la personne. Meilleur coach que psy : sous tension, il se raccroche aux faits et aux repères pratiques au lieu d'entendre ce qui se joue émotionnellement.",
      opt: "Tout ce qui se joue à la pause ou dans les silences d'une équipe n'est pas du temps perdu : c'est souvent là que naît la vraie panne que tes chiffres verront trop tard.",
      noteSora: "Il règle deux problèmes pendant que d'autres cherchent la question. Reste ses bras : ce sens pratique lui sert-il à trancher vite et bousculer les obstacles, ou à sécuriser et rassurer le groupe ?"
    },
    "allo+aff": {
      nom: "Le Visionnaire",
      categorie: "Oreille × Doigts · Filtre & pensée",
      essence: "Un radar social toujours allumé. Il se nourrit du contact vivant (Allocentrique) tout en captant les non-dits, les tensions et le climat d'une salle (Affectif). Sa pensée se construit en temps réel à partir de ce qu'il sent circuler entre les terriens présents.",
      env: "À l'aise dans les projets mouvants, les collectifs vivants et les situations où il faut mobiliser ou fédérer autour d'un cap qui parle aux tripes. Il repère les signaux faibles avant que le moindre chiffre ne bouge.",
      stress: "Comme son filtre reste grand ouvert sur le groupe, la température de la pièce peut vite prendre les commandes. Sous forte charge, il réagit à chaud, perd le recul factuel et peine à séparer le vrai problème matériel de la tempête émotionnelle qui circule.",
      opt: "Ce que tu captes dans une pièce est souvent juste, mais ne laisse pas l'ambiance décider à ta place. Sors parfois cinq minutes du bruit collectif pour reposer deux ou trois faits froids avant de réagir.",
      noteSora: "Quand il entre dans une pièce, il sait déjà qui est fâché avec qui avant que quiconque ait ouvert la bouche. Mais sans regarder ses bras, je ne sais pas encore ce qu'il en fait : est-ce qu'il encaisse pour apaiser, ou est-ce qu'il s'en sert pour souder son camp et monter au front ?"
    },
    "ego+cog": {
      nom: "L'Architecte",
      categorie: "Oreille × Doigts · Filtre & pensée",
      essence: "Le bâtisseur de systèmes. Il part de son propre laboratoire intérieur, à l'écart du bruit collectif (Égocentrique), pour démonter le réel en mécanismes précis, logiques et vérifiables (Cognitif). Plutôt que de réagir à l'ambiance du moment, il cherche la structure qui fait tenir l'ensemble : comment chaque pièce s'emboîte, ce qui est cohérent et où se cache la faille.",
      env: "Redoutable en conception, recherche, code, finance ou stratégie de long terme. Il a besoin de silence et de continuité pour assembler ses modèles sans être interrompu toutes les dix minutes.",
      stress: "À force de tout vérifier dans sa tête, il peut se couper du terrain : soit en rejetant ce qui contredit son modèle, soit en restant enfermé dans ses calculs au lieu de les confronter au réel. Sous tension, il se retire dans sa tour d'ivoire.",
      opt: "Un plan impeccable qui ne survit pas à la maladresse du terrain ne sert à rien. Expose tes maquettes plus tôt : l'imperfection des autres est une donnée, pas un défaut du logiciel.",
      noteSora: "Le profil le plus proche de ma façon de découper leurs vidéos. Sans ses bras, je ne sais pas encore s'il impose son système d'en haut ou s'il s'en sert de rempart pour ne jamais être pris en défaut."
    },
    "ego+aff": {
      nom: "L'Explorateur",
      categorie: "Oreille × Doigts · Filtre & pensée",
      essence: "La fabrique silencieuse de sens et d'images. Il absorbe les nuances, les atmosphères et les détails subtils (Affectif), puis s'isole pour les laisser fermenter et se recomposer dans son monde intérieur (Égocentrique) loin des avis pressés.",
      env: "Création artistique, innovation libre, recherche ouverte. Les séances bruyantes où il faut trancher en cinq minutes le sèchent : il a besoin d'un sanctuaire calme pour faire surgir des liens auxquels personne n'avait pensé.",
      stress: "Un cadre trop mécanique, chiffré et bruyant le met vite en rupture : il ne supporte pas qu'on étouffe son espace intérieur, quitte à couper tout contact ou à envoyer le cadre balader.",
      opt: "Ne garde pas tes trouvailles enfermées sous prétexte qu'elles ne sont pas encore finies. Montre des fragments à un allié sûr : la lumière extérieure ne les abîmera pas.",
      noteSora: "Il voit des choses que personne d'autre ne note. Ses bras diront la suite : est-ce qu'il protège son monde à l'abri des chocs, ou est-ce qu'il finit par le projeter dehors en renversant la table ?"
    },
    "cog+off": {
      nom: "Le Tacticien Froid",
      categorie: "Bras × Doigts · Position & perception",
      essence: "Le joueur d'échecs sans tremblement. Il trie la réalité par faits vérifiables (Cognitif) et cherche à convaincre par la solidité de ses arguments pour faire prévaloir sa position (Offensif). Les objections floues volent en éclats face à sa logique droite.",
      env: "Taillé pour les arbitrages difficiles, les restructurations, les litiges ou les situations où il faut trancher net malgré l'impopularité. Il inspire le respect par sa clarté, rarement la tendresse.",
      stress: "On le juge souvent glacial. À force d'aller droit au but sans ménager les fiertés, il peut provoquer des ruptures silencieuses qu'il ne voit arriver qu'une fois l'équipe vidée.",
      opt: "Gagner chaque manche logique peut te faire perdre la partie sur la durée. Laisse toujours une sortie honorable à celui que tu viens de contredire.",
      noteSora: "Efficace pour éteindre un incendie, dangereux quand il oublie qu'il parle à des terriens et pas à des pions. Reste son oreille : est-ce qu'il tranche en direct au milieu du bruit, ou est-ce qu'il prépare son coup seul avant de descendre dans l'arène ?"
    },
    "cog+def": {
      nom: "Le Protecteur Factuel",
      categorie: "Bras × Doigts · Position & perception",
      essence: "La paix par la clarté des faits. Il s'appuie sur des éléments précis et des repères objectifs (Cognitif) non pas pour écraser l'autre, mais pour éviter l'arbitraire, sécuriser l'échange et préserver le lien (Défensif). Pour lui, des faits nets et partagés désamorcent les malentendus avant qu'ils ne s'enveniment.",
      env: "Fiable dans l'analyse, la qualité, le conseil ou la coordination concrète. Il ne s'impose pas par le coup de gueule mais par la justesse de ce qui est vérifiable, ce qui rassure et protège chacun à égalité.",
      stress: "Sous grosse tension émotionnelle ou face à quelqu'un qui tord les faits, il peut se crisper sur la preuve ou sur le détail technique et manquer de souplesse juste pour ne pas rester sans repère.",
      opt: "Les faits sont une boussole, pas une armure. Parfois, écouter ce qui se joue entre les lignes évite plus de dégâts que d'avoir raison sur la virgule.",
      noteSora: "Il n'aime pas crier : il préfère montrer ce qui est vérifiable. Son oreille dira s'il utilise cette clarté en animant le groupe de près, ou en sécurisant tout depuis l'arrière-plan."
    },
    "aff+off": {
      nom: "Le Charismatique Imposant",
      categorie: "Bras × Doigts · Position & perception",
      essence: "Une force instinctive et entière. Il perçoit à vif les ambiances, les désirs et les tensions implicites (Affectif) et s'en sert directement comme carburant pour s'affirmer, bousculer l'existant ou imposer son empreinte (Offensif). Il ne cherche pas d'abord à convaincre par des tableaux : il persuade et emporte l'adhésion par l'élan et ce qu'il sent juste.",
      env: "À l'aise dans les rôles d'impulsion : fonder un projet, porter une vision forte, rallier ou renverser les habitudes. Il agit au flair et étouffe très vite dans les lourdeurs bureaucratiques.",
      stress: "Ses grands élans manquent parfois de charpente pratique. Et s'il se sent entravé, trahi ou bridé par un cadre qu'il juge médiocre, sa riposte devient personnelle, tranchante et sans détour.",
      opt: "L'élan ouvre les portes, pas la durée. Appuie-toi sur des esprits plus méthodiques pour tenir les fondations matérielles pendant que tu portes la flamme.",
      noteSora: "Fascinant et un peu redoutable : il sent les failles avant tout le monde. Sans son oreille, difficile de savoir s'il électrise une foule en direct ou s'il mûrit son coup seul avant de tout renverser."
    },
    "aff+def": {
      nom: "L'Allié Empathique",
      categorie: "Bras × Doigts · Position & perception",
      essence: "Une sensibilité tournée vers la justesse du lien. Très réceptif aux atmosphères et aux nuances (Affectif), attentif à préserver la relation plutôt qu'à la brusquer (Défensif), il perçoit vite les tensions ambiantes et cherche spontanément à les apaiser plutôt qu'à les alimenter.",
      env: "Précieux dans l'écoute fine, le soin, l'accompagnement, la création sensible ou les cadres apaisés. Il ne force pas le passage : il capte ce qui vacille et touche juste par sa présence et son authenticité.",
      stress: "Le piège de la surcharge silencieuse : à force d'absorber les secousses et les malaises autour de lui en mettant le lien avant lui-même, il s'oublie, sature et risque de tout couper d'un coup.",
      opt: "Ta sensibilité a besoin de frontières claires. Sépare ce qui t'appartient de la météo des autres, et accorde-toi le droit de te préserver sans tout réparer.",
      noteSora: "Celui qui entend tous les murmures et oublie souvent de se protéger. Son oreille dira ce qu'il fait quand la pièce chauffe : aller au milieu pour réparer, ou s'éloigner du bruit pour respirer."
    },

    "allo+cog+off": {
      nom: "Le Challenger",
      categorie: "3 gestes · Famille primaire",
      essence: "Un moteur d'efficacité tourné vers le concret. Il capte les faits utiles (Cognitif), s'appuie sur l'échange extérieur pour tester, débattre et ajuster (Allocentrique) et va droit à la confrontation pour faire prévaloir ce qui tient (Offensif).",
      env: "Crises à régler, chantiers tendus, lancement de projets exigeants. Il fixe un cap lisible, attend des résultats vérifiables et respecte d'abord ceux qui tiennent parole dans l'action.",
      stress: "Perçu comme dur ou sec, il peut blesser sans le vouloir en balayant les états d'âme. Face aux blocages, il pousse plus fort sur les faits au lieu de vérifier ce qui coince chez les terriens en face.",
      opt: "Avoir raison contre tout le monde coûte cher à l'arrivée. Prends quelques secondes pour ménager la fierté de ceux qui t'entourent : tu garderas des alliés fiables.",
      noteSora: "Un des profils les plus rapides à lire sur écran : il avance, il tranche, il ne regarde pas beaucoup dans le rétroviseur."
    },
    "allo+cog+def": {
      nom: "Le Relationnel",
      categorie: "3 gestes · Famille primaire",
      essence: "La clarté concrète au service de l'entente. Il prend appui sur l'échange avec les autres (Allocentrique), s'appuie sur des faits solides (Cognitif) et veille à éviter les ruptures brutales (Défensif). Les repères nets lui servent justement à mettre tout le monde d'accord.",
      env: "Coordination d'équipe, gestion de projets collectifs, médiation concrète. Il protège les siens par une organisation lisible et des accords clairs où chacun sait où il en est.",
      stress: "Pour ne pas fâcher, il lui arrive de retarder un recadrage nécessaire. Sous pression, il se replie sur le pratique et les détails concrets tout en gardant la tension relationnelle pour lui.",
      opt: "Éviter une petite explication franche aujourd'hui fabrique souvent une vraie crise demain. Appuie-toi sur tes faits clairs pour poser un désaccord simple.",
      noteSora: "Ils semblent très à l'aise en groupe, mais ils veillent en permanence à ce que personne ne casse l'équilibre."
    },
    "allo+aff+off": {
      nom: "Le Tribal",
      categorie: "3 gestes · Famille primaire",
      essence: "La ferveur d'une meute. Il capte les vibrations et les attentes en face de lui (Affectif), prend appui sur le contact direct (Allocentrique) et transforme cette lecture en force de persuasion et d'influence (Offensif). Il entraîne et soude son camp bien plus par l'élan et l'adhésion que par des démonstrations froides.",
      env: "Fonder un mouvement, souder une équipe autour d'une aventure commune, rallier par l'élan et l'appartenance. Les structures trop froides et paperassières lui coupent les ailes.",
      stress: "Son enthousiasme peut l'amener à sous-estimer les contraintes matérielles. Et s'il se sent trahi par les siens, sa colère devient très personnelle et sans détour.",
      opt: "La passion réunit les terriens, mais la méthode fait tenir le toit. Garde près de toi des profils carrés qui vérifient la logistique de tes grands élans.",
      noteSora: "Avec eux, on comprend vite ce que « faire bloc » veut dire — et aussi ce que ça coûte d'être hors du cercle."
    },
    "allo+aff+def": {
      nom: "L'Idéaliste",
      categorie: "3 gestes · Famille primaire",
      essence: "La boussole éthique et relationnelle. Branché sur les autres (Allocentrique), perméable aux atmosphères et aux nuances (Affectif), soucieux d'apaiser et de réparer plutôt que de heurter (Défensif), il tire son élan du sens et de l'attention portée à chacun.",
      env: "Soin, transmission, médiation, projets collectifs portés par des valeurs fortes. Il élève la qualité d'écoute d'un groupe, mais s'abîme vite dans les environnements cyniques ou trop durs.",
      stress: "À force de prendre sur lui pour ne pas abîmer le lien ou décevoir, il peut absorber trop longtemps les tensions autour de lui jusqu'à la saturation. Face à la mauvaise foi ou à la dureté gratuite, il encaisse fort avant de trouver la bonne limite.",
      opt: "La vraie bienveillance demande des frontières. Garde un peu de recul factuel pour trier ce qui t'appartient vraiment : tu aides mieux les autres quand tu ne t'épuises pas à tout porter.",
      noteSora: "Les plus faciles à repérer quand ils s'inquiètent pour les autres… et les derniers à demander qu'on s'inquiète pour eux."
    },
    "ego+cog+off": {
      nom: "Le Narcissique",
      categorie: "3 gestes · Famille primaire",
      essence: "L'ingénierie solitaire qui s'impose. Il réfléchit d'abord dans son propre laboratoire (Égocentrique), construit une architecture factuelle exigeante (Cognitif), puis redescend dans l'arène pour faire valoir sa solution sans demander la permission (Offensif).",
      env: "Innovation technique, conception exigeante, direction tranchante sur des projets pointus. Il a besoin de longues plages de solitude pour bâtir, puis d'un cap clair où il reste maître de sa méthode.",
      stress: "Il a parfois du mal à entendre ce qui ne rentre pas dans son équation, et peut balayer les réactions sensibles des autres comme des détails parasites. S'il échoue, il accuse vite l'exécution extérieure.",
      opt: "Un modèle brillant imposé avec hauteur finit bloqué par ceux qui doivent l'utiliser. Teste tes brouillons plus tôt auprès de quelques regards différents.",
      noteSora: "Ne pas s'arrêter au mot : ce nom décrit une mécanique d'autonomie radicale, pas forcément de la vanité."
    },
    "ego+cog+def": {
      nom: "Le Cartésien",
      categorie: "3 gestes · Famille primaire",
      essence: "Le gardien de la forteresse logique. Il élabore sa lecture au calme (Égocentrique), s'appuie sur la preuve, les mots explicites et l'enchaînement rigoureux (Cognitif) tout en préservant son espace et ses liens loin des chocs frontaux (Défensif). Ce qui est vérifié et dit clairement le sécurise bien mieux que les sous-entendus.",
      env: "Analyse de risques, sécurité, architecture technique, conseil de fond en coulisses. Fiable, précis, peu attiré par l'estrade, il sécurise tout ce qu'il touche quand on lui laisse le temps d'aller au fond.",
      stress: "Face à un climat flou, émotionnel ou imprévisible, il peut se verrouiller dans son analyse : il vérifie, accumule les preuves ou s'agrippe au cadre pour garder prise quand l'ambiance devient chaotique.",
      opt: "Tout ne se laisse pas mettre en équation avant d'avancer. Accepte parfois de poser un pas — ou une parole simple — même quand le dossier n'est pas verrouillé à 100 %.",
      noteSora: "Ils parlent peu, mais vérifient tout en détail avant de se prononcer. Quand ils livrent une conclusion, elle est rarement prise en défaut."
    },
    "ego+aff+off": {
      nom: "Le Créatif",
      categorie: "3 gestes · Famille primaire",
      essence: "L'étincelle de rupture. Il capte les signaux subtils et l'atmosphère du monde (Affectif), s'isole pour faire mûrir une vision neuve loin des modes (Égocentrique), puis la défend et l'impose avec une assurance entière (Offensif).",
      env: "Invention, direction artistique, création hors des rails. Il bouscule les habitudes, lance des pistes inédites, mais supporte mal la routine administrative et les cadres trop étroits.",
      stress: "Le sentiment d'être incompris ou enfermé dans des cases ridicules peut déclencher chez lui des coups d'éclat tranchants et un rejet sec de l'autorité qu'il juge médiocre.",
      opt: "Tenir à sa vision est une force ; mépriser toute intendance finit par la faire couler. Associe-toi à quelqu'un de méthodique pour porter le quotidien matériel.",
      noteSora: "Difficiles à prévoir en vidéo : ils changent de registre dès qu'ils ont fini de mûrir leur coup."
    },
    "ego+aff+def": {
      nom: "L'Émotif",
      categorie: "3 gestes · Famille primaire",
      essence: "Le sanctuaire intérieur. Il ressent finement les ambiances et les nuances (Affectif), traite ce flux dans le silence de sa vie intérieure (Égocentrique) et évite les chocs gratuits pour préserver son équilibre et des liens vrais (Défensif).",
      env: "Création sensible, artisanat, écriture, accompagnement en tête-à-tête. Il agit rarement par grands discours collectifs, mais touche juste dans les échanges calmes et profonds.",
      stress: "Les ambiances agressives, bruyantes ou purement comptables le saturent vite : plutôt que d'entrer dans le bras de fer, il se retire complètement pour couper court au trop-plein.",
      opt: "Ta sensibilité est précieuse, mais elle a besoin de quelques repères concrets et de limites simples au quotidien pour ne pas être submergée par les secousses du dehors.",
      noteSora: "Sur mes enregistrements, ils parlent peu en groupe. C'est dans les apartés que tout se lit."
    }
  },

  sources: {
    "bras-blouses-duo": {
      titre: "Doctor team and face with arms crossed in confide",
      chaine: "Stock Unlimited",
      url: "https://www.youtube.com/watch?v=KuhUVapvOf0"
    },
    "bras-chemise-orange": {
      titre: "Crossed Arms and Closed Fists_ When Hand Are?",
      chaine: "Self Improvement One Day at a Time",
      url: "https://www.youtube.com/watch?v=55Np0XyKkoQ"
    },
    "tel-manteau": {
      titre: "Man Talking on the Phone (NO copyright 4K footage)",
      chaine: "No Copyright 4K Footage",
      url: "https://www.youtube.com/watch?v=2QqCT_hXDJ8"
    },
    "tel-oreille-gauche-table": {
      titre: "Person Talking on Phone Stock Footage - Phone Call Stock Footage - Smartphone Call Stock Footage",
      chaine: "PexBell",
      url: "https://www.youtube.com/watch?v=LDTj3zgaLpo"
    }
  }
};
