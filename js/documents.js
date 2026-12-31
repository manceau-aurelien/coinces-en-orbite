"use strict";
window.Documents = {
  CLE: "vaisseau.lecture.v1",
  textes: {},
  f: null,
  lecteur: null,
  doc: null,
  partie: null,
  confirmer: null,
  occupe: false,
  erreur: "",
  liste: null,
  tous() {
    return typeof ETAT !== "undefined" && ETAT && ETAT.documents || [];
  },
  a(objet) {
    return !!(window.Inventaire && Inventaire.possede(objet));
  },
  trouver(objet) {
    for (const d of this.tous()) {
      const n = d.parties.findIndex((p) => p.objet === objet);
      if (n >= 0) return { d, n, p: d.parties[n] };
    }
    return null;
  },
  /* ---------- Où le lecteur en était (gardé dans ce navigateur) ---------- */
  memoire() {
    try {
      return JSON.parse(localStorage.getItem(this.CLE)) || {};
    } catch (e) {
      return {};
    }
  },
  garder(m) {
    try {
      localStorage.setItem(this.CLE, JSON.stringify(m));
    } catch (e) {
    }
  },
  /* ---------- Terminal, rubrique Projets ---------- */
  rayon() {
    const l = this.tous();
    if (!l.length) return "";
    return `<h4 class="rayon">📖 Écrits</h4>${l.map((d) => {
      const eu = d.parties.filter((p) => this.a(p.objet)).length, n = d.parties.length;
      const prix = eu === n ? `<span class="prix ok">✓ ${n > 1 ? "Tous débloqués" : "Débloqué"}</span>` : n > 1 ? (eu ? `<span class="prix ok">${eu} sur ${n}</span> ` : "") + `<span class="prix">${d.parties[eu].cout} ⚡ par cahier</span>` : `<span class="prix">${d.parties[0].cout} ⚡</span>`;
      return `<button type="button" class="entree projet" data-document="${esc(d.id)}"><span class="vignette couv-mini">${this.couverture(d)}</span>
        <span><span class="type">${esc(d.etat)}</span><b>${esc(d.nom)}</b><p>${esc(d.resume)}</p>${prix}</span></button>`;
    }).join("")}`;
  },
  /* ---------- Fiche d'un écrit : couverture, résumé, cahiers ---------- */
  ouvrir(id, liste) {
    const d = this.tous().find((x) => x.id === id);
    if (!d) return;
    this.doc = d;
    this.liste = liste || null;
    this.confirmer = null;
    this.erreur = "";
    if (!this.f) {
      const f = this.f = document.createElement("div");
      f.id = "document-fenetre";
      f.innerHTML = `<div class="pf-boite" role="dialog" aria-modal="true"><button class="fermer" aria-label="Fermer">×</button><div class="doc-couv"></div><div class="pf-texte"></div></div>`;
      document.body.append(f);
      f.addEventListener("click", (ev) => {
        if (ev.target === f || ev.target.closest(".fermer")) this.fermer();
        else this.clic(ev);
      });
      document.addEventListener("keydown", (ev) => {
        if (ev.key !== "Escape") return;
        if (this.lecteur && !this.lecteur.hidden) {
          ev.stopImmediatePropagation();
          this.refermer();
        } else if (!f.hidden) {
          ev.stopImmediatePropagation();
          this.fermer();
        }
      }, true);
      window.addEventListener("hashchange", () => {
        this.refermer();
        this.fermer();
      });
    }
    this.f.querySelector(".pf-boite").setAttribute("aria-label", d.nom);
    this.f.hidden = false;
    this.dessiner();
    this.f.querySelector(".fermer").focus();
    if (window.Inventaire) Inventaire.assurer().then((neuf) => {
      if (neuf) this.dessiner();
    });
  },
  fermer() {
    if (this.f) this.f.hidden = true;
  },
  dessiner() {
    const d = this.doc;
    if (!d || !this.f || this.f.hidden) return;
    this.f.querySelector(".doc-couv").innerHTML = this.couverture(d);
    const m = this.memoire(), seul = d.parties.length === 1;
    const lignes = d.parties.map((p, n) => {
      const lu = m[p.objet] ? m[p.objet].fini ? " · ✓ lu" : ` · ${m[p.objet].pc || 0} %` : "";
      return `<li class="cahier${this.a(p.objet) ? " eu" : ""}"><div class="cahier-nom"><b>${seul ? esc(p.sous) : `${n + 1}. ${esc(p.nom)}`}</b><small>${seul ? "" : `${esc(p.sous)} · `}${p.minutes} min${lu}</small></div><div class="cahier-bas">${this.htmlPrix(d, n)}</div></li>`;
    }).join("");
    this.f.querySelector(".pf-texte").innerHTML = `<span class="type">${esc(d.etat)}</span><h3>${esc(d.nom)}</h3><p>${esc(d.resume)}</p>
      <ol class="cahiers">${lignes}</ol>${window.Compte && Compte.user && Compte.vaisseau ? `<p class="aide">Vous avez ${Compte.vaisseau.energie} ⚡.</p>` : ""}
      ${this.erreur ? `<div class="message erreur">${esc(this.erreur)}</div>` : ""}`;
  },
  /* Le bouton d'une partie, selon l'accès, l'énergie et le cahier d'avant */
  htmlPrix(d, n) {
    const p = d.parties[n], e = window.Compte && Compte.vaisseau ? Compte.vaisseau.energie : 0;
    if (this.a(p.objet)) return `<button class="btn petit principal" data-lire="${esc(p.objet)}">Lire</button>`;
    if (n && !this.a(d.parties[n - 1].objet)) return `<span class="attend">🔒 après le cahier ${n}</span>`;
    if (!window.Compte || !Compte.user) return `<button class="btn petit principal" data-aller="terminal/acces">${p.cout} ⚡ · mon accès gratuit</button>`;
    if (e < p.cout) return `<button class="btn petit" disabled>Ouvrir · ${p.cout} ⚡</button><small class="attend">Il manque ${p.cout - e} ⚡. Revenez demain : +1 par jour, et les questions du jour.</small>`;
    if (this.confirmer === p.objet) return `<small class="attend">Dépenser ${p.cout} ⚡ ? Il en restera ${e - p.cout}.</small><button class="btn petit principal" data-oui="${esc(p.objet)}" ${this.occupe ? "disabled" : ""}>Oui, ouvrir</button><button class="btn petit" data-non>Non</button>`;
    return `<button class="btn petit principal" data-demander="${esc(p.objet)}">Ouvrir · ${p.cout} ⚡</button>`;
  },
  async clic(ev) {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.dataset.lire) return this.lire(b.dataset.lire);
    if (b.dataset.demander) {
      this.confirmer = b.dataset.demander;
      this.erreur = "";
    } else if (b.hasAttribute("data-non")) this.confirmer = null;
    else if (b.dataset.oui && !this.occupe) {
      const objet = b.dataset.oui;
      this.occupe = true;
      this.redessiner();
      const r = await Inventaire.prendre(objet);
      this.occupe = false;
      this.confirmer = null;
      this.erreur = r.ok ? "" : r.erreur === "energie" ? "Énergie perso insuffisante : revenez demain, chaque jour de visite rapporte 1 ⚡." : "L'ouverture a échoué. Rechargez la page pour vérifier votre énergie.";
      if (this.liste && this.liste.isConnected && typeof ongletProjets === "function") ongletProjets(this.liste);
      this.redessiner();
      if (r.ok) this.lire(objet);
      return;
    } else return;
    this.redessiner();
  },
  redessiner() {
    this.dessiner();
    if (this.lecteur && !this.lecteur.hidden) this.dessinerPied();
  },
  /* ---------- Le lecteur ---------- */
  async lire(objet) {
    const t = this.trouver(objet);
    if (!t) return;
    this.partie = t;
    this.doc = t.d;
    this.confirmer = null;
    this.erreur = "";
    const L = this.lecteur || this.creerLecteur(), page = L.querySelector(".lec-page"), m = this.memoire();
    L.className = "lec-" + t.d.style;
    L.classList.toggle("lec-nuit", t.d.style === "livre" && !!m.nuit);
    L.hidden = false;
    L.style.setProperty("--taille", (m.taille || 1.08) + "rem");
    L.setAttribute("aria-label", `${t.d.nom}, ${t.p.nom}`);
    L.querySelector(".lec-titre").innerHTML = `<b>${esc(t.d.nom)}</b>${t.d.parties.length > 1 ? `<span>${esc(t.p.nom)}</span>` : ""}`;
    L.querySelector("[data-nuit]").hidden = t.d.style !== "livre";
    L.querySelector("[data-sommaire]").hidden = t.d.style !== "dossier";
    L.querySelector(".lec-sommaire").hidden = true;
    const art = page.querySelector("article"), pied = page.querySelector("footer");
    page.scrollTop = 0;
    pied.innerHTML = "";
    art.innerHTML = `<p class="lec-attente">Lecture du terminal…</p>`;
    page.focus();
    if (!this.textes[objet]) {
      try {
        const { data, error } = await Compte.sb.rpc("lire_document", { p_objet: objet });
        if (error) throw error;
        const r = Array.isArray(data) ? data[0] : data;
        this.textes[objet] = JSON.parse(r.texte);
      } catch (e) {
        if (this.partie === t) art.innerHTML = `<p class="lec-attente">Le document est momentanément illisible. Votre énergie est gardée : refermez et réessayez dans un instant.</p>`;
        return;
      }
    }
    if (this.partie !== t) return;
    this.htmlArticle(art, t);
    this.dessinerPied();
    const ou = m[objet];
    if (ou && ou.i && !ou.fini) {
      const x = art.children[ou.i];
      if (x) page.scrollTop = x.offsetTop - 20;
    }
    this.avance();
  },
  refermer() {
    if (!this.lecteur || this.lecteur.hidden) return;
    this.noter();
    this.lecteur.hidden = true;
    this.partie = null;
    this.dessiner();
    const b = this.f && !this.f.hidden && this.f.querySelector(".fermer");
    if (b) b.focus();
  },
  creerLecteur() {
    const L = this.lecteur = document.createElement("div");
    L.id = "lecteur";
    L.setAttribute("role", "dialog");
    L.setAttribute("aria-modal", "true");
    L.hidden = true;
    L.innerHTML = `<header><div class="lec-titre"></div><div class="lec-outils">
        <button data-sommaire aria-label="Sommaire" title="Sommaire">☰</button>
        <button data-taille="-1" aria-label="Texte plus petit" title="Texte plus petit">A−</button><button data-taille="1" aria-label="Texte plus grand" title="Texte plus grand">A+</button>
        <button data-nuit aria-label="Papier clair ou sombre" title="Papier clair ou sombre">◐</button><button data-fermer aria-label="Refermer">×</button></div>
      <i class="lec-avance"></i></header>
      <nav class="lec-sommaire" aria-label="Sommaire" hidden></nav>
      <div class="lec-page" tabindex="0"><article></article><footer></footer></div>`;
    document.body.append(L);
    const page = L.querySelector(".lec-page");
    page.addEventListener("scroll", () => {
      this.avance();
      clearTimeout(this.minuteur);
      this.minuteur = setTimeout(() => this.noter(), 250);
    }, { passive: true });
    window.addEventListener("pagehide", () => this.noter());
    L.addEventListener("keydown", (ev) => {
      if (ev.key !== "Escape") ev.stopPropagation();
    });
    L.addEventListener("click", (ev) => {
      const b = ev.target.closest("button");
      if (!b) return;
      if (b.hasAttribute("data-fermer")) this.refermer();
      else if (b.hasAttribute("data-nuit")) {
        const m = this.memoire();
        m.nuit = L.classList.toggle("lec-nuit");
        this.garder(m);
      } else if (b.dataset.taille) this.taille(+b.dataset.taille);
      else if (b.hasAttribute("data-sommaire")) {
        const s = L.querySelector(".lec-sommaire");
        s.hidden = !s.hidden;
      } else if (b.dataset.vers) {
        const x = L.querySelector("article").children[+b.dataset.vers];
        if (x) page.scrollTop = x.offsetTop - 16;
        L.querySelector(".lec-sommaire").hidden = true;
        page.focus();
      } else if (b.dataset.aller) {
        this.refermer();
        this.fermer();
      } else this.clic(ev);
    });
    return L;
  },
  /* La taille change la hauteur du texte : on reste sur le même paragraphe */
  taille(sens) {
    const i = this.repere(), m = this.memoire();
    m.taille = Math.min(1.5, Math.max(0.9, Math.round(((m.taille || 1.08) + sens * 0.08) * 100) / 100));
    this.garder(m);
    this.lecteur.style.setProperty("--taille", m.taille + "rem");
    const x = this.lecteur.querySelector("article").children[i];
    if (x && i) this.lecteur.querySelector(".lec-page").scrollTop = x.offsetTop - 20;
  },
  repere() {
    const page = this.lecteur.querySelector(".lec-page"), l = page.querySelector("article").children;
    let a = 0, b = l.length - 1;
    while (a < b) {
      const c = a + b + 1 >> 1;
      if (l[c].offsetTop <= page.scrollTop + 30) a = c;
      else b = c - 1;
    }
    return Math.max(0, a);
  },
  part() {
    const p = this.lecteur.querySelector(".lec-page"), pied = p.querySelector("footer").offsetHeight;
    return Math.min(1, p.scrollTop / Math.max(1, p.scrollHeight - pied - p.clientHeight));
  },
  avance() {
    this.lecteur.querySelector(".lec-avance").style.width = this.part() * 100 + "%";
  },
  noter() {
    if (!this.partie || !this.lecteur || this.lecteur.hidden || !this.textes[this.partie.p.objet]) return;
    const m = this.memoire(), o = this.partie.p.objet, u = this.part();
    m[o] = { i: this.repere(), pc: Math.min(99, Math.round(u * 100)), fini: u > 0.985 || !!(m[o] && m[o].fini) };
    this.garder(m);
  },
  dessinerPied() {
    const t = this.partie;
    if (!t) return;
    const pied = this.lecteur.querySelector(".lec-page footer"), s = t.d.parties[t.n + 1];
    pied.innerHTML = (s ? `<p>Cahier suivant : <b>${esc(s.nom)}</b> · ${esc(s.sous)} · ${s.minutes} min</p><div class="cahier-bas">${this.htmlPrix(t.d, t.n + 1)}</div>` : `<button class="btn petit" data-fermer>Refermer</button>`) + (this.erreur ? `<div class="message erreur">${esc(this.erreur)}</div>` : "");
    this.avance();
  },
  /* ---------- Du texte en blocs à la page ---------- */
  riche(t) {
    return esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>");
  },
  htmlArticle(art, t) {
    const R = (x) => this.riche(x), bl = this.textes[t.p.objet], somm = [];
    let premier = true;
    const h = [t.d.style === "livre" ? `<div class="lec-tete"><small>${esc(t.d.nom)} · cahier ${t.n + 1}</small><h1>${esc(t.p.nom)}</h1><em>${esc(t.p.sous)}</em></div>` : `<div class="lec-tete"><small>Dossier technique · Léa · atelier CA-6</small><h1>${esc(t.d.nom)}</h1><em>${esc("Un monde, ses lois et ses prix")}</em></div>`];
    for (const b of bl) {
      const [g, x, y] = b;
      if (g === "h") {
        if (x < 4) somm.push([h.length, x, y]);
        h.push(`<h${x}>${R(y)}</h${x}>`);
        if (t.d.style === "livre") premier = true;
      } else if (g === "p") {
        const dit = x.startsWith("—");
        h.push(`<p${premier && !dit && t.d.style === "livre" ? ' class="lec-lettrine"' : dit ? ' class="dit"' : ""}>${R(x)}</p>`);
        premier = false;
      } else if (g === "module") h.push(`<div class="lec-module">${x.map((l) => `<span>${R(l)}</span>`).join("")}</div>`);
      else if (g === "hr") {
        h.push(`<hr>`);
      } else if (g === "fiche") h.push(`<dl class="lec-fiche">${x ? `<div class="lec-nom">${esc(x)}</div>` : ""}${y.map(([k, v]) => `<div${v.length > 26 ? ' class="lec-large"' : ""}><dt>${esc(k)}</dt><dd>${R(v)}</dd></div>`).join("")}</dl>`);
      else if (g === "ul") {
        let n = -1, s = "";
        for (const [k, l] of x) {
          while (n < k) {
            s += "<ul>";
            n++;
          }
          while (n > k) {
            s += "</ul>";
            n--;
          }
          s += `<li>${R(l)}</li>`;
        }
        while (n-- >= 0) s += "</ul>";
        h.push(`<div class="lec-puces">${s}</div>`);
      } else if (g === "table") h.push(`<div class="lec-tableau"><table><thead><tr>${x.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${y.map((l) => `<tr>${l.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      else if (g === "plan") h.push(`<figure class="lec-plan">${x === "infirmerie" ? this.planInfirmerie() : this.planArbre()}</figure>`);
      else if (g === "coupe") {
        h[h.length - 1] = h[h.length - 1].replace(/\s*<\/p>$/, ' <i class="lec-curseur" aria-hidden="true"></i></p>');
        h.push(`<p class="lec-main">J'ai posé les mains à côté du clavier. La suite n'est pas à moi.<span>Léa</span></p>`);
      }
    }
    art.innerHTML = h.join("");
    this.lecteur.querySelector(".lec-sommaire").innerHTML = somm.map(([i, n, x]) => `<button class="n${n}" data-vers="${i}">${esc(x)}</button>`).join("");
  },
  /* ---------- Dessins ---------- */
  couverture(d) {
    if (d.style === "dossier") {
      const g = [...Array(9)].map((_, i) => `<path d="M${20 * i + 20} 0V260M0 ${28 * i + 18}H200"/>`).join("");
      return `<svg viewBox="0 0 200 260" role="img" aria-label="Couverture du dossier Les Fondations"><rect width="200" height="260" rx="8" fill="#0f2a47"/><g stroke="#7dd3fc" stroke-opacity=".13">${g}</g>
        <g fill="none" stroke="#bae6fd" stroke-width="2"><path d="M22 128h46l10 26 8 34 28 0 8-34 10-26h46"/><path d="M78 154h44M86 188h28" stroke-dasharray="4 4"/><rect x="140" y="98" width="18" height="30" fill="#0b1220"/><path d="M34 128v-16l11-9 11 9v16"/></g>
        <path d="M100 196v28" stroke="#f9a8d4" stroke-width="2" stroke-dasharray="3 4"/><circle cx="100" cy="230" r="3" fill="#f9a8d4"/>
        <text x="100" y="48" text-anchor="middle" fill="#e0f2fe" font-size="20" font-weight="800" letter-spacing="1">LES FONDATIONS</text><text x="100" y="68" text-anchor="middle" fill="#7dd3fc" font-size="10" letter-spacing="2">UN MONDE · SES LOIS</text>
        <text x="180" y="248" text-anchor="end" fill="#c4b5fd" font-size="15" font-family="Caveat, cursive">Léa, 22/12</text></svg>`;
    }
    return `<svg viewBox="0 0 200 260" role="img" aria-label="Couverture du Donjon"><rect x="8" y="4" width="188" height="254" rx="6" fill="#d8c9a3"/><rect width="190" height="256" rx="6" fill="#2a1f45"/><path d="M0 6a6 6 0 0 1 6-6h12v256H6a6 6 0 0 1-6-6z" fill="#1a1230"/>
      <rect x="28" y="12" width="150" height="232" rx="4" fill="none" stroke="#c4b5fd" stroke-opacity=".35"/>
      <path d="M46 168q57-34 114 0v52q-57 20-114 0z" fill="#07060d"/><path d="M46 168q57-34 114 0" fill="none" stroke="#c4b5fd" stroke-width="2"/><path d="M60 178q43-22 86 0M72 190q31-14 62 0" fill="none" stroke="#c4b5fd" stroke-opacity=".3"/>
      <circle cx="88" cy="204" r="2.6" fill="#f43f5e"/><circle cx="97" cy="204" r="2.6" fill="#f43f5e"/><path d="M103 150v-15m-5 6l5-7 5 7" stroke="#f6ecd2" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="103" cy="128" r="4.5" fill="#f6ecd2"/>
      <text x="103" y="60" text-anchor="middle" fill="#f6ecd2" font-size="27" font-weight="700" font-family="Georgia, serif">Le Donjon</text><path d="M78 74h50" stroke="#c4b5fd" stroke-width="2"/>
      <text x="103" y="94" text-anchor="middle" fill="#c4b5fd" font-size="16" font-family="Caveat, cursive">sept cahiers</text></svg>`;
  },
  planInfirmerie() {
    const lit = (x, n) => `<rect x="${x - 26}" y="34" width="52" height="96" rx="6" fill="#34d39914" stroke="#6ee7b7"/><rect x="${x - 18}" y="42" width="36" height="20" rx="5" fill="none" stroke="#6ee7b7"/><circle cx="${x}" cy="82" r="38" fill="#34d39912" stroke="#6ee7b7" stroke-dasharray="3 5"/><text x="${x}" y="150" text-anchor="middle">lit ${n}</text>`;
    return `<svg viewBox="0 0 420 430" role="img" aria-label="Plan de l'Infirmerie : trois lits au fond, étagères et bassin à gauche, module de diagnostic à droite de la porte">
      <g fill="none" stroke="#bae6fd" stroke-width="5"><path d="M165 384H60V24h300v360H255"/></g><path d="M165 384a90 90 0 0 1 90-90" fill="none" stroke="#7dd3fc" stroke-dasharray="4 5"/><path d="M255 384v-90" stroke="#bae6fd" stroke-width="3"/>
      <g fill="#dbeafe" font-size="13">${lit(120, 1)}${lit(210, 2)}${lit(300, 3)}
      <rect x="66" y="168" width="22" height="92" fill="#fbbf2414" stroke="#fcd34d"/><path d="M66 191h22M66 214h22M66 237h22" stroke="#fcd34d"/><text x="98" y="210">étagères</text><text x="98" y="226">de guilde</text>
      <circle cx="88" cy="318" r="17" fill="#38bdf822" stroke="#7dd3fc"/><text x="112" y="322">bassin</text>
      <rect x="312" y="296" width="42" height="42" rx="4" fill="#a78bfa22" stroke="#c4b5fd"/><rect x="326" y="306" width="14" height="22" fill="#0b1220" stroke="#c4b5fd"/><text x="306" y="321" text-anchor="end">module</text>
      <text x="210" y="410" text-anchor="middle">entrée</text></g>
      <g fill="#7dd3fc" font-size="12"><path d="M60 10h300M60 5v10M360 5v10M394 24v360M389 24h10M389 384h10" stroke="#7dd3fc"/><text x="210" y="8" text-anchor="middle" style="paint-order:stroke;stroke:#0d2036;stroke-width:6px">5 m</text><text x="394" y="208" text-anchor="middle" style="paint-order:stroke;stroke:#0d2036;stroke-width:8px">6 m</text></g></svg>`;
  },
  planArbre() {
    const c = (x, y, n, p, k = "#7dd3fc") => `<rect x="${x - 72}" y="${y - 23}" width="144" height="46" rx="8" fill="#0b1a2e" stroke="${k}"/><text x="${x}" y="${y - 3}" text-anchor="middle" font-weight="700">${n}</text><text x="${x}" y="${y + 14}" text-anchor="middle" fill="#fcd34d" font-size="12">${p}</text>`;
    return `<svg viewBox="0 0 520 560" role="img" aria-label="Arbre des bâtiments : la Cabane ouvre l'Auberge, l'Infirmerie et la Maison ; l'Auberge et l'Infirmerie ensemble ouvrent l'Armurerie, puis la Salle d'entraînement et la Forge">
      <g fill="none" stroke="#7dd3fc" stroke-width="2" stroke-opacity=".6"><path d="M260 53v32M260 70H85v15M260 70h175v15M85 131v29M260 131v29M85 206v29M260 206v29"/></g>
      <g fill="none" stroke="#f9a8d4" stroke-width="2"><path d="M157 108h16v220h52v19M332 108h16v220h-52v19M260 393v32M188 370H85v55M260 471v26"/></g>
      <g fill="#e0f2fe" font-size="14">${c(260, 30, "Cabane", "10 Essences")}${c(85, 108, "Auberge", "1 000")}${c(260, 108, "Infirmerie", "1 000")}${c(435, 108, "Maison", "1 000")}
      ${c(85, 183, "Auberge 2", "2 000")}${c(260, 183, "Infirmerie 2", "2 000")}${c(85, 258, "Auberge 3", "4 000")}${c(260, 258, "Infirmerie 3", "4 000")}
      ${c(260, 370, "Armurerie", "5 000", "#f9a8d4")}${c(260, 448, "Armurerie 2", "10 000", "#f9a8d4")}${c(85, 448, "Entraînement", "prix caché", "#f9a8d4")}${c(260, 520, "Forge", "10 000", "#f9a8d4")}</g>
      <text x="350" y="366" fill="#f9a8d4" font-size="12">Il faut l'Auberge</text><text x="350" y="382" fill="#f9a8d4" font-size="12">et l'Infirmerie.</text></svg>`;
  }
};
