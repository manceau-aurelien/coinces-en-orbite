"use strict";
/* La main de Sora : écriture manuscrite, ratures et croquis, dessinés dans un canvas 2D.
   Une page mesure toujours 560 × 820 unités ; le livre choisit la finesse du rendu. */
(function () {
  const L = 560, H = 820;
  const ENCRE = "#2a2540", ROSE = "#c2234f", GRIS = "#574e5c";
  const POLICE = "Caveat, 'Segoe Print', cursive";

  function hasard(graine) {
    let a = graine >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Parchemin ---------- */
  let grain = null;
  function tuileGrain() {
    if (grain) return grain;
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const x = c.getContext("2d"), r = hasard(77), d = x.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = r();
      d.data[i] = 92; d.data[i + 1] = 66; d.data[i + 2] = 30;
      d.data[i + 3] = v > 0.5 ? (v - 0.5) * 34 : 0;
    }
    x.putImageData(d, 0, 0);
    x.lineCap = "round";
    for (let i = 0; i < 70; i++) {
      x.strokeStyle = `rgba(110,82,42,${0.04 + r() * 0.06})`;
      x.lineWidth = 0.5 + r() * 0.7;
      const px = r() * 256, py = r() * 256, a = r() * 6.28, l = 5 + r() * 16;
      x.beginPath(); x.moveTo(px, py);
      x.quadraticCurveTo(px + Math.cos(a) * l, py + Math.sin(a) * l, px + Math.cos(a + 0.5) * l * 1.6, py + Math.sin(a + 0.5) * l * 1.6);
      x.stroke();
    }
    return (grain = c);
  }

  function parchemin(x, graine, gauche) {
    const r = hasard(graine * 131 + 9);
    x.fillStyle = "#f1e5c9";
    x.fillRect(0, 0, L, H);
    for (let i = 0; i < 7; i++) {               // nuances de peau
      const px = r() * L, py = r() * H, ray = 120 + r() * 220;
      const g = x.createRadialGradient(px, py, 0, px, py, ray);
      g.addColorStop(0, r() > 0.5 ? "rgba(255,249,232,.5)" : "rgba(197,160,100,.13)");
      g.addColorStop(1, "rgba(220,190,140,0)");
      x.fillStyle = g;
      x.fillRect(0, 0, L, H);
    }
    x.fillStyle = x.createPattern(tuileGrain(), "repeat");
    x.fillRect(0, 0, L, H);
    const bords = [[0, 0, 0, 46], [0, H, 0, H - 46], gauche ? [0, 0, 40, 0] : [L, 0, L - 40, 0]];
    for (const b of bords) {                    // bords patinés (sauf côté couture)
      const g = x.createLinearGradient(...b);
      g.addColorStop(0, "rgba(140,98,44,.26)");
      g.addColorStop(0.35, "rgba(150,110,56,.09)");
      g.addColorStop(1, "rgba(150,110,56,0)");
      x.fillStyle = g;
      x.fillRect(0, 0, L, H);
    }
  }

  /* ---------- La plume ---------- */
  class Plume {
    constructor(x, num, budget) {
      this.x = x;
      this.num = num;
      this.gauche = num % 2 === 0;
      this.x0 = this.gauche ? 44 : 54;
      this.x1 = this.gauche ? L - 52 : L - 42;
      this.y = 62;
      this.r = hasard(num * 977 + 13);
      this.liens = [];
      this.texte = [];
      this.budget = budget === undefined ? Infinity : budget;
      this.depense = 0;
    }

    police(taille, gras) { this.x.font = `${gras || 500} ${taille}px ${POLICE}`; }

    /* Un mot : léger tremblé de la ligne, de l'inclinaison et de l'encre */
    mot(t, px, py, taille, couleur, gras) {
      const x = this.x, j = taille / 27;
      this.depense += t.length;
      const reste = this.budget - (this.depense - t.length);
      const r1 = this.r(), r2 = this.r(), r3 = this.r(), r4 = this.r();
      if (reste <= 0) return;
      x.save();
      x.translate(px, py + (r1 - 0.5) * 2.1 * j);
      x.rotate((r2 - 0.5) * 0.022);
      this.police(taille * (1 + (r3 - 0.5) * 0.045), gras);
      x.globalAlpha *= 0.84 + r4 * 0.16;
      x.fillStyle = couleur;
      if (reste < t.length) {
        x.beginPath();
        x.rect(-4, -taille * 1.2, (x.measureText(t).width + 4) * (reste / t.length), taille * 2);
        x.clip();
      }
      x.fillText(t, 0, 0);
      x.restore();
    }

    /* Texte avec : ~barré~  _souligné_  *encre rose*  [renvoi>12] */
    par(texte, o = {}) {
      const x = this.x;
      const taille = o.taille || 28, ligne = o.ligne || taille * 1.16, gras = o.gras || 500;
      const gauche = o.x === undefined ? this.x0 : o.x;
      const droite = o.l ? gauche + o.l : this.x1;
      const base = o.couleur || ENCRE;
      let py = o.y === undefined ? this.y : o.y;
      texte = texte.replace(/ ([:;?!»])/g, " $1").replace(/« /g, "« ");
      this.texte.push(texte);

      const segs = texte.split(/(~[^~]+~|_[^_]+_|\*[^*]+\*|\[[^\]]+>\d+\])/).filter(Boolean).map((s) => {
        let m;
        if ((m = s.match(/^~(.+)~$/))) return { t: m[1], style: "barre" };
        if ((m = s.match(/^_(.+)_$/))) return { t: m[1], style: "souligne" };
        if ((m = s.match(/^\*(.+)\*$/))) return { t: m[1], style: "rose" };
        if ((m = s.match(/^\[(.+)>(\d+)\]$/))) return { t: m[1], style: "lien", page: +m[2] };
        return { t: s, style: "" };
      });

      x.save();
      if (o.rot) { x.translate(gauche, py); x.rotate(o.rot); x.translate(-gauche, -py); }
      this.police(taille, gras);
      const espace = x.measureText(" ").width * 1.12;
      let cx = gauche + (o.retrait || 0), lignes = 0;
      const traits = [];
      for (const s of segs) {
        const mots = s.style === "lien" ? [s.t.replace(/ /g, " ")] : s.t.split(" ");
        let run = null;
        mots.forEach((m, i) => {
          if (i > 0) cx += espace;
          if (!m) return;
          this.police(taille, gras);
          const w = x.measureText(m).width;
          if (cx + w > droite && cx > gauche + 1) {
            if (run) { traits.push(run); run = null; }
            cx = gauche; lignes++;
            py += ligne + (this.r() - 0.5) * 1.6;
          }
          this.mot(m, cx, py, taille, s.style === "lien" || s.style === "rose" ? ROSE : s.style === "barre" ? "#4b4660" : base, gras);
          if (s.style && s.style !== "rose") {
            if (!run) run = { s, x0: cx, x1: cx + w, y: py, vu: this.depense <= this.budget };
            else run.x1 = cx + w;
          }
          cx += w;
        });
        if (run) traits.push(run);
      }
      for (const t of traits) {
        if (!t.vu) continue;
        if (t.s.style === "barre") {
          this.trait([[t.x0 - 1, t.y - taille * 0.22], [(t.x0 + t.x1) / 2, t.y - taille * 0.3], [t.x1 + 5, t.y - taille * 0.2]], { c: ENCRE, e: 1.7 });
          this.trait([[t.x0, t.y - taille * 0.16], [t.x1 + 3, t.y - taille * 0.31]], { c: ENCRE, e: 1.3 });
        } else {
          const c = t.s.style === "lien" ? ROSE : base;
          this.trait([[t.x0 - 1, t.y + 5], [(t.x0 + t.x1) / 2, t.y + 6.5], [t.x1 + 3, t.y + 4]], { c, e: 1.6 });
          if (t.s.style === "lien") this.liens.push({ x: t.x0 - 12, y: t.y - taille * 0.95, l: t.x1 - t.x0 + 24, h: taille * 1.5, page: t.s.page, t: t.s.t });
        }
      }
      x.restore();
      if (o.y === undefined) this.y = py + ligne + (o.apres === undefined ? 9 : o.apres);
      return py;
    }

    jour(t) {
      this.police(22, 500);
      const w = this.x.measureText(t).width * 1.03;
      this.par(t, { taille: 22, couleur: GRIS, y: 46, x: this.gauche ? this.x0 : this.x1 - w - 6, l: 300 });
    }

    titre(t, o = {}) {
      this.y = o.y || 88;
      const x = this.x;
      this.police(40, 700);
      const brut = t.replace(/[~_*]/g, "");
      const w = Math.min(x.measureText(brut).width, this.x1 - this.x0);
      this.par(t, { taille: o.taille || 40, gras: 700, apres: 2 });
      const y = this.y - (o.taille || 40) * 0.9;
      this.trait([[this.x0, y], [this.x0 + w * 0.5, y + 4], [this.x0 + w * 0.98, y - 1]], { c: ROSE, e: 2.1 });
      this.y += 8;
    }

    folio() {
      this.mot(String(this.num), this.gauche ? this.x0 : this.x1 - 18, H - 24, 24, GRIS, 500);
    }

    /* ---------- Crayon ---------- */
    trait(pts, o = {}) {
      if (this.depense > this.budget) return;
      const x = this.x, j = o.j === undefined ? 0.9 : o.j;
      x.save();
      x.strokeStyle = o.c || GRIS;
      x.lineWidth = o.e || 1.6;
      x.lineCap = x.lineJoin = "round";
      x.globalAlpha *= o.a || 0.88;
      const p = pts.map(([a, b]) => [a + (this.r() - 0.5) * 2 * j, b + (this.r() - 0.5) * 2 * j]);
      x.beginPath();
      x.moveTo(p[0][0], p[0][1]);
      if (p.length === 2) {
        const mx = (p[0][0] + p[1][0]) / 2 + (this.r() - 0.5) * 2.4 * j, my = (p[0][1] + p[1][1]) / 2 + (this.r() - 0.5) * 2.4 * j;
        x.quadraticCurveTo(mx, my, p[1][0], p[1][1]);
      } else {
        for (let i = 1; i < p.length - 1; i++)
          x.quadraticCurveTo(p[i][0], p[i][1], i === p.length - 2 ? p[i + 1][0] : (p[i][0] + p[i + 1][0]) / 2, i === p.length - 2 ? p[i + 1][1] : (p[i][1] + p[i + 1][1]) / 2);
      }
      if (o.plein) { x.fillStyle = o.plein; x.fill(); }
      x.stroke();
      x.restore();
    }

    rond(cx, cy, rx, ry, o = {}) {
      const pts = [], n = 16, depart = this.r() * 6.28;
      for (let i = 0; i <= n + 1; i++) {
        const a = depart + (i / n) * Math.PI * 2, k = 1 + (this.r() - 0.5) * (o.t || 0.035);
        pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * (ry || rx) * k]);
      }
      this.trait(pts, Object.assign({ j: 0.2 }, o));
    }

    fleche(pts, o = {}) {
      this.trait(pts, Object.assign({ e: 1.8 }, o));
      const n = pts.length, [bx, by] = pts[n - 1], [ax, ay] = pts[n - 2];
      const a = Math.atan2(by - ay, bx - ax), t = o.t || 10;
      this.trait([[bx - Math.cos(a - 0.5) * t, by - Math.sin(a - 0.5) * t], [bx, by]], Object.assign({}, o, { j: 0.3 }));
      this.trait([[bx - Math.cos(a + 0.5) * t, by - Math.sin(a + 0.5) * t], [bx, by]], Object.assign({}, o, { j: 0.3 }));
    }

    hachures(px, py, l, h, pas, o = {}) {
      for (let d = 0; d < l; d += pas) this.trait([[px + d, py + h], [px + d + h * 0.5, py]], Object.assign({ e: 0.9, a: 0.45 }, o));
    }

    /* Terrien bâton. bras : liste de segments relatifs [x1,y1,x2,y2…] en fraction de la taille */
    terrien(px, py, t, o = {}) {
      const c = o.c || ENCRE, e = o.e || 2, s = o.miroir ? -1 : 1;
      const P = (a, b) => [px + a * t * s, py + b * t];
      this.rond(px, py, t * 0.15, t * 0.17, { c, e });
      this.trait([P(0, 0.17), P(0.01, 0.4), P(0, 0.6)], { c, e });
      this.trait([P(0, 0.6), P(-0.09, 0.8), P(-0.12, 1)], { c, e });
      this.trait([P(0, 0.6), P(0.08, 0.8), P(0.12, 1)], { c, e });
      (o.bras || []).forEach((b) => {           // épaule, coude, main : des segments, pas une courbe
        for (let i = 0; i + 3 < b.length; i += 2) this.trait([P(b[i], b[i + 1]), P(b[i + 2], b[i + 3])], { c, e, j: 0.6 });
      });
      if (o.yeux !== false) {
        this.trait([P(0.02, -0.04), P(0.03, -0.02)], { c, e: e * 1.2, j: 0.1 });
        this.trait([P(0.09, -0.04), P(0.1, -0.02)], { c, e: e * 1.2, j: 0.1 });
      }
      if (o.bouche) this.trait(o.bouche === "sourire" ? [P(-0.01, 0.05), P(0.06, 0.1), P(0.11, 0.05)] : o.bouche === "grimace" ? [P(-0.02, 0.08), P(0.02, 0.05), P(0.06, 0.09), P(0.11, 0.05)] : [P(0, 0.07), P(0.1, 0.07)], { c, e: e * 0.85, j: 0.3 });
    }

    /* Vidéo mise en pause, recopiée au crayon */
    video(nom, px, py, l, h, o = {}) {
      const x = this.x, img = window.Ecriture.images[nom], rot = o.rot || 0;
      this.papier(px - 8, py - 34, l + 16, h + 44, rot, () => {});
      x.save();
      x.translate(px + l / 2, py + h / 2); x.rotate(rot); x.translate(-px - l / 2, -py - h / 2);
      if (img && this.depense <= this.budget) {
        const k = ((l - 6) / img.width) * 1.16;   // cadré comme une vidéo : buste serré, coudes au bord
        x.save();
        x.beginPath(); x.rect(px + 2, py + 2, l - 4, h - 33); x.clip();
        x.drawImage(img, px + (l - img.width * k) / 2, py - 2, img.width * k, img.height * k);
        x.restore();
      }
      for (let i = 0; i < 2; i++) {
        this.trait([[px, py], [px + l, py + 1]], { c: ENCRE });
        this.trait([[px + l, py], [px + l - 1, py + h]], { c: ENCRE });
        this.trait([[px + l, py + h], [px, py + h - 1]], { c: ENCRE });
        this.trait([[px, py + h], [px + 1, py]], { c: ENCRE });
      }
      const by = py + h - 15;
      this.trait([[px + 2, py + h - 30], [px + l - 2, py + h - 30]], { c: GRIS, e: 1.1 });
      this.trait([[px + 12, by - 6], [px + 12, by + 6]], { c: ENCRE, e: 3.2, j: 0.3 });
      this.trait([[px + 20, by - 6], [px + 20, by + 6]], { c: ENCRE, e: 3.2, j: 0.3 });
      const b0 = px + 34, b1 = px + l - 54, pos = b0 + (b1 - b0) * (o.p || 0.4);
      this.trait([[b0, by], [b1, by]], { c: GRIS, e: 1.4 });
      this.trait([[b0, by], [pos, by]], { c: ROSE, e: 2.6, j: 0.4 });
      this.rond(pos, by, 4, 4, { c: ROSE, e: 1.6, plein: ROSE });
      this.mot(o.temps || "0:00", px + l - 44, by + 7, 21, GRIS, 500);
      if (o.n) this.mot("vidéo " + o.n, px + 4, py - 9, 21, GRIS, 500);
      x.restore();
    }

    /* Bout de papier collé au ruban adhésif, un peu de travers */
    papier(px, py, l, h, rot, dessin) {
      if (this.depense > this.budget) return;
      const x = this.x;
      x.save();
      x.translate(px + l / 2, py + h / 2);
      x.rotate(rot);
      x.translate(-l / 2, -h / 2);
      x.shadowColor = "rgba(70,44,16,.42)"; x.shadowBlur = 9; x.shadowOffsetX = 2; x.shadowOffsetY = 4;
      x.fillStyle = "#f8f1de";
      x.beginPath();                            // bord déchiré
      x.moveTo(0, 0);
      for (let i = 1; i <= 12; i++) x.lineTo((l * i) / 12, (this.r() - 0.5) * 3);
      for (let i = 1; i <= 8; i++) x.lineTo(l + (this.r() - 0.5) * 3, (h * i) / 8);
      for (let i = 11; i >= 0; i--) x.lineTo((l * i) / 12, h + (this.r() - 0.5) * 5);
      x.closePath();
      x.fill();
      x.shadowColor = "transparent";
      x.save(); x.clip(); x.globalAlpha = 0.6; x.fillStyle = x.createPattern(tuileGrain(), "repeat"); x.fillRect(0, 0, l, h); x.restore();
      dessin(x);
      for (const [ax, ay, ar] of [[8, 4, -0.62], [l - 8, 5, 0.58]]) {
        x.save(); x.translate(ax, ay); x.rotate(ar);
        x.fillStyle = "rgba(214,188,128,.58)"; x.fillRect(-27, -9, 54, 18);
        x.fillStyle = "rgba(255,246,214,.28)"; x.fillRect(-27, -9, 54, 5);
        x.restore();
      }
      x.restore();
    }

    tache(px, py, t) {
      const x = this.x;
      x.save();
      x.fillStyle = ENCRE;
      for (let i = 0; i < 9; i++) {
        const a = this.r() * 6.28, d = i < 3 ? this.r() * t * 0.4 : t * (0.8 + this.r() * 1.5);
        x.globalAlpha = i < 3 ? 0.8 : 0.6;
        x.beginPath();
        x.arc(px + Math.cos(a) * d, py + Math.sin(a) * d, i < 3 ? t * (0.6 + this.r() * 0.4) : t * (0.08 + this.r() * 0.16), 0, 7);
        x.fill();
      }
      x.restore();
    }

    /* Bâtons de comptage */
    batons(px, py, n, o = {}) {
      for (let i = 0; i < n; i++) {
        const g = Math.floor(i / 5), k = i % 5, bx = px + g * 40 + k * 7;
        if (k === 4) this.trait([[bx - 32, py + 4], [bx - 1, py - 20]], { c: ENCRE, e: 1.7 });
        else this.trait([[bx, py + 4], [bx + 1, py - 18]], { c: ENCRE, e: 1.7 });
      }
    }
  }

  /* Le message écrit sur une autre feuille, dont le creux a marqué la dernière page.
     Pour qui a pris le cahier, c'est le code de la planque de Sora : le vaisseau le demande à la base
     (code_du_cahier) et le passe dans l'adresse (#creux=…). Sans lui, la phrase d'origine. */
  const CREUX = (() => { try { return (new URLSearchParams(location.hash.slice(1)).get("creux") || "").replace(/[^A-Za-z0-9-]/g, "").slice(0, 12); } catch (e) { return ""; } })();
  const MESSAGE = CREUX ? [[CREUX, 118, 708]] : [["Certains terriens", 92, 664], ["sont bien curieux", 124, 736]];
  function empreinte(x, couleur, dx, dy) {
    x.save();
    x.translate(dx || 0, dy || 0);
    x.fillStyle = couleur;
    x.font = `600 62px ${POLICE}`;
    for (const [t, px, py] of MESSAGE) { x.save(); x.translate(px, py); x.rotate(-0.035); x.fillText(t, 0, 0); x.restore(); }
    x.restore();
  }

  window.Ecriture = { MESSAGE, empreinte, L, H, ENCRE, ROSE, GRIS, Plume, parchemin, hasard, tuileGrain, images: {} };
})();
