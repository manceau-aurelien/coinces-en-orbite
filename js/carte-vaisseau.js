"use strict";
window.CarteVaisseau = /* @__PURE__ */ (() => {
  const P = { x1: 6.15, L: 12.3, y1: 3.3, H: 2.4, z: 3.66 };
  const LARGES = ["CA-1", "CA-2", "CA-4", "CA-3", "CA-6"];
  const TEXTES = {
    MOT: "Réacteur et tuyères. Tout est à l'arrêt.",
    STA: "Six IA y dorment encore.",
    "CA-1": "Les trois sas, et le socle où arrivent les terriens.",
    "CA-2": "Deux grandes baies sur la Terre. Byte y tient ses records.",
    "CA-4": "Le grand hublot, la banquette, et le mur de Sora juste derrière.",
    "CA-3": "S'asseoir, mettre le casque : le terminal s'allume.",
    "CA-6": "L'établi de Léa et tous les programmes sortis du bord.",
    "CA-5": "La porte reste verrouillée pour l'instant.",
    PONT: "Cap et départ. Personne aux commandes."
  };
  const POLICE = "'Segoe UI', system-ui, Arial, sans-serif";
  function cellules(etat, ouverte) {
    const S = [...etat.salles].reverse(), large = (s) => LARGES.includes(s.id), jeu = 0.07, poupe = 0.55, proue = 0.75;
    const total = S.reduce((t, s) => t + (large(s) ? 1.41 : 0.66), 0) + jeu * (S.length - 1) + poupe + proue;
    const h = P.L / total, cap = 0.34 * h;
    let u = proue * h;
    return S.map((s) => {
      const w = (large(s) ? 1.41 : 0.66) * h, sec = etat.secteurs.find((x) => x.id === s.secteur) || {};
      const c = {
        id: s.id,
        code: s.code,
        nom: s.nom,
        texte: TEXTES[s.id] || s.sous || "",
        large: large(s),
        ok: ouverte(s),
        requis: sec.requis || 0,
        verrou: !!s.verrou,
        secteur: sec,
        u,
        v: 0.7,
        w,
        h,
        cap,
        ht: h + cap
      };
      u += w + jeu * h;
      return c;
    });
  }
  const couleur = (c) => c.ok ? { t: "#22d3ee", f: "#0b2233", x: "#67e8f9" } : c.requis <= 25 ? { t: "#f97316", f: "#1f130b", x: "#fdba74" } : { t: "#ef4444", f: "#1c0d12", x: "#fca5a5" };
  function boite(g, x, y, w, h, r) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
  }
  function couper(g, texte, larg) {
    const l = [];
    let c = "";
    for (const m of texte.split(" ")) {
      const t = c ? c + " " + m : m;
      if (c && g.measureText(t).width > larg) {
        l.push(c);
        c = m;
      } else c = t;
    }
    if (c) l.push(c);
    return l;
  }
  function dessinerFond(g, W, Hpx, etat, cells) {
    const k = W / P.L, m = (x) => x * k;
    const tableau = g.createLinearGradient(0, 0, 0, Hpx);
    tableau.addColorStop(0, "#16283c");
    tableau.addColorStop(1, "#0f1d2d");
    g.fillStyle = tableau;
    g.fillRect(0, 0, W, Hpx);
    g.lineWidth = 1.5;
    for (let x = 0, i = 0; x <= W; x += m(0.1), i++) {
      g.strokeStyle = i % 5 ? "rgba(125,211,252,.05)" : "rgba(125,211,252,.11)";
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, Hpx);
      g.stroke();
    }
    for (let y = 0, i = 0; y <= Hpx; y += m(0.1), i++) {
      g.strokeStyle = i % 5 ? "rgba(125,211,252,.05)" : "rgba(125,211,252,.11)";
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(W, y);
      g.stroke();
    }
    for (const x of [m(0.09), W - m(0.09)]) for (const y of [m(0.09), Hpx - m(0.09)]) {
      g.beginPath();
      g.arc(x, y, m(0.035), 0, 7);
      g.fillStyle = "#4c6078";
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = "#0b1420";
      g.stroke();
      g.beginPath();
      g.moveTo(x - m(0.02), y - m(0.02));
      g.lineTo(x + m(0.02), y + m(0.02));
      g.stroke();
    }
    const a = cells[0], z = cells[cells.length - 1], x0 = m(a.u) - m(0.12), x1 = m(z.u + z.w) + m(0.16), y0 = m(0.4), y1 = m(a.v + a.ht + 0.12), ym = (y0 + y1) / 2;
    const tole = g.createLinearGradient(0, y0, 0, y1);
    tole.addColorStop(0, "#2a3d52");
    tole.addColorStop(0.5, "#1a2839");
    tole.addColorStop(1, "#111b28");
    g.lineJoin = "round";
    const poly = (pts, f, t, e2) => {
      g.beginPath();
      pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
      g.closePath();
      g.fillStyle = f;
      g.fill();
      g.lineWidth = e2;
      g.strokeStyle = t;
      g.stroke();
    };
    for (const s of [-1, 1]) {
      const yb = ym + s * m(0.42);
      poly([[x1, yb - m(0.13)], [x1 + m(0.3), yb - m(0.22)], [x1 + m(0.3), yb + m(0.22)], [x1, yb + m(0.13)]], "#182536", "#4c6078", 5);
      g.fillStyle = "#05090f";
      g.fillRect(x1 + m(0.3) + 3 - m(0.05), yb - m(0.16), m(0.05), m(0.32));
    }
    const coque = [[x1, y0], [x0, y0], [x0 - m(0.62), ym - m(0.25)], [x0 - m(0.7), ym], [x0 - m(0.62), ym + m(0.25)], [x0, y1], [x1, y1]];
    poly(coque, tole, "#6b87a5", 9);
    poly(coque.map(([x, y]) => [x + (x < W / 2 ? 14 : -14), y + (y < ym ? 14 : y > ym ? -14 : 0)]), "rgba(0,0,0,0)", "#2c3f55", 3);
    poly([[x0 - m(0.2), ym - m(0.3)], [x0 - m(0.46), ym - m(0.19)], [x0 - m(0.46), ym + m(0.02)], [x0 - m(0.2), ym + m(0.02)]], "#0d2b45", "#38bdf8", 5);
    g.fillStyle = "#4c6078";
    for (let x = x0 + 60; x < x1 - 40; x += 120) for (const y of [y0 + 30, y1 - 30]) {
      g.beginPath();
      g.arc(x, y, 4, 0, 7);
      g.fill();
    }
    const gr = [];
    for (const c of cells) {
      const d = gr[gr.length - 1];
      if (d && d.s === c.secteur.id && d.c.ok === c.ok) d.b = c;
      else gr.push({ s: c.secteur.id, a: c, b: c, c });
    }
    for (const { a: A, b: B, c } of gr) {
      if (!c.ok) continue;
      const xa = m(A.u), l = m(B.u + B.w) - xa, co = couleur(c), larg = l > m(1.2);
      boite(g, xa, m(0.475), l, m(0.165), 14);
      g.fillStyle = "#0a1220";
      g.fill();
      g.lineWidth = 4;
      g.strokeStyle = co.t;
      g.stroke();
      g.fillStyle = co.x;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = `900 32px ${POLICE}`;
      g.fillText(`★ ${(c.secteur.nom || "").toUpperCase()}${larg && l > m(2) ? " · OUVERT" : ""}`, xa + l / 2, m(0.56), l - 30);
    }
    cells.forEach((c, i) => {
      const n = cells[i + 1];
      if (!n) return;
      const ouv = c.ok && n.ok, x = m(c.u + c.w), l = m(n.u) - x;
      boite(g, x - 2, m(c.v + c.h * 0.4), l + 4, m(c.h * 0.4), 5);
      g.fillStyle = ouv ? "#0e4a5f" : "#3a1418";
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = ouv ? "#22d3ee" : "#ef4444";
      g.stroke();
    });
    for (const c of cells) {
      boite(g, m(c.u), m(c.v), m(c.w), m(c.ht), 12);
      g.fillStyle = "#060c16";
      g.fill();
    }
    g.textBaseline = "alphabetic";
    g.textAlign = "left";
    g.fillStyle = "#f1f5f9";
    g.font = `900 76px ${POLICE}`;
    g.fillText("LE VAISSEAU", m(0.3), m(0.295));
    const lt = g.measureText("LE VAISSEAU").width;
    g.fillStyle = "#7dd3fc";
    g.font = `700 40px ${POLICE}`;
    g.fillText("vu en coupe", m(0.3) + lt + 34, m(0.29));
    const e = Number(etat.energie) || 0, xj = W - m(3.1), lj = m(1.9);
    g.textAlign = "right";
    g.fillStyle = "#fdba74";
    g.font = `900 46px ${POLICE}`;
    g.fillText("ÉNERGIE", xj - 24, m(0.29));
    boite(g, xj, m(0.165), lj, m(0.14), 22);
    g.fillStyle = "#0a1220";
    g.fill();
    g.lineWidth = 5;
    g.strokeStyle = "#f97316";
    g.stroke();
    boite(g, xj + 8, m(0.165) + 8, Math.max(24, (lj - 16) * e / 100), m(0.14) - 16, 14);
    g.fillStyle = "#f97316";
    g.fill();
    g.textAlign = "left";
    g.fillStyle = "#fed7aa";
    g.fillText(`${e.toLocaleString("fr-FR")} %`, xj + lj + 24, m(0.29));
  }
  function dessinerCellule(g, W, Hpx, c, img) {
    const hi = W * (c.h / c.w), co = couleur(c), q = W / c.w / 520;
    g.fillStyle = "#0a1422";
    g.fillRect(0, 0, W, Hpx);
    if (img) {
      const s = Math.max(W / img.width, hi / img.height), w = img.width * s, h = img.height * s;
      g.save();
      g.beginPath();
      g.rect(0, 0, W, hi);
      g.clip();
      g.drawImage(img, (W - w) / 2, hi - h, w, h);
      g.restore();
    }
    if (!c.ok || !c.large) {
      g.fillStyle = "rgba(6,12,22,.35)";
      g.fillRect(0, 0, W, hi);
      const b = 78 * q;
      g.fillStyle = "#160a0e";
      g.fillRect(0, 0, W, b);
      g.fillStyle = co.t;
      g.fillRect(0, b, W, 4 * q);
      g.fillStyle = co.x;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = `900 ${34 * q}px ${POLICE}`;
      g.fillText(c.ok ? "OUVERTE" : c.verrou ? "VERROUILLÉE" : `🔒 ${c.requis} % REQUIS`, W / 2, b / 2 + 2 * q, W - 20 * q);
    }
    const y = hi;
    g.fillStyle = "#0a1626";
    g.fillRect(0, y, W, Hpx - y);
    g.fillStyle = co.t;
    g.fillRect(0, y, W, 5 * q);
    g.textAlign = "left";
    g.textBaseline = "alphabetic";
    const mx = 20 * q, l = W - 2 * mx;
    if (c.large) {
      g.font = `900 ${50 * q}px ${POLICE}`;
      g.fillStyle = co.x;
      g.fillText(c.code, mx, y + 60 * q);
      const lc = g.measureText(c.code).width;
      g.font = `900 ${40 * q}px ${POLICE}`;
      g.fillStyle = "#f8fafc";
      g.fillText(c.nom, mx + lc + 18 * q, y + 59 * q, l - lc - 18 * q);
      g.font = `600 ${27 * q}px ${POLICE}`;
      g.fillStyle = "#cbd5e1";
      couper(g, c.texte, l).slice(0, 3).forEach((t, i) => g.fillText(t, mx, y + (102 + i * 34) * q));
    } else {
      g.font = `900 ${30 * q}px ${POLICE}`;
      g.fillStyle = "#f8fafc";
      g.fillText(c.nom, mx, y + 44 * q, l);
      g.font = `600 ${22 * q}px ${POLICE}`;
      g.fillStyle = "#cbd5e1";
      couper(g, c.texte, l).slice(0, 4).forEach((t, i) => g.fillText(t, mx, y + (78 + i * 28) * q));
    }
    g.lineWidth = 8 * q;
    g.strokeStyle = co.t;
    if (!c.ok) g.setLineDash([26 * q, 14 * q]);
    g.strokeRect(4 * q, 4 * q, W - 8 * q, Hpx - 8 * q);
    g.setLineDash([]);
  }
  function dessinerIci(g, W, H) {
    g.clearRect(0, 0, W, H);
    boite(g, 6, 6, W - 12, H * 0.66, 34);
    g.fillStyle = "#f97316";
    g.fill();
    g.lineWidth = 8;
    g.strokeStyle = "#fff7ed";
    g.stroke();
    g.beginPath();
    g.moveTo(W / 2 - 34, H * 0.66);
    g.lineTo(W / 2 + 34, H * 0.66);
    g.lineTo(W / 2, H - 6);
    g.closePath();
    g.fill();
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `900 46px ${POLICE}`;
    g.fillText("VOUS ÊTES ICI", W / 2, H * 0.36);
  }
  const image = (c) => `img/carte/${c.large ? c.id : "porte"}.webp?v=2`;
  return { P, cellules, dessinerFond, dessinerCellule, dessinerIci, image };
})();
