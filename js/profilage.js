"use strict";
/* =====================================================================
   PROFILAGE DE SORA (fiche de Sora, terminal → Équipage → Sora)
   Tous les Shorts de Sora, rangés comme sa théorie : 4 profils (bras × oreille),
   puis chacun en 2 (doigts), puis 2 (main), puis 2 (poignet) = 32 profils.
   Données : « profilage » dans etat.json (ensemble = Shorts de vue d'ensemble ; noeuds[id] = { nom, shorts }).
   Un profil n'a de nom et ne s'ouvre que quand un Short l'a montré : le site ne devance pas les vidéos.
   Identifiant d'un profil : "bd-od" (bras droit dessus, oreille droite), puis "/i-d" (index droit dessus),
   "/p-g" (pouce gauche dessus), "/m-d" (la main droite tient le poignet).
   ===================================================================== */
window.Profilage = {
  BASE: [
    { id: "bd-od", nom: "les meneurs", bras: "droit", oreille: "droite" },
    { id: "bg-od", nom: "les consensuels", bras: "gauche", oreille: "droite" },
    { id: "bd-og", nom: "les électrons libres", bras: "droit", oreille: "gauche" },
    { id: "bg-og", nom: "ceux qu'il faut ménager", bras: "gauche", oreille: "gauche" },
  ],
  GESTES: [
    { cle: "i", titre: "Geste 3 · les doigts", options: { d: "index droit dessus", g: "index gauche dessus" } },
    { cle: "p", titre: "Geste 4 · la main", options: { d: "pouce droit dessus", g: "pouce gauche dessus" } },
    { cle: "m", titre: "Geste 5 · le poignet", options: { d: "la main droite tient le poignet", g: "la main gauche tient le poignet" } },
  ],
  choix: null,

  donnees() { return (typeof ETAT !== "undefined" && ETAT && ETAT.profilage) || { ensemble: [], noeuds: {} }; },
  noeud(id) { return this.donnees().noeuds[id] || {}; },
  // Shorts d'un profil et de tous ses sous-profils
  compter(id) {
    const N = this.donnees().noeuds;
    return Object.keys(N).filter((k) => k === id || k.startsWith(id + "/")).reduce((s, k) => s + ((N[k].shorts || []).length), 0);
  },
  total() { return (this.donnees().ensemble || []).length + this.BASE.reduce((s, b) => s + this.compter(b.id), 0); },

  /* La tuile dans la fiche de Sora, à droite de ses notes */
  rendreTuile(el) {
    if (!el) return;
    const n = this.total();
    el.innerHTML = `<button type="button" class="profilage-tuile">
      <span class="pt-dossier" aria-hidden="true"><b>PROFILAGE</b><i>32 profils</i></span>
      <span><b>Profilage des terriens</b><small>Ses Shorts, rangés profil par profil : les 4 groupes, puis les doigts, la main, le poignet.</small>
      <em>${n} Short${n > 1 ? "s" : ""} classé${n > 1 ? "s" : ""}</em></span></button>`;
    el.querySelector("button").onclick = () => this.ouvrir(null);   // toujours sur les 4 groupes
  },

  ouvrir(id) {
    let f = document.getElementById("profilage");
    if (!f) {
      f = document.createElement("div");
      f.id = "profilage";
      f.innerHTML = `<div class="pf-panneau" role="dialog" aria-modal="true" aria-label="Profilage de Sora"><button class="fermer" aria-label="Fermer">×</button><div class="pf-contenu"></div></div>`;
      document.body.append(f);
      f.addEventListener("click", (ev) => {
        if (ev.target === f || ev.target.closest(".pf-panneau > .fermer")) return this.fermer();
        const c = ev.target.closest("[data-profil]");
        if (c) { this.choix = c.dataset.profil || null; this.rendre(); f.querySelector(".pf-panneau").scrollTop = 0; return; }
        const s = ev.target.closest("[data-short]");
        if (s) this.voir(JSON.parse(s.dataset.short));
      });
      document.addEventListener("keydown", (ev) => {
        if (ev.key !== "Escape") return;
        const v = document.getElementById("short-fenetre");
        if (v && !v.hidden) { ev.stopImmediatePropagation(); return this.fermerShort(); }
        if (!f.hidden) { ev.stopImmediatePropagation(); this.fermer(); }
      }, true);
    }
    if (id !== undefined) this.choix = id;
    this.rendre();
    f.hidden = false;
  },
  fermer() { const f = document.getElementById("profilage"); if (f) f.hidden = true; },

  vignettes(shorts) {
    return `<div class="pf-shorts">${shorts.map((s) => `<button type="button" class="pf-short" data-short='${esc(JSON.stringify(s))}'>
      <img src="${esc(s.image || `https://i.ytimg.com/vi/${s.youtube}/hqdefault.jpg`)}" alt="" loading="lazy"><span class="pf-play">▶</span>
      <b>${esc(s.titre)}</b></button>`).join("")}</div>`;
  },

  rendre() {
    const el = document.querySelector("#profilage .pf-contenu");
    if (!el) return;
    const D = this.donnees();
    const tete = `<p class="pf-sur">Fiche de Sora · Salle commune CA-4</p><h3>Profilage des terriens</h3>
      <p class="pf-aide">Deux gestes donnent ton groupe, trois autres l'affinent : 4 groupes, puis 8, 16 et 32 profils. Les profils que Sora n'a pas encore filmés restent fermés.<br>
      <b>Tu écris de la main gauche ?</b> Lis tout en miroir. <span class="pf-hypo">Hypothèse de Sora · pas un diagnostic.</span></p>`;
    const base = this.BASE.find((b) => b.id === this.choix);
    if (!base) {
      el.innerHTML = tete
        + `<h4 class="pf-titre">Les 4 groupes · bras × oreille</h4>
        <div class="pf-grille"><span></span><span class="pf-col">bras droit dessus</span><span class="pf-col">bras gauche dessus</span>
        ${["droite", "gauche"].map((o) => `<span class="pf-lig">oreille ${o}</span>` + ["droit", "gauche"].map((b) => {
          const x = this.BASE.find((y) => y.bras === b && y.oreille === o), n = this.compter(x.id);
          return `<button type="button" class="pf-case${n ? "" : " vide"}" data-profil="${x.id}"><b>${esc(x.nom)}</b>
            <small>bras ${b} dessus · oreille ${o}</small><em>${n ? `▶ ${n} Short${n > 1 ? "s" : ""}` : "bientôt"}</em></button>`;
        }).join("")).join("")}</div>`
        + ((D.ensemble || []).length ? `<h4 class="pf-titre">Vue d'ensemble · les 4 groupes expliqués</h4>${this.vignettes(D.ensemble)}` : "");
      return;
    }
    // Un groupe : ses Shorts, puis son arbre (doigts → main → poignet)
    const ligne = (id, g, profondeur) => {
      if (g >= this.GESTES.length) return "";
      const G = this.GESTES[g];
      return `<ul class="pf-arbre">${["d", "g"].map((c) => {
        const nid = `${id}/${G.cle}-${c}`, x = this.noeud(nid), n = this.compter(nid), ouvert = !!x.nom || n > 0;
        return `<li><div class="pf-noeud${ouvert ? "" : " ferme"}"><span class="pf-geste">${esc(G.options[c])}</span>
          <b>${ouvert ? esc(x.nom || "profil à nommer") : "🔒 ?"}</b>${n ? `<em>▶ ${n}</em>` : ""}</div>
          ${(x.shorts || []).length ? this.vignettes(x.shorts) : ""}${ligne(nid, g + 1, profondeur + 1)}</li>`;
      }).join("")}</ul>`;
    };
    const propres = this.noeud(base.id).shorts || [];
    const onglets = `<nav class="pf-onglets" aria-label="Changer de groupe"><button type="button" class="pf-retour" data-profil="">← Les 4 groupes</button>
      ${this.BASE.map((b) => `<button type="button" class="pf-onglet${b.id === base.id ? " actif" : ""}" data-profil="${b.id}" ${b.id === base.id ? 'aria-current="true"' : ""}>${esc(b.nom)}</button>`).join("")}</nav>`;
    el.innerHTML = tete + onglets + `
      <div class="pf-groupe"><h4>${esc(base.nom[0].toUpperCase() + base.nom.slice(1))}</h4><small>bras ${base.bras} dessus · oreille ${base.oreille}</small></div>
      ${propres.length ? this.vignettes(propres) : `<p class="pf-aide">Sora n'a pas encore filmé ce groupe.</p>`}
      <div class="pf-etages">${this.GESTES.map((G) => `<span>${G.titre}</span>`).join("")}</div>
      <div class="pf-crible">${this.crible(base.id)}</div>
      <div class="pf-arbre-racine">${ligne(base.id, 0, 1)}</div>`;
  },

  /* Le tableau en trois colonnes : doigts (2), main (4), poignet (8) ; chaque case couvre ses sous-profils */
  crible(racine) {
    let html = "";
    const pose = (id, g, k) => {
      if (g >= this.GESTES.length) return;
      const G = this.GESTES[g], h = 8 >> (g + 1);
      ["d", "g"].forEach((c, j) => {
        const nid = `${id}/${G.cle}-${c}`, x = this.noeud(nid), n = this.compter(nid), ouvert = !!x.nom || n > 0, rang = k * 2 + j;
        const s1 = (x.shorts || [])[0];
        html += `<${s1 ? "button type=\"button\"" : "div"} class="pf-c n${g}${ouvert ? "" : " ferme"}" style="grid-column:${g + 1}; grid-row:${rang * h + 1} / span ${h}"
          ${s1 ? `data-short='${esc(JSON.stringify(s1))}'` : ""}><span class="pf-geste">${esc(G.options[c])}</span>
          <b>${ouvert ? esc(x.nom || "profil à nommer") : "🔒 ?"}</b>${n ? `<em>▶ ${n} Short${n > 1 ? "s" : ""}</em>` : ""}</${s1 ? "button" : "div"}>`;
        pose(nid, g + 1, rang);
      });
    };
    pose(racine, 0, 0);
    return html;
  },

  /* Un Short dans une fenêtre, sans quitter le vaisseau */
  voir(s) {
    let v = document.getElementById("short-fenetre");
    if (!v) {
      v = document.createElement("div");
      v.id = "short-fenetre";
      v.innerHTML = `<div class="sf-boite"><button class="fermer" aria-label="Fermer">×</button><div class="sf-video"></div><p class="sf-titre"></p></div>`;
      document.body.append(v);
      v.addEventListener("click", (ev) => { if (ev.target === v || ev.target.closest(".fermer")) this.fermerShort(); });
    }
    v.querySelector(".sf-video").innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(s.youtube)}?autoplay=1&rel=0&playsinline=1"
      title="${esc(s.titre)}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`;
    v.querySelector(".sf-titre").innerHTML = `${esc(s.titre)} · <a href="https://youtube.com/shorts/${encodeURIComponent(s.youtube)}" target="_blank" rel="noopener">voir sur YouTube ↗</a>`;
    v.hidden = false;
  },
  fermerShort() { const v = document.getElementById("short-fenetre"); if (v) { v.hidden = true; v.querySelector(".sf-video").innerHTML = ""; } },
};
