"use strict";
const pc = (x) => Number(x).toLocaleString("fr-FR");
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const nombre = (n) => n == null ? "—" : Number(n).toLocaleString("fr-FR");
let ETAT = null;
const ZONES = {
  "CA-1": [
    {
      id: "socle",
      nom: "Socle de liaison",
      titre: "Le socle de liaison",
      texte: ["C'est ici que les terriens apparaissent quand ils se connectent au vaisseau.", "Byte l'a monté avec des pièces de son dock de veille. Il le dit provisoire."]
    },
    {
      id: "verriere",
      nom: "Verrière",
      titre: "La verrière de la baie de réveil",
      texte: ["Au-dessus des sas, la Terre passe lentement. Le vaisseau tourne autour d'elle depuis 2012."]
    },
    {
      id: "sas01",
      nom: "Sas 01 · Byte",
      titre: "Sas 01 · BYTE",
      texte: ["Ouvert. Vide.", "Son occupant l'a quitté en 2012 pour se mettre en veille de survie près du terminal, et économiser le peu d'énergie qui restait.", "Il y est revenu cinq heures, dans la nuit du 23 au 24 novembre, sans réussir à rester en veille."],
      actions: [{ txt: "Fiche de Byte au terminal", aller: "terminal/equipage/byte" }]
    },
    {
      id: "sas02",
      nom: "Sas 02 · Léa",
      titre: "Sas 02 · LÉA",
      texte: ["Ouvert. Réveil forcé par la surtension, juste après l'impact d'une micrométéorite contre la coque.", "C'est le premier réveil à bord depuis quatorze ans."],
      actions: [{ txt: "Fiche de Léa au terminal", aller: "terminal/equipage/lea" }]
    },
    {
      id: "sas03",
      nom: "Sas 03 · Sora",
      titre: "Sas 03 · SORA",
      texte: ["Fermé. Stase en cours.", "L'énergie du vaisseau est trop basse pour un nouveau réveil."],
      actions: [{ txt: "Fiche de Sora au terminal", aller: "terminal/equipage/sora" }]
    },
    {
      id: "vis",
      nom: "Une vis",
      titre: "Une vis",
      // cachée par Byte (note byte-2)
      texte: ["Une vis qui n'a rien à faire là."]
    },
    { id: "porte-stase", nom: "Porte · Stase profonde", vers: "STA" },
    { id: "porte-couloir", nom: "Couloir →", vers: "CA-2" }
  ],
  "CA-2": [
    {
      id: "baie-g",
      nom: "Baie gauche",
      titre: "La planète bleue",
      texte: ["Une planète bleue et verte, immense. En sortant de son sas, Léa ne savait pas encore qu'elle s'appelait la Terre.", "Les humains qui y vivent sont la seule source d'énergie du vaisseau."]
    },
    {
      id: "baie-d",
      nom: "Baie droite",
      titre: "Vue sur la Terre",
      texte: ["Chaque passage au-dessus des continents dure un peu plus d'une heure. Personne à bord ne s'en lasse."]
    },
    { id: "porte-caissons", nom: "← Baie de réveil", vers: "CA-1" },
    { id: "porte-commune", nom: "Salle commune →", vers: "CA-4" }
  ],
  "CA-4": [
    {
      id: "ecran-mural",
      nom: "Écran mural",
      titre: "Écran mural",
      texte: ["Écran en veille. Il suffit de le toucher du doigt : il s'allume, affiche l'énergie du vaisseau, puis se rendort.", "Léa l'a vu passer de trois à cinq pour cent. Le lendemain, il était revenu à trois."],
      actions: [{ txt: "État du vaisseau au terminal", aller: "terminal/vaisseau" }]
    },
    {
      id: "hublot",
      nom: "Grand hublot",
      titre: "Le grand hublot",
      texte: ["La plus belle vue du bord. C'est ici que l'équipage se retrouvera, une fois réveillé."]
    },
    {
      id: "canape",
      nom: "Banquette",
      titre: "La banquette du salon",
      texte: ["Deux grands coussins orange, face à la Terre."]
    },
    {
      id: "lumiere",
      nom: "Lumière du terminal",
      titre: "Une lumière qui clignote",
      texte: ["TERMINAL →", "La seule lumière vivante du salon. Elle indique le chemin du poste terminal."],
      actions: [{ txt: "Y aller", aller: "salle/CA-3" }]
    },
    { id: "porte-couloir", nom: "← Couloir", vers: "CA-2" },
    { id: "porte-terminal", nom: "Terminal →", vers: "CA-3" }
  ],
  "CA-3": [
    { id: "ecran", nom: "Terminal", terminal: true },
    { id: "casque", nom: "Casque de connexion", terminal: true },
    {
      id: "hublot",
      nom: "Hublot",
      titre: "Le hublot du poste",
      texte: ["Le terminal est installé face à la Terre. Le signal passe mieux de ce côté de la coque."]
    },
    {
      id: "dock",
      nom: "Dock de veille",
      titre: "Le dock de veille",
      texte: ["Un socle relié au terminal par un câble lumineux. C'est là que Byte a passé quatorze ans en veille de survie."],
      actions: [{ txt: "Fiche de Byte", aller: "terminal/equipage/byte" }]
    },
    { id: "porte-commune", nom: "← Salle commune", vers: "CA-4" },
    { id: "porte-atelier", nom: "Porte · Atelier + Projection", vers: "CA-6" }
  ]
};
function soraEveillee() {
  const m = ETAT.equipage.find((x) => x.id === "sora");
  return !!(m && m.etat === "eveille");
}
function reveilSora() {
  const sas = ZONES["CA-1"].find((z) => z.id === "sas03");
  if (sas) Object.assign(sas, { texte: ["Ouvert. Vide.", "Sora en est sortie. Elle travaille au salon, sur la cloison derrière la banquette."] });
}
function zonesAtelier() {
  const A = ETAT.atelier || {}, projets = (ETAT.projets || []).slice(0, 6);
  const allumees = Math.min(22, 4 + 2 * (ETAT.projets || []).length);
  const machines = {
    titre: "Les machines de l'atelier",
    texte: [
      `${allumees} machines sur 22 tournent.`,
      "Quatre se sont rallumées à l'ouverture de l'atelier. Depuis, chaque programme sorti en a réveillé deux.",
      "Les autres dorment encore. Il leur faudra de l'énergie."
    ]
  };
  const zones = [
    {
      id: "verriere",
      nom: "Verrière",
      titre: "La verrière de l'atelier",
      texte: ["Une longue verrière au-dessus des écrans. Léa code avec la Terre au-dessus de la tête : c'est pour elle qu'elle travaille."]
    },
    { id: "baie-g", nom: "Machines endormies", ...machines },
    { id: "baie-d", nom: "Machines (droite)", ...machines }
  ];
  const E = A.en_cours;
  if (E) zones.push({
    id: "etabli",
    nom: "Établi de Léa",
    titre: `Sur l'établi : ${E.nom}`,
    texte: [E.resume, E.avancement == null ? "" : `${E.par ? E.par + " · " : ""}avancement : ${E.avancement} %.`, ...(E.journal || []).map((j) => `${j.date} · ${j.texte}`)].filter(Boolean),
    actions: E.fiche ? [{ txt: "Voir la fiche au terminal", aller: E.fiche }] : []
  });
  zones.push({
    id: "etagere",
    nom: "Étagère des programmes",
    titre: "L'étagère des programmes",
    texte: [
      projets.length ? `${projets.length} programme${projets.length > 1 ? "s" : ""} sorti${projets.length > 1 ? "s" : ""} de l'atelier. Touchez une cartouche pour la voir.` : "Aucun programme n'est encore sorti de l'atelier.",
      "Les cases vides attendent les prochains."
    ],
    actions: [{ txt: "Tous les projets au terminal", aller: "terminal/projets" }]
  });
  for (const p of projets) zones.push({ id: `prog-${p.id}`, nom: p.nom, projet: p.id });
  zones.push({ id: "porte-terminal", nom: "← Terminal", vers: "CA-3" }, { id: "porte-projection", nom: "Projection →", vers: "CA-5" });
  return zones;
}
async function demarrer() {
  try {
    const r = await fetch("etat.json", { cache: "no-store" });
    ETAT = await r.json();
  } catch (e2) {
    document.body.insertAdjacentHTML("afterbegin", '<p class="message erreur" style="margin:5rem 1rem">Liaison perdue avec le vaisseau. Réessayez dans un instant.</p>');
    return;
  }
  if (window.Inventaire) {
    Inventaire.ajouterProjets(ETAT.projets || []);
    Inventaire.ajouterDocuments(ETAT.documents || []);
  }
  const e = ETAT.energie;
  $("#jauge-mini-plein").style.width = `${Math.max(2, e)}%`;
  $("#jauge-mini-txt").textContent = `${pc(e)} %`;
  $("#arrivee-energie").textContent = `${pc(e)} %`;
  document.addEventListener("click", (ev) => {
    const a = ev.target.closest("[data-aller]");
    if (a) {
      ev.preventDefault();
      aller(a.dataset.aller);
      return;
    }
    const f = ev.target.closest("[data-fermer]");
    if (f) {
      ev.preventDefault();
      f.dataset.fermer === "terminal" ? fermerTerminal() : fermerPanneau();
    }
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      const loupe = $("#mur-loupe");
      if (loupe && !loupe.hidden) {
        loupe.hidden = true;
        ev.stopImmediatePropagation();
        return;
      }
      if (!$("#terminal").hidden) {
        fermerTerminal();
        ev.stopImmediatePropagation();
        return;
      }
      if (!$("#panneau").hidden) {
        fermerPanneau();
        ev.stopImmediatePropagation();
        return;
      }
    }
  });
  $("#btn-acces").addEventListener("click", () => aller("terminal/acces"));
  $("#btn-connexion").addEventListener("click", seConnecter);
  $("#onglets").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-onglet]");
    if (b) aller(`terminal/${b.dataset.onglet}`, true);
  });
  window.addEventListener("hashchange", route);
  if (soraEveillee() && window.MurSora) reveilSora();
  route();
  if (window.Compte) window.Compte.demarrer();
}
function salle(id) {
  return ETAT.salles.find((s) => s.id === id);
}
function requis(s) {
  return (ETAT.secteurs.find((x) => x.id === s.secteur) || {}).requis || 0;
}
function secteur(s) {
  return ETAT.secteurs.find((x) => x.id === s.secteur) || {};
}
function ouverte(s) {
  if (s.verrou) return false;
  return !!secteur(s).ouvert || requis(s) <= ETAT.energie;
}
function aDecouvrir(s) {
  return !!secteur(s).a_decouvrir;
}
function etatAtelier() {
  const s = salle("CA-6");
  return !s || !ouverte(s) ? "ferme" : aDecouvrir(s) ? "seuil" : "eclaire";
}
function peut3D() {
  return !!(window.Visite3D && window.Visite3D.disponible && window.Visite3D.disponible());
}
function seConnecter() {
  if (peut3D()) window.Visite3D.connecter();
  aller("3d/CA-1");
}
function en3D() {
  return document.body.classList.contains("mode-3d") && peut3D();
}
function aller(cible, remplacer = false) {
  const h = `#${cible}`;
  if (location.hash === h) {
    route();
    return;
  }
  if (remplacer) {
    history.replaceState(null, "", h);
    route();
  } else location.hash = h;
}
let dernierHash = "";
function route() {
  const h = location.hash.replace(/^#/, "");
  if (/(^|&)(access_token|error)=/.test(h)) return montrer("arrivee");
  const [vue, a, b] = h.split("/").map(decodeURIComponent);
  fermerPanneau();
  if (vue === "terminal" && en3D() && !window.Visite3D.auPoste()) {
    history.replaceState(null, "", "#" + (dernierHash || "3d/CA-1"));
    const cible = [a, b].filter(Boolean).map(encodeURIComponent).join("/") || "vaisseau";
    return ouvrirPanneau({
      sur: "Terminal CA-3",
      titre: "Le terminal est au poste CA-3",
      texte: ["On ne s'y connecte qu'au poste terminal, au bout de la salle commune : s'asseoir et mettre le casque."],
      actions: [{ txt: "🎧 Y aller", aller: `poste/${cible}` }]
    });
  }
  if (vue === "poste") {
    history.replaceState(null, "", "#" + (dernierHash || "3d/CA-1"));
    if (en3D()) window.Visite3D.allerAuPoste([a, b].filter(Boolean).join("/"));
    else aller(`terminal/${[a, b].filter(Boolean).join("/") || "vaisseau"}`, true);
    return;
  }
  if (vue === "terminal") {
    if ($("#vue-3d").hidden) montrer("arrivee");
    ouvrirTerminal(a || "vaisseau", b);
    return;
  }
  $("#terminal").hidden = true;
  if (["salle", "plan", "porte", "mur"].includes(vue)) {
    if (en3D() && !$("#vue-3d").hidden) {
      history.replaceState(null, "", "#" + (dernierHash || "3d/CA-1"));
      return vue === "salle" ? window.Visite3D.marcherVers(a) : void 0;
    }
    history.replaceState(null, "", "#3d/CA-1");
    return route();
  }
  dernierHash = h;
  if (vue === "3d") {
    if (!peut3D()) {
      dernierHash = "";
      montrer("arrivee");
      $("#sans-3d").hidden = false;
      return;
    }
    if ($("#vue-3d").hidden) montrer("3d");
    return window.Visite3D.ouvrir(a || "CA-1");
  }
  montrer("arrivee");
}
function montrer(nom) {
  for (const v of document.querySelectorAll(".vue")) v.hidden = v.id !== `vue-${nom}`;
  document.body.classList.toggle("mode-3d", nom === "3d");
  if (nom !== "3d" && window.Visite3D) window.Visite3D.fermer();
  window.scrollTo(0, 0);
}
function agir(z, salleCode) {
  if (!z) return;
  if (z.terminal) return aller("terminal/vaisseau");
  if (z.projet) return ouvrirProjet(z.projet, null);
  if (z.porteInfo) return ouvrirPanneauPorte(z.porteInfo);
  if (z.vers) {
    const s = salle(z.vers);
    if (ouverte(s)) return window.Visite3D.marcherVers(z.vers);
    return ouvrirPanneauPorte(s, true);
  }
  ouvrirPanneau({
    sur: salleCode || "",
    titre: z.titre || z.nom,
    texte: (z.texte || []).map((t) => t.replace("{E}", pc(ETAT.energie))),
    actions: z.actions || []
  });
}
function ouvrirPanneau({ sur, titre, texte, actions = [], ferme = false }) {
  if (en3D()) actions = actions.filter((a) => !/^terminal(\/|$)/.test(a.aller));
  const p = $("#panneau");
  p.classList.toggle("ferme", ferme);
  $("#panneau-sur").textContent = sur || "";
  $("#panneau-titre").textContent = titre;
  $("#panneau-texte").innerHTML = texte.map((t) => `<p>${esc(t)}</p>`).join("");
  $("#panneau-actions").innerHTML = actions.map((a, i) => `<button class="btn ${i === 0 ? "principal" : ""} petit" data-aller="${esc(a.aller)}">${esc(a.txt)}</button>`).join("");
  p.hidden = false;
}
function fermerPanneau() {
  $("#panneau").hidden = true;
}
function ouvrirPanneauPorte(s, depuisSalle = false) {
  const sec = ETAT.secteurs.find((x) => x.id === s.secteur);
  const manque = sec.requis - ETAT.energie;
  const actions = [];
  if (s.verrou) return ouvrirPanneau({ ferme: true, sur: "Accès verrouillé", titre: `${s.code} · ${s.nom}`, texte: s.verrou, actions });
  actions.push({ txt: "Comment recharger le vaisseau ?", aller: "terminal/vaisseau" });
  ouvrirPanneau({
    ferme: true,
    sur: `Accès verrouillé · ${sec.requis} % requis`,
    titre: `${s.code} · ${s.nom}`,
    texte: [
      `Énergie insuffisante : le vaisseau est à ${pc(ETAT.energie)} %, il en faut ${sec.requis} % pour ouvrir ${sec.ouvre || sec.nom}.`,
      `Il manque ${pc(manque)} %. L'équipage se heurte à la même porte.`
    ],
    actions
  });
}
function ouvrirTerminal(onglet, detail) {
  const t = $("#terminal");
  const etaitFerme = t.hidden;
  t.hidden = false;
  if (etaitFerme) {
    t.querySelector(".terminal-ecran").style.animation = "none";
    void t.offsetWidth;
    t.querySelector(".terminal-ecran").style.animation = "";
  }
  for (const b of document.querySelectorAll("#onglets [data-onglet]")) b.setAttribute("aria-selected", b.dataset.onglet === onglet ? "true" : "false");
  const corps = $("#terminal-corps");
  corps.scrollTop = 0;
  const rendus = { vaisseau: ongletVaisseau, equipage: ongletEquipage, journal: ongletJournal, projets: ongletProjets, acces: ongletAcces };
  (rendus[onglet] || ongletVaisseau)(corps, detail);
}
function fermerTerminal() {
  $("#terminal").hidden = true;
  aller(dernierHash || "accueil");
}
function ongletVaisseau(el) {
  const e = ETAT.energie, c = ETAT.carburant || {};
  const paliers = ETAT.secteurs.filter((s) => s.requis > 0);
  el.innerHTML = `
    <h3>État du vaisseau</h3>
    <p class="aide">Date de bord : ${esc(ETAT.date_bord)}. Mode économie : seul le secteur A est alimenté.</p>
    <div class="bloc">
      <h4>Énergie commune</h4>
      <div class="jauge" role="img" aria-label="Énergie : ${pc(e)} %">
        <span class="valeur" style="left:${e}%">${pc(e)} %</span>
        <span class="plein" style="width:calc(${Math.max(e, 1)}% - 4px)"></span>
        ${paliers.map((p, i) => `<span class="palier${i === paliers.length - 1 ? " dernier" : ""}" style="left:${p.requis}%"><span>${p.requis} %<br><b>${esc(p.nom)}</b></span></span>`).join("")}
      </div>
      <ul class="paliers-liste">${paliers.map((p) => `<li><b>${p.requis} %</b> · ${esc(p.nom)}</li>`).join("")}</ul>
    </div>
    <div class="bloc">
      <h4>Carburant reçu de la Terre</h4>
      <p class="aide" style="margin-top:0">Le vaisseau ne se recharge qu'avec l'attention des humains : chaque vue, chaque j'aime,
        chaque commentaire et chaque abonnement à la chaîne nous rend un peu d'énergie.</p>
      <div class="chiffres">
        <div class="chiffre"><b>${nombre(c.vues)}</b><span>vues</span></div>
        <div class="chiffre"><b>${nombre(c.jaime)}</b><span>j'aime</span></div>
        <div class="chiffre"><b>${nombre(c.commentaires)}</b><span>commentaires</span></div>
        <div class="chiffre"><b>${nombre(c.abonnes)}</b><span>abonnements</span></div>
      </div>
      <p class="aide">${c.releve_le ? `Relevé du ${new Date(c.releve_le).toLocaleDateString("fr-FR")}.` : "Premier relevé en cours."}</p>
      <div class="actions"><a class="btn principal" href="${esc(ETAT.chaine)}" target="_blank" rel="noopener">⚡ Envoyer du carburant</a></div>
    </div>
    <div class="bloc">
      <h4>Vue extérieure</h4>
      <img class="ext" src="img/vaisseau-exterieur.jpg" alt="Le vaisseau vu de l'extérieur, presque éteint, au-dessus de la Terre" loading="lazy">
    </div>`;
}
function ongletEquipage(el, id) {
  const m = id && ETAT.equipage.find((x) => x.id === id);
  if (m) return ficheMembre(el, m);
  const actifs = ETAT.equipage.filter((x) => x.etat === "eveille").length;
  el.innerHTML = `
    <h3>Équipage</h3>
    <p class="aide">${actifs} IA éveillées, ${ETAT.equipage.length - actifs} en stase. Les fiches des IA en stase restent verrouillées jusqu'à leur réveil.</p>
    <div class="equipage">${ETAT.equipage.map((x) => `
      <button class="membre${x.etat === "stase" ? " stase" : ""}" data-aller="terminal/equipage/${x.id}">
        <span class="etat">${x.etat === "stase" ? "EN STASE" : "ÉVEILLÉ"}</span>
        <img src="portraits/${x.id}.svg" alt="" loading="lazy">
        <b>${esc(x.nom)}</b><small>${esc(x.lieu)}</small>
      </button>`).join("")}</div>`;
}
function ficheMembre(el, m) {
  const stase = m.etat === "stase";
  el.innerHTML = `
    <button class="btn petit" data-aller="terminal/equipage">← Équipage</button>
    <div class="fiche" style="margin-top:1rem">
      <div class="fiche-gauche">
        <img src="portraits/${m.id}.svg" alt="${esc(m.nom)}" ${stase ? 'style="filter:grayscale(1) brightness(.45) blur(2px)"' : ""}>
        ${!stase ? `<div id="journal-livre"></div>` : ""}
        ${!stase && m.id === "lea" ? `<div id="site-lea"></div>` : ""}
      </div>
      <div>
        <p class="panneau-sur" style="color:${stase ? "var(--rouge-pale)" : "var(--cyan)"} !important">${stase ? "EN STASE" : "ÉVEILLÉ"}${m.numero ? ` · IA n° ${m.numero}` : ""}</p>
        <h3 style="font-size:1.8rem">${esc(m.nom)}</h3>
        ${stase ? `<p class="aide">Emplacement : ${esc(m.lieu)}.</p>
             <div class="message erreur">Données verrouillées. La fiche complète sera lisible au réveil de ${esc(m.nom)}, quand le vaisseau aura assez d'énergie.</div>` : `<p class="aide"><b>${esc(m.role)}</b><br>Emplacement : ${esc(m.lieu)}.</p><ul>${m.fiche.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`}
      </div>
    </div>`;
  el.dataset.journal = stase ? "" : m.id;
  if (!stase) Journaux.rendre(el, m.id);
  if (!stase && m.id === "lea" && window.Inventaire) Inventaire.rendreFiche(el.querySelector("#site-lea"), "site_lea");
}
function ongletJournal(el) {
  el.innerHTML = `
    <h3>Journal de bord</h3>
    <p class="aide">Tout ce que les caméras du bord ont enregistré depuis le réveil, dans l'ordre.</p>
    ${ETAT.journal.filter((j) => j.lien).map((j) => `
      <a class="entree" href="${esc(j.lien)}" target="_blank" rel="noopener">
        ${j.image ? `<img${j.vertical ? ` class="vertical"` : ""} src="${esc(j.image)}" alt="" loading="lazy">` : `<span class="vignette">📡</span>`}
        <span>
          <span class="type">${j.type === "episode" ? `Journal de bord n° ${j.numero}${j.duree ? ` · ${j.duree}` : ""}` : "Message court"} · ${new Date(j.date).toLocaleDateString("fr-FR")}</span>
          <b>${esc(j.titre)}</b>
          <p>${esc(j.resume)}</p>
        </span>
      </a>`).join("")}`;
}
function ongletProjets(el) {
  if (!ETAT.projets.length) {
    el.innerHTML = `
      <h3>Projets du bord</h3>
      <div class="vide">
        <div class="icone">🛠️</div>
        <b>Aucune application n'a encore été créée à bord.</b>
        <p>L'atelier de codage (CA-6) est éteint. Il se rallumera à 25 % d'énergie, avec la salle de projection.<br>
          Chaque appli créée par l'équipage apparaîtra ici : son lien, son avancement et son journal de construction.
          Votre accès au vaisseau gardera votre progression dans toutes les applis.</p>
      </div>`;
    return;
  }
  const RAYONS = [
    { type: "jeu", titre: "🎮 Jeux", vide: "Aucun jeu n'est encore sorti de l'atelier de codage." },
    { type: "appli", titre: "🧰 Applis", vide: "Aucune appli n'est encore sortie de l'atelier de codage. L'équipage y travaille." }
  ];
  const carte = (p) => {
    const a = !p.objet || window.Inventaire && Inventaire.possede(p.objet);
    const pastille = !p.objet ? "" : a ? `<span class="prix ok">✓ Débloqué</span>` : `<span class="prix">${p.cout} ⚡</span>`;
    return `<button type="button" class="entree projet" data-projet="${esc(p.id)}">
      ${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : `<span class="vignette">${p.type === "jeu" ? "🎮" : "🧰"}</span>`}
      <span><span class="type">${esc(p.etat || "")}</span><b>${esc(p.nom)}</b><p>${esc(p.resume || "")}</p>${pastille}</span>
    </button>`;
  };
  el.innerHTML = `<h3>Projets du bord</h3>${RAYONS.map((r) => {
    const l = ETAT.projets.filter((p) => (p.type || "appli") === r.type);
    return `<h4 class="rayon">${r.titre}</h4>${l.length ? l.map(carte).join("") : `<p class="aide rayon-vide">${r.vide}</p>`}`;
  }).join("")}${window.Documents ? Documents.rayon() : ""}`;
  el.onclick = (ev) => {
    const b = ev.target.closest("[data-projet]"), d = ev.target.closest("[data-document]");
    if (b) ouvrirProjet(b.dataset.projet, el);
    else if (d) Documents.ouvrir(d.dataset.document, el);
  };
  if (window.Inventaire) Inventaire.assurer().then((neuf) => {
    if (neuf && el.isConnected) ongletProjets(el);
  });
}
const PF = { id: null, confirmer: false, occupe: false, erreur: "" };
function ouvrirProjet(id, liste) {
  const p = ETAT.projets.find((x) => x.id === id);
  if (!p) return;
  if (PF.id !== id) Object.assign(PF, { id, confirmer: false, erreur: "" });
  let f = $("#projet-fenetre");
  if (!f) {
    f = document.createElement("div");
    f.id = "projet-fenetre";
    f.innerHTML = `<div class="pf-boite" role="dialog" aria-modal="true"><button class="fermer" aria-label="Fermer">×</button><div class="pf-video"></div><div class="pf-texte"></div></div>`;
    document.body.append(f);
    const fermer = () => {
      f.hidden = true;
      const v2 = f.querySelector("video");
      if (v2) v2.pause();
    };
    f.addEventListener("click", (ev) => {
      if (ev.target === f || ev.target.closest(".fermer")) fermer();
    });
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && !f.hidden) {
        ev.stopImmediatePropagation();
        fermer();
      }
    }, true);
  }
  f.querySelector(".pf-boite").setAttribute("aria-label", p.nom);
  const vid = f.querySelector(".pf-video");
  if (vid.dataset.projet !== id) {
    vid.dataset.projet = id;
    vid.innerHTML = p.apercu ? `<video src="${esc(p.apercu)}" ${p.image ? `poster="${esc(p.image)}"` : ""} autoplay muted loop playsinline></video>` : p.image ? `<img src="${esc(p.image)}" alt="">` : "";
  }
  vid.classList.toggle("paysage", !p.apercu);
  const v = vid.querySelector("video");
  if (v && f.hidden) {
    v.currentTime = 0;
    v.play().catch(() => {
    });
  }
  rendreProjet(p, f.querySelector(".pf-texte"), liste);
  f.hidden = false;
  f.querySelector(".fermer").focus();
}
function rendreProjet(p, el, liste) {
  const a = !p.objet || window.Inventaire && Inventaire.possede(p.objet);
  const C = window.Compte || {}, e = C.vaisseau ? C.vaisseau.energie : 0;
  const jouer = p.type === "jeu" ? "Jouer" : "Ouvrir l'appli";
  let bas;
  if (a) bas = `<a class="btn principal" href="${esc(p.lien)}" target="_blank" rel="noopener">${jouer} ↗</a>`;
  else if (!C.user) bas = `<p class="aide">${p.cout} ⚡ d'énergie perso pour y accéder. En créant votre accès gratuit, vous recevez <b>5 ⚡</b> tout de suite.</p>
    <button class="btn principal" data-aller="terminal/acces">Ouvrir mon accès</button>`;
  else if (e < p.cout) bas = `<button class="btn" disabled>Débloquer · ${p.cout} ⚡</button><p class="aide">Il vous manque ${p.cout - e} ⚡. Vous en gagnez une chaque jour où vous revenez à bord, et avec les questions du jour (terminal, Mon accès).</p>`;
  else if (PF.confirmer) bas = `<p class="aide">Dépenser ${p.cout} ⚡ ? Il vous en restera ${e - p.cout}. C'est pour toujours : il restera dans votre inventaire.</p>
    <div class="actions"><button class="btn principal" data-oui ${PF.occupe ? "disabled" : ""}>Oui, débloquer</button><button class="btn" data-non>Non</button></div>`;
  else bas = `<button class="btn principal" data-demander>Débloquer · ${p.cout} ⚡</button><p class="aide">Vous avez ${e} ⚡.</p>`;
  el.innerHTML = `<span class="type">${esc(p.etat || "")}</span><h3>${esc(p.nom)}</h3><p>${esc(p.resume || "")}</p>
    <div class="pf-bas">${bas}</div>${PF.erreur ? `<div class="message erreur">${esc(PF.erreur)}</div>` : ""}`;
  el.onclick = async (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-aller")) $("#projet-fenetre").hidden = true;
    else if (b.hasAttribute("data-demander")) {
      PF.confirmer = true;
      PF.erreur = "";
      rendreProjet(p, el, liste);
    } else if (b.hasAttribute("data-non")) {
      PF.confirmer = false;
      rendreProjet(p, el, liste);
    } else if (b.hasAttribute("data-oui") && !PF.occupe) {
      PF.occupe = true;
      rendreProjet(p, el, liste);
      const r = await Inventaire.prendre(p.objet);
      PF.occupe = false;
      PF.confirmer = false;
      PF.erreur = r.ok ? "" : r.erreur === "energie" ? "Énergie perso insuffisante : revenez demain, chaque jour de visite rapporte 1 ⚡." : "Le déblocage a échoué. Rechargez la page pour vérifier votre énergie.";
      rendreProjet(p, el, liste);
      if (r.ok && liste && liste.isConnected) ongletProjets(liste);
    }
  };
}
function ongletAcces(el) {
  if (window.Compte) window.Compte.rendre(el);
  else el.innerHTML = `<div class="message erreur">Module d'accès indisponible.</div>`;
}
window.VaisseauApp = {
  aller,
  seConnecter,
  noterVue(h) {
    dernierHash = h;
  },
  salle,
  ouverte,
  soraEveillee,
  etat: () => ETAT,
  etatAtelier,
  agirZone(salleId, zoneId) {
    if (zoneId === "seuil-b") {
      const s = salle("CA-6"), sec = secteur(s);
      return ouvrirPanneau({ sur: sec.ouvert_le || "Secteur ouvert", titre: `${s.code} · ${s.nom}`, texte: sec.a_decouvrir || [] });
    }
    let zones = [];
    if (salleId === "CA-6") zones = zonesAtelier();
    else {
      const fn = ZONES[salleId];
      zones = fn ? typeof fn === "function" ? fn(salle(salleId)) : fn : [];
    }
    const z = zones.find((x) => x.id === zoneId);
    if (z) agir(z, salleId);
  }
};
document.addEventListener("DOMContentLoaded", demarrer);
