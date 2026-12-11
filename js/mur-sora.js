"use strict";
/* =====================================================================
   LE MUR DE SORA (salon CA-4, vu en se retournant)
   Six jours de recherche. Les captures communes glissent d'une organisation à l'autre.
   Données : mur/*.webp (vidéos CC BY ; visages des passants floutés), mur/sources.json (crédits), mur/Caveat.woff2.
   ===================================================================== */
(() => {
  const W = 2400, W6 = 3050, H = 1350, K = 1.6;      // au jour 6, la vue s'élargit jusqu'à l'étagère
  const largeur = (j) => (j === 6 ? W6 : W);            // K : finesse des cartes (pixels par unité du mur)
  const BLANC = "#eef2f7", ROSE = "#f43f5e", VIOLET = "#b69cff", JAUNE = "#ffd38a";
  const NOMS_JOURS = ["jour 1", "jour 2", "jour 3", "jour 4", "jour 5", "jour 6"];
  const JOUR_MAX = 6;                             // vrai site : seulement les jours déjà racontés (jusqu'au cahier I sur l'étagère)
  const $ = (s) => document.querySelector(s);
  let x = null, r = Math.random, A = 1;           // contexte, hasard du jour, opacité de la passe
  let pret = null, SRC = {}, IMG = {}, fond = null;
  const cartes = new Map();                       // clé → { canvas, gx, gy } (carte dessinée une fois)
  let passe = null;                               // { communs:Set, pose:(cle)=>pose|null, montrer:(cle)=>bool }
  let touches = [];                               // zones touchables du jour affiché
  let jour = 1, vue = { s: 1, tx: 0, ty: 0 }, cible = null, anim = null;
  let toile, ctx, dpr = 1, CW = 0, CH = 0;

  const ga = (v) => { x.globalAlpha = v * A; };
  const hasard = (g) => { let a = g >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const graine = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

  /* ---------- Matériaux ---------- */
  function dessinerFond() {
    const c = document.createElement("canvas");
    c.width = W6; c.height = H;
    const f = c.getContext("2d"), rr = hasard(11), W = W6;
    const g = f.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#1d2c3d"); g.addColorStop(1, "#132030");
    f.fillStyle = g; f.fillRect(0, 0, W, H);
    for (let i = 0; i < 1400; i++) { f.fillStyle = rr() > 0.5 ? "rgba(255,255,255,.018)" : "rgba(0,0,0,.05)"; f.fillRect(rr() * W, rr() * H, 1 + rr() * 60, 1); }
    for (let px = 0; px <= W; px += 600) {
      f.fillStyle = "rgba(0,0,0,.35)"; f.fillRect(px - 3, 0, 6, H);
      f.fillStyle = "rgba(255,255,255,.05)"; f.fillRect(px + 3, 0, 2, H);
      for (let py = 40; py < H; py += 210) { f.fillStyle = "#2b3d52"; f.beginPath(); f.arc(px + 16, py, 5, 0, 7); f.fill(); }
    }
    f.fillStyle = "#0e1824"; f.fillRect(0, 0, W, 26);
    f.fillStyle = "#394d63"; f.fillRect(0, 26, W, 4);
    f.fillStyle = "#0c141e"; f.fillRect(0, H - 40, W, 40);
    const v = f.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.75);
    v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.45)");
    f.fillStyle = v; f.fillRect(0, 0, W, H);
    return c;
  }

  function feutre(t, px, py, o = {}) {
    const taille = o.taille || 44;
    x.save();
    x.translate(px, py); x.rotate(o.rot || 0);
    x.font = `${o.gras || 600} ${taille}px Caveat`;
    x.fillStyle = o.c || BLANC;
    x.textAlign = o.centre ? "center" : "left";
    if (o.efface) { ga(0.15); x.fillText(t, 0, 0); }
    else { ga(o.a || 0.93); x.fillText(t, 0, 0); }
    const l = x.measureText(t).width;
    x.restore();
    return l;
  }
  function trait(pts, o = {}) {
    x.save();
    x.strokeStyle = o.c || BLANC; x.lineWidth = o.e || 4; x.lineCap = x.lineJoin = "round";
    ga(o.a || (o.efface ? 0.12 : 0.9));
    const p = pts.map(([a, b]) => [a + (r() - 0.5) * 2, b + (r() - 0.5) * 2]);
    x.beginPath(); x.moveTo(...p[0]);
    if (p.length === 2 || o.droit) for (let i = 1; i < p.length; i++) x.lineTo(...p[i]);
    else for (let i = 1; i < p.length - 1; i++) x.quadraticCurveTo(p[i][0], p[i][1], i === p.length - 2 ? p[i + 1][0] : (p[i][0] + p[i + 1][0]) / 2, i === p.length - 2 ? p[i + 1][1] : (p[i][1] + p[i + 1][1]) / 2);
    x.stroke(); x.restore();
  }
  function fleche(pts, o = {}) {
    trait(pts, o);
    const n = pts.length, [bx, by] = pts[n - 1], [ax, ay] = pts[n - 2], a = Math.atan2(by - ay, bx - ax), t = o.t || 22;
    trait([[bx - Math.cos(a - 0.45) * t, by - Math.sin(a - 0.45) * t], [bx, by], [bx - Math.cos(a + 0.45) * t, by - Math.sin(a + 0.45) * t]], o);
  }
  function rond(cx, cy, rx, ry, o = {}) {
    const p = [];
    for (let i = 0; i <= 26; i++) { const a = -0.4 + (i / 24) * Math.PI * 2; p.push([cx + Math.cos(a) * rx * (1 + (r() - 0.5) * 0.04), cy + Math.sin(a) * ry * (1 + (r() - 0.5) * 0.04)]); }
    trait(p, o);
  }
  function barrer(px, py, l) { trait([[px - 6, py - 14], [px + l / 2, py - 20], [px + l + 8, py - 12]], { c: ROSE, e: 4 }); }
  function aimant(c2, px, py, c) {
    c2.save();
    c2.shadowColor = "rgba(0,0,0,.6)"; c2.shadowBlur = 8; c2.shadowOffsetY = 4;
    const g = c2.createRadialGradient(px - 4, py - 5, 1, px, py, 15);
    g.addColorStop(0, c === "violet" ? "#d7c8ff" : "#ff8fa3"); g.addColorStop(1, c === "violet" ? "#7c3aed" : "#c2234f");
    c2.fillStyle = g; c2.beginPath(); c2.arc(px, py, 15, 0, 7); c2.fill();
    c2.restore();
  }
  function ruban(c2, px, py, rot, l) {
    c2.save(); c2.translate(px, py); c2.rotate(rot);
    c2.fillStyle = "rgba(232,214,170,.72)"; c2.fillRect(-(l || 70) / 2, -13, l || 70, 26);
    c2.fillStyle = "rgba(255,255,255,.18)"; c2.fillRect(-(l || 70) / 2, -13, l || 70, 7);
    c2.restore();
  }
  function trace(px, py, l, h, rot) {
    x.save(); x.translate(px, py); x.rotate(rot || 0);
    ga(1); x.fillStyle = "rgba(255,255,255,.035)"; x.fillRect(0, 0, l, h);
    x.fillStyle = "rgba(220,200,160,.33)";
    for (const [a, b] of [[0, 0], [l, 0], [0, h], [l, h]]) { x.save(); x.translate(a, b); x.rotate(0.6 + r()); x.fillRect(-22, -6, 30 + r() * 14, 12); x.restore(); }
    x.restore();
  }
  function fil(a, b) {
    x.save(); x.strokeStyle = "#ff6b81"; x.lineWidth = 2.5; ga(0.85);
    x.beginPath(); x.moveTo(...a); x.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 60, b[0], b[1]); x.stroke(); x.restore();
    x.save(); ga(1); aimant(x, a[0], a[1], "violet"); aimant(x, b[0], b[1], "violet"); x.restore();
  }
  /* L'étagère du jour 6, à droite du mur, et le cahier de Sora qu'on peut emporter */
  let carteCahier = null;
  function dessinerCahier() {
    if (carteCahier) return carteCahier;
    const l = 190, h = 262, m = 24, c = document.createElement("canvas");
    c.width = (l + 2 * m) * K; c.height = (h + 2 * m) * K;
    const g = c.getContext("2d");
    g.scale(K, K); g.translate(m, m);
    g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 14; g.shadowOffsetX = 6; g.shadowOffsetY = 8;
    const d = g.createLinearGradient(0, 0, l, h); d.addColorStop(0, "#4a3626"); d.addColorStop(1, "#241912");
    g.fillStyle = d; g.fillRect(0, 0, l, h);
    g.shadowColor = "transparent";
    g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(0, 0, 14, h);
    g.strokeStyle = "#c9b084"; g.lineWidth = 2.4; for (const f of [0.2, 0.5, 0.8]) { g.beginPath(); g.moveTo(2, h * f); g.lineTo(13, h * f); g.stroke(); }
    g.save(); g.translate(l / 2 + 6, h * 0.42); g.rotate(-0.025);
    g.fillStyle = "#efe2c3"; g.fillRect(-70, -46, 140, 92);
    g.font = "700 34px Caveat"; g.fillStyle = "#2a2540"; g.textAlign = "center"; g.fillText("Terriens", 0, -6);
    g.strokeStyle = "#c2234f"; g.lineWidth = 2; g.beginPath(); g.moveTo(-50, 2); g.lineTo(48, 0); g.stroke();
    g.font = "500 20px Caveat"; g.fillStyle = "#574e5c"; g.fillText("cahier I · Sora", 0, 28);
    g.restore();
    g.font = "600 20px Caveat"; g.fillStyle = "#d9c39a"; g.textAlign = "right"; g.fillText("privé", l - 12, h - 14);
    carteCahier = { canvas: c, l, h, m };
    return carteCahier;
  }
  function etagere() {
    const X = 2520, L = 460;
    x.save(); ga(1);
    for (const px of [X + 20, X + L - 20]) { x.fillStyle = "#0e1824"; x.fillRect(px - 6, 360, 12, 860); }
    [520, 830, 1140].forEach((py) => {
      x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(X - 8, py + 14, L + 16, 18);
      const g = x.createLinearGradient(0, py - 14, 0, py + 14); g.addColorStop(0, "#5a6f86"); g.addColorStop(1, "#2b3d52");
      x.fillStyle = g; x.fillRect(X - 14, py - 14, L + 28, 26);
    });
    /* haut : un pot de feutres ; bas : la pile des captures imprimées */
    x.fillStyle = "#394d63"; x.fillRect(X + 60, 430, 70, 76);
    [["#f43f5e", -18], ["#b69cff", 0], ["#eef2f7", 16], ["#ffd38a", 30]].forEach(([c, dx], i) => { x.fillStyle = c; x.fillRect(X + 72 + i * 14, 392 + (i % 2) * 10, 10, 50); });
    for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? "#e9e4da" : "#f4f1ea"; x.save(); x.translate(X + 250, 1110 - i * 7); x.rotate((r() - 0.5) * 0.08); x.fillRect(-110, -10, 220, 12); x.restore(); }
    x.restore();
    const pris = window.Inventaire && Inventaire.possede("cahier_sora");
    const cx = X + 240, cy = 816 - 131;
    if (pris) {
      x.save(); ga(1); x.strokeStyle = "rgba(255,255,255,.12)"; x.setLineDash([10, 10]); x.lineWidth = 3; x.strokeRect(cx - 95, cy - 131, 190, 262); x.restore();
      codeBarres(cx, cy + 10);                     // planque de Sora : caché jusque-là par le cahier
      touches.push({ type: "serrure", cx, cy, rot: 0, l: 190, h: 262, dy: 0 });
    } else {
      const c = dessinerCahier();
      x.save(); x.translate(cx, cy); x.rotate(-0.03); ga(1);
      x.drawImage(c.canvas, -c.l / 2 - c.m, -c.h / 2 - c.m, c.l + 2 * c.m, c.h + 2 * c.m);
      x.restore();
      touches.push({ type: "carnet", cx, cy, rot: -0.03, l: c.l, h: c.h, dy: 0 });
    }
  }
  /* Le petit code-barres collé au fond de l'étagère, là où était le cahier */
  function codeBarres(cx, cy) {
    x.save(); ga(1); x.translate(cx, cy); x.rotate(0.03);
    x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 8; x.shadowOffsetY = 3;
    x.fillStyle = "#f4f1ea"; x.fillRect(-62, -40, 124, 80);
    x.shadowColor = "transparent";
    let bx = -52, n = 7;
    x.fillStyle = "#1b2433";
    while (bx < 50) { const w = 1 + ((n = (n * 13 + 5) % 17) % 3); if (n % 2) x.fillRect(bx, -30, w * 1.5, 46); bx += (w + 1) * 1.5; }
    x.font = "11px monospace"; x.textAlign = "center"; x.fillText("3 760223 017066", 0, 32);
    x.restore();
    feutre("?", cx + 70, cy - 46, { taille: 40, c: ROSE });
  }
  /* La serrure : même fenêtre que la loupe. Le code n'est que dans la base (supabase/planque.sql, ouvrir_planque). */
  function ouvrirSerrure() {
    $("#mur-loupe-img").removeAttribute("src");
    $("#mur-loupe-img").classList.remove("cahier");
    $("#mur-loupe-note").hidden = false;
    $("#mur-loupe-note").textContent = "Derrière le cahier, une petite serrure à chiffres.";
    $("#mur-loupe-source").innerHTML = `<form class="mur-serrure" autocomplete="off"><input maxlength="12" spellcheck="false" placeholder="XXXX-XXXX" aria-label="Code de la serrure"><button>Ouvrir</button></form><p class="mur-serrure-err" aria-live="polite"></p>`;
    $("#mur-loupe").hidden = false;
    const f = $(".mur-serrure"), err = $(".mur-serrure-err"), bouton = f.querySelector("button");
    f.querySelector("input").focus();
    const secouer = (msg) => { err.textContent = msg; f.classList.remove("secoue"); void f.offsetWidth; f.classList.add("secoue"); };
    f.onsubmit = async (ev) => {
      ev.preventDefault();
      const v = f.querySelector("input").value.toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (!v) return;
      if (!window.Compte || !Compte.user || !Compte.sb) return secouer("La serrure ne répond qu'aux terriens connectés au réseau du bord.");
      bouton.disabled = true;
      try {
        const { data, error } = await Compte.sb.rpc("ouvrir_planque", { p_code: v });
        if (error) throw error;
        if (data === true) {
          try { localStorage.setItem("planque-sora", JSON.stringify({ ouvert: true, code: v })); } catch (e) {}
          return location.assign("planque/index.html?entree");
        }
        secouer("La serrure ne bouge pas.");
      } catch (e) {
        secouer(/trop d/.test(String(e && e.message)) ? "La serrure est bloquée. Réessayez dans une heure." : "La serrure ne répond pas. Réessayez.");
      } finally { bouton.disabled = false; }
    };
  }
  function titreJour(t, s) { feutre(t, 60, 92, { taille: 64, gras: 700 }); if (s) feutre(s, 62, 140, { taille: 36, c: VIOLET }); }

  /* ---------- Cartes : captures et feuilles, dessinées une fois puis posées ---------- */
  function cartePhoto(nom, l, o) {
    const cle = `p:${nom}:${l}:${JSON.stringify(o)}`;
    if (cartes.has(cle)) return cartes.get(cle);
    const im = IMG[nom], h = l * (im.height / im.width), rr = hasard(graine(cle));
    const lw = Math.max(l + 80, 560), haut = h / 2 + 50, bas = h / 2 + 150;
    const c = document.createElement("canvas");
    c.width = Math.ceil(lw * K); c.height = Math.ceil((haut + bas) * K);
    const g = c.getContext("2d");
    g.scale(K, K); g.translate(lw / 2, haut);
    g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 16; g.shadowOffsetX = 6; g.shadowOffsetY = 10;
    g.fillStyle = "#f4f1ea"; g.fillRect(-l / 2 - 9, -h / 2 - 9, l + 18, h + (o.legende ? 46 : 18));
    g.shadowColor = "transparent";
    g.drawImage(im, -l / 2, -h / 2, l, h);
    g.lineCap = "round";
    if (o.legende) { g.font = "600 26px Caveat"; g.fillStyle = "#2a2540"; g.textAlign = "center"; g.fillText(o.legende, 0, h / 2 + 30); }
    if (o.barre) { g.strokeStyle = ROSE; g.lineWidth = 6; g.globalAlpha = 0.9; g.beginPath(); g.moveTo(-l / 2 - 10, -h / 2 - 10); g.lineTo(l / 2 + 10, h / 2 + 10); g.moveTo(l / 2 + 10, -h / 2 - 10); g.lineTo(-l / 2 - 10, h / 2 + 10); g.stroke(); g.globalAlpha = 1; }
    if (o.ruban) { ruban(g, -l / 2 + 10, -h / 2 - 4, -0.5); ruban(g, l / 2 - 10, -h / 2 - 4, 0.5); }
    else aimant(g, o.ax || 0, -h / 2 - 2, o.aimant);
    if (o.note) {
      g.save(); g.translate(o.nx || 0, h / 2 + (o.legende ? 76 : 50) + (o.ny || 0)); g.rotate((rr() - 0.5) * 0.05);
      g.font = "600 36px Caveat"; g.fillStyle = o.nc || ROSE; g.textAlign = "center"; g.globalAlpha = 0.95; g.fillText(o.note, 0, 0); g.restore();
    }
    const carte = { canvas: c, lw, haut, bas, l, h };
    cartes.set(cle, carte);
    return carte;
  }
  function poserCarte(carte, cx, cy, rot, alpha, s) {
    x.save(); x.translate(cx, cy); x.rotate(rot); if (s && s !== 1) x.scale(s, s);
    ga(alpha); x.drawImage(carte.canvas, -carte.lw / 2, -carte.haut, carte.lw, carte.haut + carte.bas);
    x.restore();
  }
  let occ = {};
  function photo(nom, cx, cy, l, rot, o = {}) {
    rot = rot || 0;
    const k = (occ[nom] = (occ[nom] || 0) + 1), cle = `${nom}#${k}`;
    r(); // garde la même suite de hasard que la version imprimée
    const carte = cartePhoto(nom, l, o);
    if (passe && passe.releve) passe.releve.push({ cle, nom, cx, cy, l, rot, carte });
    if (passe && passe.ignorer && passe.ignorer.has(cle)) return carte.h;
    const p = passe && passe.pose ? passe.pose(cle) : null;
    if (p) poserCarte(p.carte, p.cx, p.cy, p.rot, 1, p.s);
    else poserCarte(carte, cx, cy, rot, 1);
    touches.push({ type: "photo", nom, note: o.note || o.legende || "", cx, cy, rot, l: l + 18, h: carte.h + (o.legende ? 46 : 18), dy: (o.legende ? 14 : 0) });
    return carte.h;
  }
  let nFeuille = 0;
  function feuille(px, py, l, h, rot, ecrire, o = {}) {
    const cle = `f:${jour}:${nFeuille++}:${l}x${h}`;
    let carte = cartes.get(cle);
    if (!carte) {
      const c = document.createElement("canvas"), m = 30;
      c.width = Math.ceil((l + 2 * m) * K); c.height = Math.ceil((h + 2 * m) * K);
      const g = c.getContext("2d");
      g.scale(K, K); g.translate(m, m);
      g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 14; g.shadowOffsetX = 5; g.shadowOffsetY = 9;
      g.fillStyle = "#f1e5c9"; g.fillRect(0, 0, l, h);
      g.shadowColor = "transparent";
      g.globalAlpha = 0.7; g.fillStyle = g.createPattern(window.Ecriture.tuileGrain(), "repeat"); g.fillRect(0, 0, l, h); g.globalAlpha = 1;
      if (o.lignes) { g.strokeStyle = "rgba(90,120,170,.22)"; g.lineWidth = 1.5; for (let y = 70; y < h - 10; y += 34) { g.beginPath(); g.moveTo(10, y); g.lineTo(l - 10, y); g.stroke(); } }
      const p = new window.Ecriture.Plume(g, 3);
      p.x0 = 22; p.x1 = l - 20;
      ecrire(p, l, h);
      if (o.ruban) { ruban(g, 16, 6, -0.6, 60); ruban(g, l - 10, 10, 0.5, 60); } else aimant(g, l / 2, 4, o.aimant);
      carte = { canvas: c, m };
      cartes.set(cle, carte);
    }
    x.save(); x.translate(px, py); x.rotate(rot || 0); ga(1);
    x.drawImage(carte.canvas, -carte.m, -carte.m, l + 2 * carte.m, h + 2 * carte.m);
    x.restore();
    touches.push({ type: o.sources ? "sources" : "feuille", cx: px + l / 2, cy: py + h / 2, rot: rot || 0, l, h, dy: 0 });
  }
  function mesSources() {
    feuille(2150, 44, 210, 112, 0.025, (g) => {
      g.par("mes sources", { y: 40, taille: 30, gras: 700 });
      g.par("vidéos terriennes, licence libre", { y: 76, taille: 22, l: 180, couleur: "#574e5c" });
    }, { sources: true, ruban: true });
  }

  /* ---------- Les six jours (mêmes planches que le dossier Sora-Profil-Gestuel/mur) ---------- */
  const JOURS = {
    1() {
      titreJour("jour 1", "tout regarder, dans l'ordre");
      fleche([[120, 230], [1200, 222], [2260, 232]], { c: VIOLET, e: 4 });
      feutre("vidéo 1", 120, 210, { taille: 30, c: VIOLET }); feutre("vidéo 40", 1990, 210, { taille: 30, c: VIOLET });
      const L = [["rue-deux-rires", 230, 400, "elles rient en même temps"], ["salon-mains-qui-parlent", 590, 420, "les mains parlent aussi"], ["rue-grande-bouche", 950, 395, "?!"], ["foule-arret-bus", 1310, 415, "ils attendent, tous"],
        ["fauteuil-yeux-fermes", 1670, 400, "yeux fermés pour parler"], ["rue-sourire", 2040, 420, "sourire poli ?"],
        ["salon-ecoute", 230, 820, "écoute"], ["bureau-vu-du-haut", 590, 840, "se tient la tête"], ["rue-trio", 950, 815, "3 terriens, 3 rires"], ["tel-manteau", 1310, 830, "téléphone"],
        ["attente-silhouette", 1670, 815, "seul"], ["bras-polo-orange", 2040, 835, "bras croisés, face à la mer"]];
      L.forEach(([n, cx, cy, note], i) => photo(n, cx, cy, 300, (r() - 0.5) * 0.08, { note, ruban: i % 3 === 1 }));
      feutre("Que font-ils sans y penser ?", W / 2, 1150, { taille: 76, gras: 700, centre: true, c: ROSE });
      trait([[700, 1170], [1200, 1180], [1700, 1168]], { c: ROSE, e: 5 });
      feuille(1960, 1060, 340, 230, 0.03, (g) => {
        g.par("Méthode", { y: 50, taille: 34, gras: 700 });
        g.par("couper le son, ne pas écouter : regarder, pause, dessiner", { y: 92, taille: 28, l: 300 });
      });
      feutre("sourires ? regards ? mains ?", 120, 1250, { taille: 38, c: JAUNE, rot: -0.02 });
    },
    2() {
      titreJour("jour 2", "par geste : lequel est vrai ?");
      const cols = ["sourires", "regards", "mains", "bras croisés", "téléphone"], X0 = 110, CW2 = 440;
      cols.forEach((c, i) => {
        const cx = X0 + i * CW2 + CW2 / 2;
        feutre(c, cx, 250, { taille: 50, gras: 700, centre: true, c: i >= 3 ? ROSE : BLANC });
        if (i) trait([[X0 + i * CW2, 200], [X0 + i * CW2 + 4, 1060]], { c: BLANC, e: 3, a: 0.5 });
      });
      feutre("sans y penser · visible · toujours pareil", W / 2, 175, { taille: 36, c: VIOLET, centre: true });
      [["non oui non", 0], ["non non non", 1], ["oui oui ?", 2], ["oui oui oui", 3], ["oui oui oui", 4]].forEach(([t, i]) => feutre(t, X0 + i * CW2 + CW2 / 2, 300, { taille: 30, centre: true, c: JAUNE }));
      photo("rue-sourire", X0 + 220, 470, 300, -0.04); photo("rue-deux-rires", X0 + 220, 760, 300, 0.03);
      photo("fauteuil-yeux-fermes", X0 + CW2 + 220, 480, 300, 0.03); photo("rue-grande-bouche", X0 + CW2 + 220, 770, 300, -0.03);
      photo("salon-mains-qui-parlent", X0 + 2 * CW2 + 220, 470, 300, 0.02); photo("bureau-vu-du-haut", X0 + 2 * CW2 + 220, 760, 300, -0.03, { note: "trop variable" });
      photo("bras-polo-orange", X0 + 3 * CW2 + 220, 460, 300, -0.02, { ruban: true }); photo("bras-chemise-orange", X0 + 3 * CW2 + 220, 760, 300, 0.04);
      photo("tel-manteau", X0 + 4 * CW2 + 220, 470, 300, 0.03); photo("tel-fenetre-lunettes", X0 + 4 * CW2 + 220, 760, 300, -0.03, { ruban: true });
      for (const i of [0, 1]) { const a = X0 + i * CW2 + 30, b = X0 + (i + 1) * CW2 - 30; trait([[a, 360], [b, 1000]], { c: ROSE, e: 9 }); trait([[b, 360], [a, 1000]], { c: ROSE, e: 9 }); }
      feutre("ils les fabriquent", X0 + 220, 1060, { taille: 36, c: ROSE, centre: true }); feutre("trop rapides", X0 + CW2 + 220, 1060, { taille: 36, c: ROSE, centre: true });
      feutre("le même terrien : 10 fois sur 10 du même côté", X0 + 4 * CW2, 1000, { taille: 40, c: BLANC, centre: true });
      trait([[X0 + 3 * CW2 + 40, 1022], [X0 + 4 * CW2, 1030], [X0 + 5 * CW2 - 40, 1020]], { c: ROSE, e: 5 });
      feutre("la nuit :", 140, 1150, { taille: 40, c: VIOLET });
      photo("ecrit-main-gauche", 470, 1190, 220, 0.05, { ruban: true }); photo("ecrit-plume-droite", 760, 1190, 220, -0.04, { ruban: true });
      feutre("et s'ils écrivaient avec l'autre main ?", 1500, 1215, { taille: 46, c: JAUNE });
      fil([X0 + 3 * CW2 + 60, 470], [X0 + 3 * CW2 + 60, 760]);
      feutre("même bras,", X0 + 2 * CW2 + 150, 1180, { taille: 38, c: "#ff8fa3", rot: -0.02 });
      feutre("rien en commun ?", X0 + 2 * CW2 + 150, 1225, { taille: 38, c: "#ff8fa3", rot: -0.02 });
      fleche([[X0 + 2 * CW2 + 330, 1150], [X0 + 3 * CW2 + 20, 1000], [X0 + 3 * CW2 + 50, 860]], { c: "#ff8fa3", e: 3 });
    },
    3() {
      titreJour("jour 3", "le miroir");
      x.save(); ga(0.85); x.fillStyle = ROSE; x.translate(1200, 0); x.rotate(0.004); x.fillRect(-11, 300, 22, 960); x.restore();
      feutre("bras droit dessus", 600, 360, { taille: 56, gras: 700, centre: true });
      feutre("bras gauche dessus", 1800, 360, { taille: 56, gras: 700, centre: true });
      photo("ecrit-plume-droite", 760, 175, 190, -0.05, { ruban: true }); photo("ecrit-main-gauche", 1640, 175, 190, 0.05, { ruban: true });
      fleche([[880, 170], [1200, 150], [1510, 170]], { c: JAUNE, e: 4 }); fleche([[1510, 200], [1200, 220], [880, 200]], { c: JAUNE, e: 4 });
      feutre("chez les gauchers, tout s'inverse", 1200, 270, { taille: 46, c: JAUNE, centre: true, gras: 700 });
      photo("bras-blouses-duo", 600, 560, 340, -0.02, { legende: "elle : droit dessus" });
      feutre("s'il écrit à droite : offensif", 600, 790, { taille: 40, c: ROSE, centre: true });
      feutre("s'il écrit à gauche : défensif", 600, 840, { taille: 40, c: VIOLET, centre: true });
      photo("bras-chemise-orange", 1530, 560, 280, -0.03, { legende: "gauche dessus" });
      photo("bras-noeud-papillon", 1880, 560, 280, 0.03, { legende: "gauche dessus" });
      photo("bras-polo-orange", 2200, 830, 260, 0.04, { legende: "gauche dessus" });
      feutre("s'il écrit à droite : défensif", 1800, 790, { taille: 40, c: VIOLET, centre: true });
      feutre("s'il écrit à gauche : offensif", 1800, 840, { taille: 40, c: ROSE, centre: true });
      photo("bras-casque-chantier", 1200, 560, 210, 0.04, { legende: "?" });
      photo("bras-blouse-seule", 1200, 860, 210, -0.04, { legende: "?", note: "angle impossible", ny: -6, nx: 170 });
      feutre("bras droit dessus = droitier", 360, 1010, { taille: 46, efface: true });
      feutre("faux", 720, 1060, { taille: 46, c: ROSE, gras: 700 });
      const w1 = feutre("bagarreurs", 140, 1190, { taille: 44 }); barrer(140, 1190, w1); feutre("offensifs", 140 + w1 + 30, 1190, { taille: 50, c: ROSE, gras: 700 });
      const w2 = feutre("timides", 140, 1255, { taille: 44 }); barrer(140, 1255, w2); feutre("défensifs", 140 + w2 + 30, 1255, { taille: 50, c: VIOLET, gras: 700 });
      feuille(1460, 990, 400, 270, 0.03, (g) => {
        g.par("Le malaise", { y: 50, taille: 36, gras: 700 });
        g.par("croiser dans l'autre sens : s'ils rient, s'ils hésitent, le premier geste était le vrai.", { y: 96, taille: 28, l: 360 });
      }, { lignes: true });
      feutre("leur droite = ma gauche !", 640, 1240, { taille: 40, c: JAUNE });
    },
    4() {
      titreJour("jour 4", "deux gestes en croix");
      fleche([[260, 700], [2140, 690]], { e: 5 }); fleche([[2140, 690], [260, 700]], { e: 5 });
      fleche([[1200, 1250], [1195, 200]], { e: 5 }); fleche([[1195, 200], [1200, 1250]], { e: 5 });
      feutre("offensifs", 150, 760, { taille: 50, c: ROSE, gras: 700 }); feutre("défensifs", 2040, 790, { taille: 50, c: VIOLET, gras: 700 });
      feutre("oreille droite : allocentriques", 1230, 200, { taille: 44 }); feutre("oreille gauche : égocentriques", 1230, 1262, { taille: 44 });
      feutre("personne n'est encore dans une case", 1200, 1160, { taille: 30, c: JAUNE });
      [["meneurs", "actifs et affranchis", 600, 300], ["caméléons", "sur-adaptés", 1800, 300], ["solitaires", "francs-tireurs", 600, 1160], ["timides", "citadelles", 1800, 1160]]
        .forEach(([a, b, px, py]) => { feutre(a, px, py, { taille: 40, efface: true, centre: true }); feutre(b, px, py + 50, { taille: 48, c: JAUNE, gras: 700, centre: true }); });
      photo("bras-blouses-duo", 560, 690, 250, -0.03, { legende: "droit dessus" });
      photo("bras-chemise-orange", 1430, 690, 210, 0.03, { legende: "gauche" });
      photo("bras-noeud-papillon", 1660, 690, 210, -0.03, { legende: "gauche" });
      photo("bras-polo-orange", 1890, 690, 210, 0.03, { legende: "gauche" });
      photo("tel-fenetre-lunettes", 1200, 330, 230, 0.03, { legende: "droite" });
      photo("tel-manteau", 1200, 500, 210, -0.04, { legende: "droite" });
      photo("tel-oreille-gauche-table", 1200, 990, 240, 0.02, { legende: "oreille gauche !" });
      photo("tel-a-plat", 2230, 1110, 200, 0.08, { barre: true, note: "à plat : inutilisable", nx: -40 });
      feuille(90, 990, 330, 260, -0.03, (g) => {
        g.par("Aveu", { y: 48, taille: 34, gras: 700 });
        g.par("personne vu faisant les deux gestes. Main d'écriture inconnue : je suppose la droite.", { y: 90, taille: 26, l: 296 });
      }, { lignes: true });
      feuille(1880, 190, 260, 220, 0.02, (g) => {
        g.par("Renvois (brouillon)", { y: 44, taille: 30, gras: 700 });
        g.par("D + D → 12 · G + D → 13 · D + G → 14 · G + G → 15", { y: 84, taille: 27, l: 220 });
      }, { ruban: true });
    },
    5() {
      titreJour("jour 5", "ceux qui débordent");
      trait([[700, 380], [1700, 380], [1700, 1000], [700, 1000], [700, 380]], { e: 4, a: 0.6, droit: true });
      trait([[1200, 380], [1200, 1000]], { e: 3, a: 0.5 }); trait([[700, 690], [1700, 690]], { e: 3, a: 0.5 });
      [[950, 530, "12"], [1450, 530, "13"], [950, 845, "14"], [1450, 845, "15"]].forEach(([px, py, p]) => {
        trace(px - 170, py - 110, 340, 220, (r() - 0.5) * 0.05);
        feutre(`→ cahier, p. ${p}`, px, py + 15, { taille: 44, c: ROSE, centre: true });
      });
      photo("rue-trio", 330, 460, 270, -0.05, { note: "lequel ? les trois ?" });
      photo("bras-casque-chantier", 330, 870, 260, 0.04, { note: "?" });
      photo("salon-mains-qui-parlent", 2070, 470, 270, 0.04, { note: "même case, rien à voir" });
      photo("tel-bebe", 2070, 880, 270, -0.04, { note: "et le bébé ?" });
      fil([470, 480], [700, 600]); fil([1930, 480], [1700, 600]);
      feutre("deux terriens d'une même case ne se ressemblent pas", W / 2, 1110, { taille: 46, centre: true, c: JAUNE });
      feuille(930, 1150, 540, 170, 0.01, (g) => {
        g.par("Il manque un geste : les doigts, quand ils les croisent. Quel index passe dessus ?", { y: 48, taille: 30, l: 500 });
      }, { aimant: "violet" });
      trace(1800, 1080, 300, 200, 0.03);
      feutre("parti au cahier", 1840, 1200, { taille: 30, c: VIOLET });
    },
    6() {
      titreJour("jour 6, la nuit", "le cahier I est fini");
      [[150, 300, 320, 220], [560, 260, 300, 210], [1700, 280, 320, 230], [1880, 900, 330, 220], [180, 870, 320, 230], [620, 980, 300, 200]].forEach(([a, b, l, h]) => trace(a, b, l, h, (r() - 0.5) * 0.06));
      feutre("Que font-ils sans y penser ?", W / 2, 230, { taille: 60, efface: true, centre: true });
      feutre("offensifs · défensifs · allocentriques · égocentriques", W / 2, 1180, { taille: 44, efface: true, centre: true });
      trait([[260, 700], [2140, 690]], { efface: true, e: 6 }); trait([[1200, 1250], [1195, 200]], { efface: true, e: 6 });
      photo("ciel-point-blanc", W / 2, 640, 640, 0);
      rond(1478, 540, 44, 38, { c: ROSE, e: 5 });
      fleche([[1700, 330], [1580, 420], [1515, 505]], { c: ROSE, e: 4 });
      feutre("peut-être nous", 1640, 310, { taille: 54, c: ROSE, gras: 700 });
      photo("rue-trio", 330, 580, 230, -0.05, { note: "?" }); photo("tel-bebe", 2070, 640, 230, 0.05, { note: "?" });
      feuille(1700, 1010, 420, 170, -0.02, (g) => { g.par("Demain : les doigts.", { y: 56, taille: 38, gras: 600 }); g.par("cahier II", { y: 110, taille: 30, couleur: "#574e5c" }); }, { aimant: "violet" });
      etagere();
    },
  };

  /* Une passe : le décor d'un jour, à l'opacité voulue */
  function jouer(j, alpha, options) {
    r = hasard(j * 7919); A = alpha; occ = {}; nFeuille = 0; passe = options || null;
    const sauf = touches; if (options && options.sansTouches) touches = [];
    JOURS[j]();
    if (j) mesSources();
    if (options && options.sansTouches) touches = sauf;
    passe = null; A = 1;
  }
  function releve(j) {
    const t = touches, c = document.createElement("canvas").getContext("2d"), xx = x;
    x = c; touches = [];
    const liste = [];
    jouer(j, 0, { releve: liste, sansTouches: true });
    x = xx; touches = t;
    return liste;
  }

  /* ---------- Caméra, rendu, transitions ---------- */
  function ajuster() {
    const sc = $("#mur-scene");
    dpr = Math.min(2.5, window.devicePixelRatio || 1);
    CW = sc.clientWidth; CH = sc.clientHeight;
    toile.width = Math.round(CW * dpr); toile.height = Math.round(CH * dpr);
    vue = cadrage();
    dessiner();
  }
  function cadrage() {
    const etroit = CW < 700;
    const LW = largeur(jour);
    const s = etroit ? CH / H : Math.min(CW / LW, CH / H);
    return { s, tx: etroit ? 0 : (CW - LW * s) / 2, ty: (CH - H * s) / 2 };   // au téléphone : on commence par le début du mur
  }
  function borner(v) {
    const s = Math.max(cadrage().s * 0.98, Math.min(3.5, v.s));
    const lw = largeur(jour) * s, lh = H * s;
    const tx = lw <= CW ? (CW - lw) / 2 : Math.min(0, Math.max(CW - lw, v.tx));
    const ty = lh <= CH ? (CH - lh) / 2 : Math.min(0, Math.max(CH - lh, v.ty));
    return { s, tx, ty };
  }
  function dessiner(trans) {
    if (!ctx) return;
    x = ctx;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.fillStyle = "#070d1a"; x.fillRect(0, 0, toile.width, toile.height);
    x.setTransform(dpr * vue.s, 0, 0, dpr * vue.s, dpr * vue.tx, dpr * vue.ty);
    x.drawImage(fond, 0, 0);
    if (!trans) { touches = []; jouer(jour, 1); placerOffre(); return; }
    const { de, vers, t, la, lb } = trans;
    const communs = new Set(la.map((p) => p.cle).filter((k) => lb.some((q) => q.cle === k)));
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    jouer(de, 1 - e, { ignorer: communs, sansTouches: true });
    jouer(vers, e, { ignorer: communs, sansTouches: true });
    for (const k of communs) {                     // les captures gardées glissent vers leur nouvelle place
      const a = la.find((p) => p.cle === k), b = lb.find((p) => p.cle === k);
      const lift = Math.sin(Math.PI * e);
      const cx = a.cx + (b.cx - a.cx) * e, cy = a.cy + (b.cy - a.cy) * e - 40 * lift;
      const rot = a.rot + (b.rot - a.rot) * e + 0.06 * lift * Math.sign(b.cx - a.cx || 1);
      const l = a.l + (b.l - a.l) * e;
      A = 1; x.save(); x.shadowColor = "rgba(0,0,0,.4)"; x.shadowBlur = 30 * lift; x.restore();
      poserCarte(e < 0.5 ? a.carte : b.carte, cx, cy, rot, 1, l / (e < 0.5 ? a.l : b.l));
    }
  }
  function changerJour(j) {
    if (j === jour || j < 1 || j > JOUR_MAX) return;
    fermerOffre();
    const de = jour, la = releve(de), lb = releve(j), t0 = performance.now(), D = 1100;
    jour = j;
    marquerJour();
    cancelAnimationFrame(anim);
    const v1 = { ...vue }, v2 = de === 6 || j === 6 ? cadrage() : borner(vue);
    const pas = (now) => {
      const t = Math.min(1, (now - t0) / D), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      vue = { s: v1.s + (v2.s - v1.s) * e, tx: v1.tx + (v2.tx - v1.tx) * e, ty: v1.ty + (v2.ty - v1.ty) * e };
      dessiner(t < 1 ? { de, vers: j, t, la, lb } : null);
      if (t < 1) anim = requestAnimationFrame(pas);
    };
    anim = requestAnimationFrame(pas);
  }
  function glisserVers(v2, D = 450) {
    const v1 = { ...vue }, t0 = performance.now();
    v2 = borner(v2);
    cancelAnimationFrame(anim);
    const pas = (now) => {
      const t = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - t, 3);
      vue = { s: v1.s + (v2.s - v1.s) * e, tx: v1.tx + (v2.tx - v1.tx) * e, ty: v1.ty + (v2.ty - v1.ty) * e };
      dessiner();
      if (t < 1) anim = requestAnimationFrame(pas);
    };
    anim = requestAnimationFrame(pas);
  }
  function zoomer(f, px, py) {
    const s = Math.max(cadrage().s * 0.98, Math.min(3.5, vue.s * f));
    const wx = (px - vue.tx) / vue.s, wy = (py - vue.ty) / vue.s;
    vue = borner({ s, tx: px - wx * s, ty: py - wy * s });
    dessiner();
  }
  function auPoint(px, py) {
    const wx = (px - vue.tx) / vue.s, wy = (py - vue.ty) / vue.s;
    for (let i = touches.length - 1; i >= 0; i--) {
      const z = touches[i], c = Math.cos(-z.rot), s = Math.sin(-z.rot);
      const dx = wx - z.cx, dy = wy - z.cy;
      const lx = dx * c - dy * s, ly = dx * s + dy * c - z.dy;
      if (Math.abs(lx) <= z.l / 2 && Math.abs(ly) <= z.h / 2) return z;
    }
    return null;
  }
  function toucher(px, py) {
    const z = auPoint(px, py);
    if (offre && (!z || z.type !== "carnet")) fermerOffre();
    if (!z) return;
    if (z.type === "photo") return ouvrirLoupe(z);
    if (z.type === "sources") return ouvrirSources();
    if (z.type === "carnet") return offre ? fermerOffre() : ouvrirPrise();
    if (z.type === "serrure") return ouvrirSerrure();
    const s = Math.min(3.5, Math.min(CW / (z.l + 80), CH / (z.h + 80)));          // une feuille : on s'en approche
    glisserVers({ s, tx: CW / 2 - z.cx * s, ty: CH / 2 - z.cy * s });
  }

  /* ---------- Loupe et sources (les crédits font partie du mur) ---------- */
  function ouvrirLoupe(z) {
    const s = SRC[z.nom], l = $("#mur-loupe");
    $("#mur-loupe-img").src = `mur/${z.nom}.webp`;
    $("#mur-loupe-img").classList.remove("cahier");
    $("#mur-loupe-note").textContent = z.note || "";
    $("#mur-loupe-note").hidden = !z.note;
    $("#mur-loupe-source").innerHTML = s && s.photo ? `Photo de <b>${esc(s.chaine)}</b>, « ${esc(s.titre)} ». <a href="${s.url}" target="_blank" rel="noopener">Voir la photo ↗</a> <span>· licence libre ${esc(s.licence)}</span>` : s ? `Vue sur la chaîne terrienne <b>${esc(s.chaine)}</b>, dans « ${esc(s.titre)} ». <a href="${s.url}" target="_blank" rel="noopener">Voir la vidéo ↗</a> <span>· licence libre CC BY · passants floutés par Sora</span>` : "";
    l.hidden = false;
  }
  /* L'offre d'achat reste sur le mur : une étiquette accrochée à côté du cahier, qui suit le zoom */
  const CAHIER = { x: 2760, y: 685, l: 190 };
  let offre = false;
  function ouvrirPrise() {
    const ok = window.Compte && Compte.user, e = ok && Compte.vaisseau ? Compte.vaisseau.energie : 0;
    let t = $("#mur-offre");
    if (!t) { t = document.createElement("div"); t.id = "mur-offre"; $("#mur-scene").append(t); }
    t.innerHTML = `<b>Le cahier de Sora</b>${!ok
      ? `<span>Pour l'emporter, il faut un accès.</span><button data-aller="terminal/acces">Mon accès</button>`
      : e >= 5 ? `<button id="mur-prendre">Le prendre · ⚡ 5</button>`
      : `<span>Il faut 5 ⚡ d'énergie perso.<br>Vous en avez ${e}.</span>`}`;
    offre = true;
    placerOffre();
    t.classList.remove("vu"); void t.offsetWidth; t.classList.add("vu");
    const bt = $("#mur-prendre");
    if (bt) bt.onclick = async (ev) => {
      ev.stopPropagation();
      bt.disabled = true;
      const rep = await Inventaire.prendre("cahier_sora");
      if (rep.ok) { fermerOffre(); dessiner(); }
      else { bt.disabled = false; bt.insertAdjacentHTML("afterend", `<span>${rep.erreur === "energie" ? "Pas assez d'énergie perso." : "Liaison perdue, réessayez."}</span>`); }
    };
  }
  function placerOffre() {
    const t = $("#mur-offre");
    if (!t || !offre) return;
    t.style.left = `${(CAHIER.x - CAHIER.l / 2) * vue.s + vue.tx - 14}px`;
    t.style.top = `${CAHIER.y * vue.s + vue.ty}px`;
  }
  function fermerOffre() { offre = false; const t = $("#mur-offre"); if (t) t.classList.remove("vu"); }
  function ouvrirSources() {
    const vus = new Map();
    for (const [nom, s] of Object.entries(SRC)) { if (!vus.has(s.url)) vus.set(s.url, { ...s, n: 0 }); vus.get(s.url).n++; }
    $("#mur-loupe-img").removeAttribute("src");
    $("#mur-loupe-img").classList.remove("cahier");
    $("#mur-loupe-note").hidden = false;
    $("#mur-loupe-note").textContent = "Mes sources : toutes ces vidéos sont publiées par des terriens sous licence libre (CC BY). J'ai flouté les visages des passants.";
    $("#mur-loupe-source").innerHTML = `<ol class="mur-sources">${[...vus.values()].map((s) => `<li><a href="${s.url}" target="_blank" rel="noopener">« ${esc(s.titre)} »</a> · ${esc(s.chaine)}${s.n > 1 ? ` · ${s.n} images` : ""}</li>`).join("")}</ol>`;
    $("#mur-loupe").hidden = false;
  }
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function marquerJour() {
    for (const b of document.querySelectorAll("#mur-jours [data-jour]")) b.classList.toggle("actif", +b.dataset.jour === jour);
  }

  /* ---------- Doigt, souris, molette ---------- */
  function installerGestes() {
    const doigts = new Map();
    let geste = null;
    const pos = (ev) => { const b = toile.getBoundingClientRect(); return [ev.clientX - b.left, ev.clientY - b.top]; };
    toile.addEventListener("pointerdown", (ev) => {
      toile.setPointerCapture(ev.pointerId);
      doigts.set(ev.pointerId, pos(ev));
      cancelAnimationFrame(anim);
      const pts = [...doigts.values()];
      if (pts.length === 1) geste = { type: "glisse", p0: pts[0], v0: { ...vue }, bouge: false, t0: performance.now() };
      else if (pts.length === 2) { const d = Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]); geste = { type: "pince", d0: d, v0: { ...vue }, c0: [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2] }; }
    });
    toile.addEventListener("pointermove", (ev) => {
      if (!doigts.has(ev.pointerId)) {
        const z = auPoint(...pos(ev));
        toile.style.cursor = z ? "pointer" : vue.s > cadrage().s * 1.02 || W * vue.s > CW ? "grab" : "default";
        return;
      }
      doigts.set(ev.pointerId, pos(ev));
      const pts = [...doigts.values()];
      if (geste && geste.type === "glisse" && pts.length === 1) {
        const dx = pts[0][0] - geste.p0[0], dy = pts[0][1] - geste.p0[1];
        if (Math.hypot(dx, dy) > 6) geste.bouge = true;
        vue = borner({ s: geste.v0.s, tx: geste.v0.tx + dx, ty: geste.v0.ty + dy });
        dessiner();
      } else if (geste && geste.type === "pince" && pts.length === 2) {
        const d = Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]);
        const c = [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2];
        const s = geste.v0.s * (d / geste.d0);
        const wx = (geste.c0[0] - geste.v0.tx) / geste.v0.s, wy = (geste.c0[1] - geste.v0.ty) / geste.v0.s;
        vue = borner({ s, tx: c[0] - wx * s, ty: c[1] - wy * s });
        dessiner();
      }
    });
    const fin = (ev) => {
      if (!doigts.has(ev.pointerId)) return;
      const p = doigts.get(ev.pointerId);
      doigts.delete(ev.pointerId);
      if (geste && geste.type === "glisse" && !geste.bouge && performance.now() - geste.t0 < 500) {
        const maintenant = performance.now();
        if (geste.dernier && maintenant - geste.dernier < 320) return;
        toucher(...p);
      }
      if (doigts.size === 0) geste = null;
      else if (doigts.size === 1) geste = { type: "glisse", p0: [...doigts.values()][0], v0: { ...vue }, bouge: true, t0: 0 };
    };
    toile.addEventListener("pointerup", fin);
    toile.addEventListener("pointercancel", fin);
    toile.addEventListener("wheel", (ev) => { ev.preventDefault(); zoomer(Math.exp(-ev.deltaY * 0.0015), ...pos(ev)); }, { passive: false });
    toile.addEventListener("dblclick", (ev) => {
      const [px, py] = pos(ev);
      if (vue.s > cadrage().s * 1.5) return glisserVers(cadrage());
      const s = vue.s * 2.4, wx = (px - vue.tx) / vue.s, wy = (py - vue.ty) / vue.s;
      glisserVers({ s, tx: px - wx * s, ty: py - wy * s });
    });
    $("#mur-jours").addEventListener("click", (ev) => { const b = ev.target.closest("[data-jour]"); if (b) changerJour(+b.dataset.jour); });
    $("#mur-zoom").addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-z]");
      if (!b) return;
      const z = +b.dataset.z;
      if (z === 0) return glisserVers(cadrage());
      const v1 = { ...vue }, f = z > 0 ? 1.6 : 1 / 1.6, s = v1.s * f, cx = CW / 2, cy = CH / 2;
      const wx = (cx - v1.tx) / v1.s, wy = (cy - v1.ty) / v1.s;
      glisserVers({ s, tx: cx - wx * s, ty: cy - wy * s }, 260);
    });
    $("#mur-loupe").addEventListener("click", (ev) => { if (ev.target.closest("[data-fermer-loupe], [data-aller]") || ev.target.id === "mur-loupe") $("#mur-loupe").hidden = true; });
    document.addEventListener("keydown", (ev) => {
      if ($("#vue-mur").hidden) return;
      if (ev.target.closest && ev.target.closest("input")) { if (ev.key === "Escape") $("#mur-loupe").hidden = true; return; }   // on tape le code de la serrure
      if (ev.key === "ArrowRight") changerJour(jour + 1);
      if (ev.key === "ArrowLeft") changerJour(jour - 1);
      if (ev.key === "Escape") $("#mur-loupe").hidden = true;
    });
    new ResizeObserver(() => { if (!$("#vue-mur").hidden) ajuster(); }).observe($("#mur-scene"));
  }

  async function charger() {
    const police = new FontFace("Caveat", "url(mur/Caveat.woff2)", { weight: "400 700" });
    document.fonts.add(await police.load());
    SRC = await (await fetch("mur/sources.json", { cache: "no-store" })).json();
    await Promise.all(Object.keys(SRC).map((n) => new Promise((ok) => { const i = new Image(); i.onload = () => { IMG[n] = i; ok(); }; i.onerror = ok; i.src = `mur/${n}.webp`; })));
    fond = dessinerFond();
    toile = $("#mur-toile");
    ctx = toile.getContext("2d");
    installerGestes();
  }

  window.MurSora = {
    async ouvrir() {
      $("#mur-chargement").hidden = false;
      if (!pret) pret = charger();
      await pret;
      if (window.Inventaire) await Inventaire.charger();
      $("#mur-chargement").hidden = true;
      marquerJour();
      ajuster();
    },
    jour: (j) => changerJour(j),
    centrer: (wx, wy) => { vue = borner({ s: vue.s, tx: CW / 2 - wx * vue.s, ty: CH / 2 - wy * vue.s }); dessiner(); },
    etat: () => ({ jour, vue: { ...vue }, touches: touches.length, cartes: cartes.size }),
    ecran: (nom) => { const z = touches.find((t) => t.nom === nom); return z && { x: z.cx * vue.s + vue.tx, y: z.cy * vue.s + vue.ty }; },
  };
})();
