"use strict";
window.SERIE_RPG_SORA = {
  meta: {
    titre: "Nouvelle série · Projection RPG",
    sousTitre: "Incarner les profils comme des classes de jeu vidéo",
    cadence: "1 vidéo / 2 jours",
    diffusion: "Bientôt sur vos ondes",
    noteProjection: "Quand j'allume le projecteur, on quitte le métal du vaisseau pour plonger directement dans la scène."
  },
  terrienLambda: {
    titre: "Le Terrien Lambda",
    sousTitre: "Point de départ avant toute séparation",
    img: "img/persona-terrien-lambda.webp?v=84f8e570ce",
    accroche: "Au départ, tous les terriens semblent se ressembler. Mais il suffit d'observer trois réflexes qu'ils ne contrôlent pas pour les voir se séparer en vraies classes de jeu."
  },
  separationBras: {
    titre: "1 · Les bras (÷ 2)",
    question: "Comment le terrien prend sa place face aux autres ?",
    poles: {
      off: {
        id: "off",
        nom: "Offensif",
        gesteDroitier: "Bras droit dessus",
        gesteGaucher: "Bras gauche dessus",
        resume: "Va vers le défi et l'impact concret. N'a pas peur de trancher ni de se frotter au désaccord.",
        couleur: "#f43f5e"
      },
      def: {
        id: "def",
        nom: "Défensif",
        gesteDroitier: "Bras gauche dessus",
        gesteGaucher: "Bras droit dessus",
        resume: "Veille d'abord sur le lien et la paix du groupe. Cherche à protéger et désamorcer avant la cassure.",
        couleur: "#34d399"
      }
    }
  },
  classes: [
    {
      id: "guerrier",
      combi: "allo+off",
      classe: "Le Guerrier",
      roleCourt: "Première ligne · Meneur",
      bras: "off",
      oreille: "allo",
      img: "img/persona-guerrier.webp?v=24093afca2",
      accent: "#fb923c",
      carrure: "Épaules larges, posture droite et avancée, armure de front : il occupe le terrain dès qu'il entre.",
      accroche: "Il prend appui sur le groupe pour avancer, mais il aborde l'échange comme un défi à relever de front.",
      sceneDepart: "Dans la scène de jeu, l'équipe tombe sur une porte verrouillée devant un pont brisé : le Guerrier passe devant tout le monde sans attendre, frappe le premier pour tester la résistance et appelle le groupe à suivre son rythme.",
      evolutions: {
        cog: {
          id: "guerrier-commandant",
          combi: "allo+cog+off",
          classe: "Le Commandant",
          img: "img/persona-guerrier-commandant.webp?v=715cc11e24",
          voie: "Acier · Faits (Cognitif)",
          accent: "#38bdf8",
          carrure: "Campé sur le rempart de nuit en armure de plaques acier et cape d'officier, cristal tactique cyan en main.",
          sceneEvolution: "Même pont brisé : dès qu'on ajoute l'index droit (Cognitif), le Guerrier devient Commandant. Il prend de la hauteur sur le rempart, projette sa grille tactique, coupe les discours inutiles et donne un ordre sec basé sur les faits.",
          attributs: ["Cap chiffré", "Tranchant", "Directif"]
        },
        aff: {
          id: "guerrier-chef-clan",
          combi: "allo+aff+off",
          classe: "Le Chef de clan",
          img: "img/persona-guerrier-chef-clan.webp?v=8de68e7a22",
          voie: "Aura · Ressenti (Affectif)",
          accent: "#f43f5e",
          carrure: "Pelisse de loup sur armure cramoisie et or, plantant son grand étendard enflammé devant le brasier de la crête.",
          sceneEvolution: "Même pont brisé : avec l'index gauche (Affectif), le Guerrier devient Chef de clan. Il ne sort aucun schéma : il sent la peur du groupe, plante son étendard dans la roche et soulève la ferveur collective pour faire bloc.",
          attributs: ["Ferveur", "Meute soudée", "Élan"]
        }
      }
    },
    {
      id: "soigneur",
      combi: "allo+def",
      classe: "Le Soigneur",
      roleCourt: "Soutien du groupe · Consensuel",
      bras: "def",
      oreille: "allo",
      img: "img/persona-soigneur.webp?v=0957a16e4a",
      accent: "#34d399",
      carrure: "Visage lumineux, sourire sincère, manteau vert sauge et main ouverte vers l'autre : toujours tourné vers le lien.",
      accroche: "Il pense avec le groupe et cherche avant tout à garder tout le monde dans le même bateau sans laisser personne derrière.",
      sceneDepart: "Même scène devant l'obstacle : pendant que ça s'agite autour du pont, le Soigneur regarde immédiatement qui fatigue, qui décroche et qui s'énerve, puis cherche une solution qui garde l'équipe entière.",
      evolutions: {
        cog: {
          id: "soigneur-protecteur",
          combi: "allo+cog+def",
          classe: "Le Protecteur",
          img: "img/persona-soigneur-protecteur.webp?v=99ba4720db",
          voie: "Acier · Faits (Cognitif)",
          accent: "#38bdf8",
          carrure: "Appui solide sous l'arche du pont, épaulières acier, fioles dosées à la ceinture et grand bouclier hexagonal cyan.",
          sceneEvolution: "Même scène, index droit dessus (Cognitif) : le Soigneur devient Protecteur. Il déploie son bouclier net et attribue à chacun son rôle concret. Zéro psychologie de salon : il sécurise par des repères fiables (meilleur coach que psy).",
          attributs: ["Bouclier clair", "Fioles dosées", "Coach concret"]
        },
        aff: {
          id: "soigneur-clerc",
          combi: "allo+aff+def",
          classe: "Le Clerc",
          img: "img/persona-soigneur-clerc.webp?v=c020533105",
          voie: "Aura · Ressenti (Affectif)",
          accent: "#ffd38a",
          carrure: "Manteau crème et or brodé, médaillon solaire, bras ouverts dans un sanctuaire doré baigné de rubans lumineux.",
          sceneEvolution: "Même scène, index gauche dessus (Affectif) : le Soigneur devient Clerc. Il capte la tension cachée entre deux équipiers et absorbe le choc pour apaiser le climat, quitte à vider sa propre jauge de vie.",
          attributs: ["Écoute fine", "Don de soi", "Boussole éthique"]
        }
      }
    },
    {
      id: "archer",
      combi: "ego+off",
      classe: "L'Archer",
      roleCourt: "Électron libre · À distance",
      bras: "off",
      oreille: "ego",
      img: "img/persona-archer.webp?v=44df53edb4",
      accent: "#a78bfa",
      carrure: "Silhouette fine, nerveuse et agile sous sa capuche, posté seul en hauteur sur un rocher, loin du bruit.",
      accroche: "Il mûrit sa lecture seul dans son laboratoire intérieur, puis décoche sa position franchement sans demander la permission.",
      sceneDepart: "Devant le pont brisé, pendant que les autres débattent en bas, l'Archer a déjà escaladé un promontoire à l'écart. Il n'attend aucun consensus : il vise sa propre cible et dit tout net ce qu'il trouve absurde.",
      evolutions: {
        cog: {
          id: "archer-tireur",
          combi: "ego+cog+off",
          classe: "Le Tireur d'élite",
          img: "img/persona-archer-tireur.webp?v=ea9c7776af",
          voie: "Acier · Faits (Cognitif)",
          accent: "#38bdf8",
          carrure: "Un genou à terre sous la pluie sur une passerelle en hauteur, viseur optique et arbalète mécanique à faisceau cyan.",
          sceneEvolution: "Même scène, index droit dessus (Cognitif) : l'Archer devient Tireur d'élite. Posé à genoux au-dessus du chaos, il ajuste son viseur logique, coupe toute approximation et tire exactement au point de rupture qu'il a calculé seul.",
          attributs: ["Autonomie totale", "Viseur logique", "Tir chirurgical"]
        },
        aff: {
          id: "archer-arcanique",
          combi: "ego+aff+off",
          classe: "L'Archer arcanique",
          img: "img/persona-archer-arcanique.webp?v=0c3c927afe",
          voie: "Aura · Ressenti (Affectif)",
          accent: "#c084fc",
          carrure: "En plein bond acrobatique au-dessus de ruines flottantes, arc cristallin et flèche d'éclairs magenta sous un ciel d'orage.",
          sceneEvolution: "Même scène, index gauche dessus (Affectif) : l'Archer devient Archer arcanique. Il ignore le chemin prévu, bondit hors de la carte et décoche une trajectoire instinctive qui renverse toute la situation.",
          attributs: ["Rupture", "Vision libre", "Hors cadre"]
        }
      }
    },
    {
      id: "mage",
      combi: "ego+def",
      classe: "Le Mage",
      roleCourt: "En retrait · Sanctuaire",
      bras: "def",
      oreille: "ego",
      img: "img/persona-mage.webp?v=beda6c10e3",
      accent: "#818cf8",
      carrure: "Traits fins et cheveux argentés dégagés, long manteau bleu nuit à col haut protecteur, livre fermé contre lui.",
      accroche: "Il construit sa compréhension au calme loin du vacarme, tout en veillant à ne pas briser ses liens choisis.",
      sceneDepart: "Toujours devant le pont : le Mage reste volontairement en arrière-plan, hors du tumulte. Il observe la scène entière en silence avant d'ouvrir la bouche, et pèse ce que chaque mot coûterait à la relation.",
      evolutions: {
        cog: {
          id: "mage-scribe",
          combi: "ego+cog+def",
          classe: "Le Scribe",
          img: "img/persona-mage-scribe.webp?v=bfad2e0c5c",
          voie: "Acier · Faits (Cognitif)",
          accent: "#38bdf8",
          carrure: "Penché sur un grand grimoire ouvert en lévitation dans une bibliothèque-observatoire, robe d'archiviste à motifs cyan.",
          sceneEvolution: "Même scène, index droit dessus (Cognitif) : le Mage devient Scribe. Il ne devine rien : il vérifie chaque détail dans ses archives, aligne les preuves et pose une conclusion claire uniquement quand rien ne peut la prendre en défaut.",
          attributs: ["Preuves béton", "Mots exacts", "Forteresse logique"]
        },
        aff: {
          id: "mage-oracle",
          combi: "ego+aff+def",
          classe: "L'Oracle",
          img: "img/persona-mage-oracle.webp?v=cedacdb048",
          voie: "Aura · Ressenti (Affectif)",
          accent: "#b69cff",
          carrure: "Robe céleste brodée d'or dans une clairière d'eau étoilée, bras ouverts captant des orbes violets et dorés dans sa bulle.",
          sceneEvolution: "Même scène, index gauche dessus (Affectif) : le Mage devient Oracle. Dans le calme de sa bulle, il perçoit chaque nuance d'ambiance à distance, protège son équilibre intérieur et se retire si le bruit devient trop brutal.",
          attributs: ["Capteur fin", "Bulle calme", "Aparté"]
        }
      }
    }
  ]
};
