"use strict";
/* Le cahier privé de Sora : 17 pages. Elle écrit pour elle seule, sur les terriens qu'elle regarde en vidéo.
   Règles : jamais « vous », jamais de consigne au lecteur, toujours « terriens », aucune autre source que les vidéos. */
(function () {
  const { L, H, ENCRE, ROSE, GRIS } = window.Ecriture;
  const CROISES = [[0, 0.22, -0.2, 0.36, 0.11, 0.42], [0, 0.22, 0.2, 0.37, -0.11, 0.35]];

  /* Rappel des deux gestes au bas d'un portrait. Quatre pistes : ?rappel=1 à 4 dans l'adresse pour les essayer */
  const RAPPEL = +(new URLSearchParams(location.search).get("rappel") || 2);
  const COTES = { off: ["bras droit", 8, "bras-droit", "bras gauche"], def: ["bras gauche", 9, "bras-gauche", "bras droit"],
    allo: ["oreille droite", 10, "oreille-droite", "oreille gauche"], ego: ["oreille gauche", 11, "oreille-gauche", "oreille droite"] };

  function vignette(g, nom, px, py, l, h, rot) {
    const img = window.Ecriture.images[nom], bras = nom.startsWith("bras"), m = nom.endsWith("gauche");
    g.papier(px, py, l, h, rot, (x) => {
      if (!img) return;
      const k = img.width / 900, sl = (bras ? 690 : 470) * k, sh = sl * (h - 8) / (l - 8);
      const sx = (bras ? 105 : m ? 290 : 140) * k, sy = (bras ? 440 : 170) * k;
      x.drawImage(img, sx, sy, sl, sh, 4, 4, l - 8, h - 8);
    });
  }

  function rappel(g, bras, oreille, note) {
    const [tb, pb, ib, tb2] = COTES[bras], [to, po, io, to2] = COTES[oreille], x0 = g.x0;
    const petit = (t, x, y, l, taille) => g.par(t, { x, y, l, taille: taille || 23 });
    if (RAPPEL === 1) {                         // une phrase
      g.par(`*Signes.* ${tb[0].toUpperCase() + tb.slice(1)} dessus, [p. ${pb}>${pb}], et ${to}, [p. ${po}>${po}]. L'inverse s'il écrit à gauche.`, { taille: 26 });
      return;
    }
    const y = 660;
    if (RAPPEL === 4) {                         // une fiche collée
      g.papier(x0 + 4, y - 8, 430, 104, 0, () => {});
      const c = [x0 + 22, x0 + 158, x0 + 290];
      petit("écrit à droite", c[0], y + 24, 140); petit(tb, c[1], y + 24, 130); petit(to, c[2], y + 24, 150);
      petit("écrit à gauche", c[0], y + 52, 140); petit(tb2, c[1], y + 52, 130); petit(to2, c[2], y + 52, 150);
      petit(`[p. ${pb}>${pb}]`, c[1], y + 82, 80); petit(`[p. ${po}>${po}]`, c[2], y + 82, 80);
      g.trait([[c[0] - 6, y + 32], [x0 + 420, y + 31]], { e: 1, a: 0.5 });
      return;
    }
    if (RAPPEL === 3) {                         // deux bonshommes
      const d = bras === "off", e = oreille === "allo";
      g.terrien(x0 + 50, y + 4, 78, { bras: CROISES, miroir: !d, bouche: "droit" });
      g.terrien(x0 + 166, y + 4, 78, { miroir: e, bouche: "droit", bras: [[0, 0.24, 0.24, 0.34, 0.17, 0.04], [0, 0.24, -0.14, 0.38, -0.16, 0.5]] });
      g.trait([[x0 + 166 + (e ? -13 : 13), y - 6], [x0 + 166 + (e ? -14 : 14), y + 12]], { c: ROSE, e: 4 });
    } else {                                    // deux vignettes collées
      vignette(g, ib, x0 + 2, y - 14, 102, 82, -0.03);
      vignette(g, io, x0 + 120, y - 10, 102, 82, 0.025);
    }
    const b2 = y + 88;
    petit(tb, x0 + 6, b2, 110); petit(`[p. ${pb}>${pb}]`, x0 + 30, b2 + 26, 70, 25);
    petit(to, x0 + 116, b2, 130); petit(`[p. ${po}>${po}]`, x0 + 148, b2 + 26, 70, 25);
    g.papier(x0 + 250, y - 20, 214, 108, 0.02, () => g.par(note, { x: 16, y: 34, l: 188, taille: 22 }));
    g.par("(l'inverse s'il écrit à gauche)", { x: x0 + 236, y: b2 + 30, l: 250, taille: 22, couleur: GRIS });
  }

  const PAGES = {
    /* Contreplat de la couverture */
    0(g) {
      const x = g.x;
      x.save();
      x.fillStyle = "rgba(120,70,60,.10)";
      x.fillRect(0, 0, L, H);
      x.restore();
      g.par("Cahier de Sora", { x: 70, y: 120, taille: 46, gras: 700 });
      g.trait([[70, 136], [180, 141], [300, 134]], { c: ROSE, e: 2.4 });
      g.par("Sas 03.", { x: 70, y: 180, taille: 30, couleur: GRIS });
      g.par("Notes de travail. _Personne_ n'a besoin de les lire.", { x: 70, y: 228, l: 400, taille: 30 });
      /* le hublot */
      const cx = 290, cy = 490;
      g.rond(cx, cy, 158, 158, { c: ENCRE, e: 2.6, t: 0.012 });
      g.rond(cx, cy, 142, 142, { c: ENCRE, e: 1.6, t: 0.012 });
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + 0.2; g.rond(cx + Math.cos(a) * 150, cy + Math.sin(a) * 150, 3, 3, { c: GRIS, e: 1.2 }); }
      g.trait([[cx - 128, cy + 60], [cx - 80, cy + 6], [cx - 4, cy - 18], [cx + 76, cy + 2], [cx + 130, cy + 54]], { c: ENCRE, e: 2.2 });
      g.trait([[cx - 70, cy + 30], [cx - 48, cy + 14], [cx - 18, cy + 26], [cx - 28, cy + 50], [cx - 60, cy + 56], [cx - 72, cy + 32]], { e: 1.5 });
      g.trait([[cx + 14, cy + 12], [cx + 50, cy + 10], [cx + 74, cy + 30], [cx + 56, cy + 56], [cx + 30, cy + 78], [cx + 22, cy + 44], [cx + 12, cy + 14]], { e: 1.5 });
      g.hachures(cx - 62, cy + 30, 34, 18, 6);
      g.hachures(cx + 24, cy + 18, 34, 22, 6);
      [[-70, -70], [-20, -104], [56, -84], [96, -40], [-104, -20], [10, -60]].forEach(([a, b]) => { g.trait([[cx + a - 3, cy + b], [cx + a + 3, cy + b]], { e: 1.2, j: 0.2 }); g.trait([[cx + a, cy + b - 3], [cx + a, cy + b + 3]], { e: 1.2, j: 0.2 }); });
      g.fleche([[432, 694], [400, 650], [352, 552]], { c: ROSE });
      g.par("*eux*", { x: 438, y: 716, taille: 36, gras: 700 });
    },

    1(g) {
      g.jour("jour 1 après mon réveil");
      g.titre("Pourquoi eux ?", { y: 100 });
      g.par("En bas, il y a une planète entière de terriens, et je ne sais ~presque rien~ rien d'eux.");
      g.par("Je ne peux ni leur parler ni les approcher. Je n'ai qu'une fenêtre : leurs vidéos. Ils se filment sans arrêt. Pour quelqu'un comme moi, c'est une chance.");
      g.par("_Ma méthode_", { gras: 700, apres: 2 });
      ["lancer une vidéo, couper le son", "ne pas écouter ce qu'ils disent, regarder ce qu'ils font", "mettre en pause", "dessiner"].forEach((t, i) => {
        g.mot(i + 1 + ".", g.x0 + 8, g.y, 27, ROSE, 700);
        g.par(t, { x: g.x0 + 36, apres: 1 });
      });
      g.y += 12;
      g.par("Les mots, ils les choisissent. Leurs gestes, ~jamais~ presque jamais.");
      g.par("C'est donc par là que je les comprendrai.", { apres: 0 });
      /* un écran, un terrien */
      const x = 342, y = 692;
      g.trait([[x, y], [x + 148, y + 1]], { c: ENCRE }); g.trait([[x + 148, y], [x + 147, y + 92]], { c: ENCRE });
      g.trait([[x + 148, y + 92], [x, y + 91]], { c: ENCRE }); g.trait([[x, y + 92], [x + 1, y]], { c: ENCRE });
      g.terrien(x + 74, y + 24, 62, { e: 1.6, bouche: "sourire", bras: [[0, 0.24, 0.18, 0.2, 0.26, -0.02], [0, 0.24, -0.18, 0.36, -0.2, 0.5]] });
      g.trait([[x + 152, y + 34], [x + 162, y + 24]], { e: 1.3 }); g.trait([[x + 153, y + 48], [x + 166, y + 48]], { e: 1.3 });
      g.par("toujours en train de faire signe. À qui ?", { x: 60, y: 728, l: 250, taille: 24, couleur: GRIS, rot: -0.03 });
      g.fleche([[268, 742], [300, 748], [332, 738]], { c: GRIS, e: 1.4 });
    },

    2(g) {
      g.jour("jour 2");
      g.titre("Trouver un geste vrai");
      g.par("J'ai commencé par les sourires. Mauvaise piste : ils savent les fabriquer. J'ai essayé les regards. Trop rapides, même image par image.");
      g.par("Il me faut un geste");
      g.y -= 8;
      ["qu'ils font sans y penser", "qu'on voit bien à l'image", "qui reste le même d'un jour à l'autre"].forEach((t) => {
        g.trait([[g.x0 + 8, g.y - 7], [g.x0 + 22, g.y - 8]], { c: ROSE, e: 2 });
        g.par(t, { x: g.x0 + 32, apres: 0 });
      });
      g.y += 12;
      g.par("J'en tiens _deux_ : les bras croisés, et le téléphone à l'oreille.");
      g.par("Le même terrien, filmé dans dix vidéos différentes, croise toujours du même côté. *Dix fois sur dix.* Son voisin, lui, fait l'inverse, et toujours l'inverse.");
      g.batons(g.x0 + 10, g.y + 14, 10);
      g.mot("lui", g.x0 + 96, g.y + 12, 24, GRIS);
      g.batons(g.x0 + 190, g.y + 14, 10);
      g.mot("son voisin", g.x0 + 276, g.y + 12, 24, GRIS);
      g.y += 60;
      g.par("Deux sens pour un seul geste. Deux façons d'être ~humeurs ?~ *au monde ?*");
    },

    3(g) {
      g.jour("jour 2, la nuit");
      g.titre("La main qui écrit");
      g.par("J'ai failli tout jeter. Deux terriens, le même croisement de bras, et rien de commun entre eux.");
      g.par("Puis je les ai vus signer. L'un de la main droite, l'autre de la gauche.");
      g.par("Chez les gauchers, _tout se lit en miroir_. Donc, avant de regarder quoi que ce soit, chercher la main qui écrit.", { gras: 600 });
      /* miroir */
      const y = g.y + 8, m = 280;
      g.terrien(m - 96, y + 26, 92, { bras: CROISES, bouche: "droit" });
      g.terrien(m + 96, y + 26, 92, { bras: CROISES, bouche: "droit", miroir: true });
      for (let k = 0; k < 8; k++) g.trait([[m, y + k * 16], [m, y + k * 16 + 8]], { c: ROSE, e: 1.8 });
      g.mot("écrit à droite", m - 146, y + 146, 22, GRIS);
      g.mot("écrit à gauche", m + 44, y + 146, 22, GRIS);
      g.y = y + 180;
      g.par("*Autres pièges.* De face, leur droite est à ma gauche. Et certaines vidéos sont retournées : lire les mots sur leurs vêtements.");
      g.par("Ceux qui écrivent des deux mains : garder les deux lectures.", { couleur: GRIS });
    },

    4(g) {
      g.jour("jour 3");
      g.titre("Geste 1 : les bras");
      g.par("Regarder quel avant-bras passe _par-dessus_.", { apres: 34 });
      const y = g.y, w = 206, h = 252;
      g.video("bras-droit", g.x0 + 2, y, w, h, { n: 14, temps: "2:07", p: 0.34, rot: -0.022 });
      g.video("bras-gauche", g.x1 - w - 4, y + 4, w, h, { n: 22, temps: "0:51", p: 0.18, rot: 0.018 });
      g.y = y + h + 38;
      const c2 = g.x1 - w - 4, yb = g.y;
      g.par("bras droit dessus", { x: g.x0 + 4, y: yb, gras: 700, l: 220 });
      g.par("bras gauche dessus", { x: c2, y: yb, gras: 700, l: 220 });
      g.par("écrit à droite : [p. 8>8]", { x: g.x0 + 4, y: yb + 36, l: 220 });
      g.par("écrit à gauche : [p. 9>9]", { x: g.x0 + 4, y: yb + 72, l: 220 });
      g.par("écrit à droite : [p. 9>9]", { x: c2, y: yb + 36, l: 220 });
      g.par("écrit à gauche : [p. 8>8]", { x: c2, y: yb + 72, l: 220 });
      g.y = yb + 126;
      g.par("Ceux qui cachent leurs mains dans leurs manches : image suivante.", { taille: 25, couleur: GRIS });
      g.par("*et dans le dos ? autre geste, autre cahier*", { x: g.x0 + 84, y: 768, taille: 25, l: 400, rot: -0.025 });
      g.fleche([[g.x0 + 74, 762], [g.x0 + 48, 752], [g.x0 + 34, 730]], { c: ROSE, e: 1.5 });
    },

    5(g) {
      g.jour("jour 3, plus tard");
      g.titre("Le malaise");
      g.par("Une vidéo de jeu (n° 26). On leur demande de croiser les bras dans _l'autre sens_.");
      g.par("Ils rient. Ils cherchent. L'un d'eux recommence trois fois et finit par abandonner.");
      const y = g.y + 14;
      g.terrien(130, y + 28, 104, { bras: CROISES, bouche: "sourire" });
      g.fleche([[206, y + 60], [250, y + 48], [300, y + 60]], { c: ROSE });
      g.mot("l'inverse", 214, y + 32, 24, ROSE);
      g.terrien(384, y + 28, 104, { bras: [[0, 0.22, -0.22, 0.3, 0.06, 0.52], [0, 0.22, 0.24, 0.24, 0.22, 0.5, 0, 0.46]], bouche: "grimace" });
      g.trait([[432, y + 2], [446, y - 8], [440, y + 10], [456, y + 4]], { c: ROSE, e: 1.6 });
      g.trait([[338, y + 4], [330, y - 6]], { c: ROSE, e: 1.6 });
      g.y = y + 172;
      g.par("Le corps a donc _un_ sens, et l'autre lui résiste. C'est ma meilleure preuve : si l'inverse les gêne, le premier geste était le vrai.");
      g.par("Et si rien ne les gêne ? ~Recommencer jusqu'à ce que~ Ne rien conclure.");
      g.par("J'ai essayé sur moi, aussi. Je ne note pas le résultat. Le sujet, ce sont eux.", { couleur: GRIS });
      g.tache(462, 772, 6);
    },

    6(g) {
      g.jour("jour 4");
      g.titre("Geste 2 : le téléphone");
      g.par("Ça sonne, ils décrochent. À _quelle oreille_ ?", { apres: 34 });
      const y = g.y, w = 206, h = 236, c2 = g.x1 - w - 4;
      g.video("oreille-droite", g.x0 + 2, y, w, h, { n: 33, temps: "5:40", p: 0.62, rot: 0.02 });
      g.video("oreille-gauche", c2, y + 3, w, h, { n: 34, temps: "1:15", p: 0.5, rot: -0.016 });
      g.y = y + h + 38;
      const yb = g.y;
      g.par("oreille droite", { x: g.x0 + 4, y: yb, gras: 700, l: 220 });
      g.par("oreille gauche", { x: c2, y: yb, gras: 700, l: 220 });
      g.par("écrit à droite : [p. 10>10]", { x: g.x0 + 4, y: yb + 35, l: 224 });
      g.par("écrit à gauche : [p. 11>11]", { x: g.x0 + 4, y: yb + 70, l: 224 });
      g.par("écrit à droite : [p. 11>11]", { x: c2, y: yb + 35, l: 224 });
      g.par("écrit à gauche : [p. 10>10]", { x: c2, y: yb + 70, l: 224 });
      const t = yb + 124;
      g.par("Beaucoup le tiennent à plat devant la bouche, comme une tartine. ~Ils le mangent ?~ Inutilisable.", { y: t, l: 330, taille: 25, couleur: GRIS });
      g.terrien(438, t + 2, 92, { e: 1.8, bouche: "droit", bras: [[0, 0.24, 0.2, 0.3, 0.24, 0.1], [0, 0.24, -0.14, 0.36, -0.14, 0.52]] });
      g.trait([[448, t + 14], [490, t + 8]], { c: ROSE, e: 4, j: 0.4 });
    },

    7(g) {
      /* le ruban passe dans cette page */
      const x = g.x;
      x.save();
      const d = x.createLinearGradient(16, 0, 38, 0);
      d.addColorStop(0, "#9d1a3d"); d.addColorStop(0.45, "#d5315f"); d.addColorStop(1, "#a51c42");
      x.fillStyle = "rgba(60,30,20,.18)"; x.fillRect(19, 0, 22, H);
      x.fillStyle = d; x.fillRect(16, 0, 20, H);
      x.restore();
      g.x0 = 66;
      g.jour("jour 4, la nuit");
      g.titre("Mes renvois");
      g.par("Pour ne plus chercher. La main d'abord, puis les deux gestes ensemble.", { apres: 14 });
      const table = (titre, lignes) => {
        g.par(titre, { gras: 700, taille: 29, apres: 4 });
        const y0 = g.y - 8, c = [g.x0 + 2, g.x0 + 158, g.x0 + 326, g.x1];
        lignes.forEach((l, i) => {
          const y = y0 + 22 + i * 40;
          g.par(l[0], { x: c[0] + 4, y, taille: 25, l: 170 });
          g.par(l[1], { x: c[1] + 14, y, taille: 25, l: 190 });
          g.par(`[p. ${l[2]}>${l[2]}]`, { x: c[2] + 26, y, taille: 27, gras: 600, l: 100 });
          g.trait([[c[0], y + 13], [c[3], y + 12]], { e: 1.1, a: 0.5 });
        });
        g.trait([[c[1], y0 - 4], [c[1] + 1, y0 + 152]], { e: 1.1, a: 0.5 });
        g.trait([[c[2], y0 - 4], [c[2] - 1, y0 + 152]], { e: 1.1, a: 0.5 });
        g.y = y0 + 192;
      };
      table("Il écrit de la main droite", [["bras droit", "oreille droite", 12], ["bras gauche", "oreille droite", 13], ["bras droit", "oreille gauche", 14], ["bras gauche", "oreille gauche", 15]]);
      table("Il écrit de la main gauche", [["bras gauche", "oreille gauche", 12], ["bras droit", "oreille gauche", 13], ["bras gauche", "oreille droite", 14], ["bras droit", "oreille droite", 15]]);
      g.fleche([[L - 34, 300], [L - 10, 420], [L - 34, 530]], { c: ROSE, e: 1.8 });
      g.par("*miroir*", { x: L - 92, y: 428, taille: 24, rot: -0.06, l: 120 });
      g.par("(le bras, c'est celui du dessus)", { y: H - 58, taille: 24, couleur: GRIS });
    },

    8(g) {
      g.jour("les bras, premier sens");
      g.titre("Les ~bagarreurs~ offensifs");
      g.par("J'avais écrit « bagarreurs ». C'était injuste : ils ne cherchent pas à blesser.");
      g.par("Ils existent par _ce qu'ils savent faire_. Leur confiance vient de leurs compétences, et il faut qu'elles servent. Un désaccord ne les inquiète pas, il les réveille. Ils préfèrent que tout soit dit, franchement, tout de suite.");
      const y = g.y + 8;
      g.terrien(176, y + 24, 96, { bras: [[0, 0.24, 0.2, 0.26, 0.4, 0.2], [0, 0.26, 0.18, 0.36, 0.4, 0.3]], bouche: "sourire" });
      g.trait([[222, y + 4], [221, y + 122]], { c: GRIS, e: 2.2 });
      g.fleche([[234, y + 46], [270, y + 44], [306, y + 46]], { c: ROSE });
      g.trait([[328, y + 8], [346, y + 118]], { c: GRIS, e: 1.4, a: 0.4 });
      g.terrien(404, y + 26, 92, { c: GRIS, bras: [[0, 0.24, 0.16, 0.36, 0.2, 0.5], [0, 0.24, -0.14, 0.38, -0.2, 0.5]], miroir: true, bouche: "droit" });
      g.y = y + 158;
      g.par("Vidéo 23, une dispute de cuisine : il souriait. Il était simplement content d'avoir quelqu'un en face.");
      g.par("Il leur arrive de bousculer sans l'avoir voulu. Ils ne le voient pas toujours.", { couleur: GRIS });
      g.par("ce qu'ils aiment : ~gagner~ *être utiles* ?", { x: g.x0 + 60, y: 778, taille: 25, l: 400, rot: -0.02 });
    },

    9(g) {
      g.jour("les bras, second sens");
      g.titre("Les ~timides~ défensifs");
      g.par("Rien à voir avec la timidité. J'en ai vu monter sur scène.");
      g.par("Ils existent par _l'estime qu'on leur donne_. Elle ne s'arrache pas : ce sont les autres qui l'accordent. Alors ils soignent le lien. Ils montrent qu'ils ont entendu, laissent de la place, et attendent la même délicatesse en retour.");
      const y = g.y + 8;
      g.terrien(150, y + 24, 96, { bras: [[0, 0.24, 0.2, 0.32, 0.36, 0.28], [0, 0.24, -0.14, 0.38, -0.18, 0.5]], bouche: "sourire" });
      g.terrien(392, y + 24, 96, { bras: [[0, 0.24, 0.2, 0.32, 0.36, 0.28], [0, 0.24, -0.14, 0.38, -0.18, 0.5]], bouche: "sourire", miroir: true });
      g.trait([[190, y + 52], [270, y + 24], [352, y + 52]], { c: ROSE, e: 2.2 });
      g.trait([[190, y + 58], [270, y + 58], [352, y + 58]], { c: ROSE, e: 1.6 });
      [220, 246, 271, 296, 322].forEach((a, i) => g.trait([[a, y + 58], [a, y + [42, 36, 34, 36, 42][i]]], { c: ROSE, e: 1.3, j: 0.4 }));
      g.y = y + 158;
      g.par("Ils évitent le choc, ~par peur~ parce qu'ils auraient trop à y perdre.");
      g.par("Vidéo 31, à 4:12 : une limite posée. Très calme, très nette. Se défendre n'est pas céder.", { couleur: GRIS });
      g.par("contre-exemple, vidéo 41, il crie ? *Non. Il crie pour un ami.*", { x: g.x0 + 20, y: 744, taille: 25, l: 420, rot: 0.012 });
    },

    10(g) {
      g.jour("l'oreille, premier sens");
      g.titre("Allocentriques");
      g.par("Autre nom chez eux : ~bruyants~ extravertis. Le mot m'a trompée. Certains parlent tout bas.");
      g.par("Ils pensent _avec l'autre_. L'idée n'est pas finie quand ils ouvrent la bouche, elle se forme en route. Ils guettent la réponse, la reprennent, cherchent un terrain commun. Privés de retour, ils se perdent.");
      const y = g.y + 8;
      g.terrien(150, y + 30, 92, { bouche: "sourire", bras: [[0, 0.24, 0.18, 0.34, 0.26, 0.22], [0, 0.24, -0.14, 0.38, -0.16, 0.5]] });
      g.terrien(392, y + 30, 92, { bouche: "sourire", miroir: true, bras: [[0, 0.24, 0.18, 0.34, 0.26, 0.22], [0, 0.24, -0.14, 0.38, -0.16, 0.5]] });
      g.fleche([[180, y + 18], [270, y - 8], [362, y + 18]], { c: ROSE });
      g.fleche([[358, y + 44], [270, y + 70], [186, y + 44]], { c: ROSE });
      g.y = y + 158;
      g.par("Vidéo 8 : un terrien seul dans sa chambre, face à l'objectif. Il répond à des gens que je ne vois pas. Il lui faut quelqu'un, même invisible.");
      g.par("Ce n'est pas dépendre des autres. C'est réfléchir à deux.", { couleur: GRIS });
    },

    11(g) {
      g.jour("l'oreille, second sens");
      g.titre("Égocentriques");
      g.par("Autre nom chez eux : introvertis. Ni timides, ~ni égoïstes ?~ _ni égoïstes_. Vérifié.");
      g.par("Leur point de départ, c'est _eux-mêmes_. L'idée mûrit dedans, longtemps, puis elle sort déjà finie. Ce qu'on leur raconte, ils le rapprochent de ce qu'ils ont vécu. Si la conversation s'en éloigne trop, ils décrochent.");
      const y = g.y + 10;
      g.terrien(150, y + 40, 100, { bouche: "droit", yeux: true, bras: [[0, 0.24, -0.14, 0.38, 0, 0.5], [0, 0.24, 0.14, 0.38, 0.02, 0.5]] });
      const sp = [];
      for (let i = 0; i < 34; i++) { const a = i * 0.5, d = 4 + i * 1.25; sp.push([326 + Math.cos(a) * d, y + 46 + Math.sin(a) * d * 0.8]); }
      g.trait(sp, { c: ROSE, e: 1.8, j: 0.5 });
      g.rond(196, y + 34, 4, 4, { e: 1.4 }); g.rond(222, y + 34, 6, 6, { e: 1.4 }); g.rond(254, y + 36, 9, 9, { e: 1.4 });
      g.y = y + 178;
      g.par("Vidéo 19 : quarante secondes de silence avant de répondre. J'ai cru à une panne. Non. Il réfléchissait.");
      g.par("Puis une seule phrase, et tout y était.", { couleur: GRIS });
      g.tache(474, 748, 8);
    },

    12(g) {
      g.jour("allocentrique + offensif");
      g.titre("Actifs et affranchis");
      g.par("Ils vont vers le groupe, et ils veulent que ça bouge. Leur place, ils la gagnent _par les actes_. Leur parole est franche, le débat ne leur fait pas peur. Ils s'engagent à fond, tant qu'on les laisse libres de leurs mouvements.");
      const y = g.y + 12;
      g.terrien(384, y + 22, 100, { bras: [[0, 0.24, 0.2, 0.16, 0.36, 0.02], [0, 0.24, -0.16, 0.34, -0.22, 0.46]], bouche: "sourire" });
      [[284, 0.84], [222, 0.78], [160, 0.82], [104, 0.72]].forEach(([a, k], i) => g.terrien(a, y + 40, 82 * k, { c: GRIS, e: 1.6, bras: [[0, 0.24, 0.14, 0.34, 0.2, 0.46], [0, 0.24, -0.12, 0.36, -0.16, 0.48]], bouche: i === 2 ? "droit" : "sourire" }));
      g.fleche([[428, y + 66], [456, y + 60], [490, y + 64]], { c: ROSE });
      g.y = y + 156;
      g.par("Mènent-ils parce qu'ils poussent, ou parce qu'on les suit ? Vidéo 12 : les deux, dans la même minute.");
      g.par("*À surveiller.* En face, le plus réservé a déjà reculé de deux pas. Ils ne l'ont pas vu.");
      rappel(g, "off", "allo", "Ils sont partout en vidéo. ~Donc majoritaires.~ *Donc plus visibles.*");
    },

    13(g) {
      g.jour("allocentrique + défensif");
      g.titre("Sur-adaptés, en harmonie", { taille: 38 });
      g.par("Ils observent avant de prendre place. Ils lisent les codes, sentent qui est mal à l'aise, _ménagent chacun_. Ils relient des gens qui ne se comprenaient pas.");
      g.par("Vidéo 27 : trois groupes dans la même fête, trois façons de rire. Le même terrien ! ~Menteur ?~ Non. Caméléon.");
      const y = g.y + 12;
      [112, 280, 448].forEach((a, i) => {
        g.terrien(a, y + 26, 92, { bouche: ["sourire", "droit", "grimace"][i], bras: [[[0, 0.24, 0.18, 0.14, 0.22, -0.04], [0, 0.24, -0.16, 0.36, -0.18, 0.5]], CROISES, [[0, 0.24, 0.18, 0.34, 0.1, 0.5], [0, 0.24, -0.18, 0.34, -0.1, 0.5]]][i] });
        if (i < 2) g.trait([[a + 46, y + 40], [a + 84, y + 34], [a + 122, y + 40]], { c: ROSE, e: 1.8 });
      });
      g.y = y + 152;
      g.par("*À surveiller.* Pour que tout reste calme, ils se taisent. Qui leur demande ce qu'ils veulent, eux ?");
      rappel(g, "def", "allo", "Vidéo 27 : compter ses « oui ». J'ai arrêté à trente et un.");
    },

    14(g) {
      g.jour("égocentrique + offensif");
      g.titre("Francs-tireurs sans filtre", { taille: 38 });
      g.par("Ceux qui se plient le moins aux usages. Ils pensent depuis leur propre centre, et la friction ne les arrête pas.");
      g.par("Si un sujet ne les convainc pas, ils ne font _pas semblant_. Pas même un petit sourire. (Vidéo 35, vérifiée image par image.)");
      const y = g.y + 10;
      [[-40, 6], [0, -4], [40, 6], [-22, 34], [22, 34]].forEach(([a, b]) => g.rond(176 + a, y + 48 + b, 11, 13, { c: GRIS, e: 1.5 }));
      g.rond(176, y + 62, 80, 58, { c: GRIS, e: 1.2, a: 0.5 });
      g.terrien(404, y + 24, 98, { bras: [[0, 0.24, 0.16, 0.4, 0.04, 0.5], [0, 0.24, -0.16, 0.4, -0.04, 0.5]], bouche: "droit" });
      g.fleche([[268, y + 58], [310, y + 52], [350, y + 56]], { c: ROSE, e: 1.6 });
      g.y = y + 150;
      g.par("~Je les trouve reposants.~ Remarque non scientifique.", { couleur: GRIS });
      g.par("*À surveiller.* Leur chemin est clair, mais pour eux seuls. Vu d'en face, c'est abrupt.");
      rappel(g, "off", "ego", "Vidéo 38 : parti au milieu d'une phrase. *Celle de l'autre.*");
    },

    15(g) {
      g.jour("égocentrique + défensif");
      g.titre("Citadelles sélectives");
      g.par("Peu de monde, mais _choisi_. Ils fuient le bruit et le choc, et gardent leur monde intérieur bien fermé.");
      g.par("Dans les vidéos de fête, il faut les chercher au bord de l'image. Avec les leurs, c'est tout autre chose : plus aucun masque.");
      const y = g.y + 12;
      g.trait([[130, y + 124], [131, y + 24]], { c: ENCRE, e: 2 });
      [[131, 196], [328, 394]].forEach(([a, b]) => {
        const p = (b - a) / 3;
        g.trait([[a, y + 24], [a + p, y + 24]], { c: ENCRE, e: 2, j: 0.4 });
        g.trait([[a + p, y + 24], [a + p, y + 38]], { c: ENCRE, e: 2, j: 0.4 });
        g.trait([[a + p, y + 38], [a + 2 * p, y + 38]], { c: ENCRE, e: 2, j: 0.4 });
        g.trait([[a + 2 * p, y + 38], [a + 2 * p, y + 24]], { c: ENCRE, e: 2, j: 0.4 });
        g.trait([[a + 2 * p, y + 24], [b, y + 24]], { c: ENCRE, e: 2, j: 0.4 });
      });
      g.trait([[196, y + 24], [196, y + 46]], { c: ENCRE, e: 2 });
      g.trait([[196, y + 46], [328, y + 46]], { c: ENCRE, e: 2 });
      g.trait([[328, y + 46], [328, y + 24]], { c: ENCRE, e: 2 });
      g.trait([[394, y + 24], [394, y + 124]], { c: ENCRE, e: 2 });
      g.trait([[130, y + 124], [394, y + 125]], { c: ENCRE, e: 2 });
      g.terrien(228, y + 64, 58, { e: 1.7, bouche: "sourire", bras: [[0, 0.24, 0.2, 0.34, 0.34, 0.28], [0, 0.24, -0.12, 0.4, -0.14, 0.5]] });
      g.terrien(294, y + 64, 58, { e: 1.7, bouche: "sourire", miroir: true, bras: [[0, 0.24, 0.2, 0.34, 0.34, 0.28], [0, 0.24, -0.12, 0.4, -0.14, 0.5]] });
      g.y = y + 160;
      g.par("*À surveiller.* Leurs désaccords restent dedans. D'ici, on les croirait d'accord.");
      rappel(g, "def", "ego", "Pourquoi si peu de vidéos d'eux ? *Parce qu'ils ne se filment pas.*");
    },

    16(g) {
      g.jour("jour 5");
      g.titre("Ce que j'ignore encore", { taille: 39 });
      g.par("Quatre portraits, et déjà des terriens qui débordent. Deux d'une même page peuvent ne pas se ressembler du tout.");
      g.par("Il manque donc un geste. Ma piste : _leurs doigts_, quand ils les croisent. Quel index passe dessus ? Chaque page se couperait en deux. Noms provisoires :");
      const y0 = g.y + 4;
      [[12, "le challenger", "le tribal"], [13, "le relationnel", "l'idéaliste"], [14, "le narcissique", "le créatif"], [15, "le cartésien", "l'émotif"]].forEach(([p, a, b], i) => {
        const y = y0 + i * 43;
        g.par(`[p. ${p}>${p}]`, { x: g.x0 + 10, y, taille: 26, l: 90 });
        g.trait([[g.x0 + 84, y - 8], [g.x0 + 128, y - 18]], { e: 1.4 });
        g.trait([[g.x0 + 84, y - 8], [g.x0 + 128, y + 4]], { e: 1.4 });
        g.par(a, { x: g.x0 + 138, y: y - 8, taille: 25, l: 180 });
        g.par("ou  " + b, { x: g.x0 + 290, y: y + 4, taille: 25, l: 180 });
      });
      g.y = y0 + 4 * 43 + 14;
      g.par("À suivre dans le cahier II.");
      g.par("Ne pas oublier : rien ici n'est une certitude. Ce sont des pistes, vues de très loin, par quelqu'un qui n'a jamais rencontré un terrien.", { gras: 600 });
    },

    17(g) {
      /* creux laissé par la feuille du dessus : à peine visible tant qu'on ne frotte pas */
      window.Ecriture.empreinte(g.x, "rgba(255,252,240,.13)", 0.9, 0.9);
      window.Ecriture.empreinte(g.x, "rgba(110,80,40,.03)", -0.4, -0.4);
      g.jour("jour 6, la nuit");
      g.y = 110;
      g.par("Ce soir, j'ai regardé une vidéo jusqu'au bout, sans la mettre en pause. Avec le son.");
      g.par("Quelqu'un filmait le ciel depuis son jardin. Un point blanc passait, très haut, très vite. Une petite voix a demandé ce que c'était. Personne n'a su répondre.");
      g.par("C'était peut-être nous.");
      g.par("J'ai cherché quoi dessiner. Le terrien n'était pas à l'image : il tenait la caméra. Je n'ai vu de lui que ce qu'il regardait.");
      g.par("Et c'était moi.");
      g.par("Demain : les doigts.", { couleur: GRIS });
    },
  };

  /* Couverture : cuir et étiquette, quelques mots à la main */
  function couverture(x, l, h) {
    const { hasard, tuileGrain, Plume } = window.Ecriture;
    const r = hasard(5);
    const d = x.createLinearGradient(0, 0, l, h);
    d.addColorStop(0, "#4a3626"); d.addColorStop(0.6, "#38281c"); d.addColorStop(1, "#241912");
    x.fillStyle = d; x.fillRect(0, 0, l, h);
    x.globalAlpha = 0.9; x.fillStyle = x.createPattern(tuileGrain(), "repeat"); x.fillRect(0, 0, l, h); x.globalAlpha = 1;
    for (let i = 0; i < 900; i++) {              // grain du cuir
      x.fillStyle = r() > 0.5 ? "rgba(255,225,180,.035)" : "rgba(0,0,0,.09)";
      x.beginPath(); x.ellipse(r() * l, r() * h, 1 + r() * 4, 1 + r() * 2, r() * 3, 0, 7); x.fill();
    }
    for (let i = 0; i < 26; i++) {               // griffures
      x.strokeStyle = `rgba(240,205,150,${0.04 + r() * 0.08})`; x.lineWidth = 0.6 + r();
      const a = r() * l, b = r() * h; x.beginPath(); x.moveTo(a, b); x.lineTo(a + (r() - 0.5) * 90, b + (r() - 0.5) * 40); x.stroke();
    }
    const s = x.createLinearGradient(0, 0, 48, 0);
    s.addColorStop(0, "rgba(0,0,0,.6)"); s.addColorStop(0.55, "rgba(0,0,0,.18)"); s.addColorStop(0.75, "rgba(255,230,190,.08)"); s.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = s; x.fillRect(0, 0, 48, h);
    for (const f of [0.18, 0.5, 0.82]) {         // couture
      x.strokeStyle = "#c9b084"; x.lineWidth = 3.4; x.lineCap = "round";
      x.beginPath(); x.moveTo(3, h * f); x.lineTo(34, h * f + 1.5); x.stroke();
    }
    x.save();                                    // étiquette collée de travers
    x.translate(l / 2 + 14, h * 0.4); x.rotate(-0.022);
    x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 14; x.shadowOffsetY = 5;
    x.fillStyle = "#efe2c3"; x.fillRect(-178, -110, 356, 220);
    x.shadowColor = "transparent";
    x.fillStyle = x.createPattern(tuileGrain(), "repeat"); x.fillRect(-178, -110, 356, 220);
    x.strokeStyle = "rgba(130,96,48,.5)"; x.lineWidth = 1.4; x.strokeRect(-168, -100, 336, 200);
    const g = new Plume(x, 99);
    g.par("Terriens", { x: -142, y: -22, taille: 78, gras: 700, l: 330 });
    g.trait([[-140, -4], [-10, 3], [104, -6]], { c: ROSE, e: 3 });
    g.par("cahier I", { x: -138, y: 40, taille: 36, couleur: GRIS, l: 200 });
    g.par("Sora", { x: 64, y: 78, taille: 42, gras: 600, l: 200 });
    x.restore();
    x.save();
    x.globalAlpha = 0.78;
    const p = new Plume(x, 98);
    p.par("privé", { x: l - 138, y: h - 62, taille: 38, couleur: "#d9c39a", rot: -0.06, l: 200 });
    p.trait([[l - 138, h - 54], [l - 64, h - 58]], { c: "#d9c39a", e: 2 });
    x.restore();
  }

  window.PagesSora = { TOTAL: 17, RUBAN: 7, VIVANTE: 17, PAGES, couverture };
})();
