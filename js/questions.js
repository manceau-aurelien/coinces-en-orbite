"use strict";
/* =====================================================================
   QUESTIONS DU JOUR (espace perso, terminal → Mon accès → tuile « avant le prochain ⚡ »)
   Les questions n'apparaissent qu'en touchant la tuile du décompte.
   Deux questions par jour, tirées parmi celles que le terrien n'a pas encore trouvées, deux essais chacune.
   Chaque bonne réponse : merci pour son implication (il participe à la production du vaisseau) et 1 ⚡ offerte.
   La source dit dans quel journal se trouve la réponse (« Short » pour un Short).
   Les réponses ne sont jamais dans la page : c'est le relais qui tire et vérifie (question_du_jour(), repondre_du_jour(p_question, p_reponse)).
   ===================================================================== */
window.Questionnaire = {
  ouvert: false, qs: null, saisie: {}, faux: {}, occupe: false,

  async charger() {
    if (!window.Compte || !Compte.user || !Compte.sb) { this.qs = null; return null; }
    try {
      const { data, error } = await Compte.sb.rpc("question_du_jour");
      if (error) throw error;
      this.qs = Array.isArray(data) && data.length ? data : null;
    } catch (e) { this.qs = null; }
    return this.qs;
  },

  /* Appelé à chaque affichage de « Mon accès » : la tuile ouvre et referme les questions */
  async brancher(el) {
    const tuile = el.querySelector("#b-question-jour"), zone = el.querySelector("#questions-acces");
    if (!tuile || !zone) return;
    tuile.onclick = () => {
      this.ouvert = !this.ouvert;
      zone.hidden = !this.ouvert;
      tuile.setAttribute("aria-expanded", String(this.ouvert));
      if (this.ouvert) { this.rendre(zone); zone.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
    };
    await this.charger();
    this.indice(el);
    if (this.ouvert) this.rendre(zone);
  },

  indice(el) {
    const i = el.querySelector("#qj-indice");
    if (!i) return;
    const qs = this.qs || [], n = qs.filter((q) => q.etat === "ouverte").length;
    i.textContent = !qs.length || qs[0].etat === "aucune" ? ""
      : n ? `❓ ${n === 1 ? "1 question du jour" : `${n} questions du jour`}`
      : qs.some((q) => q.etat === "juste") ? "✓ Questions du jour : à demain" : "Questions du jour : demain";
    i.hidden = !i.textContent;
  },

  bloc(q) {
    const id = q.id, s = this.saisie[id] || "", faux = this.faux[id];
    if (q.etat === "juste") return `<div class="question merci" data-q="${esc(id)}"><p class="q-texte">${esc(q.question)}</p>
      <p class="q-merci"><b>✓ Bonne réponse !</b><br>Merci pour votre implication : en répondant, vous participez à la production du vaisseau.
      Pour cela, nous vous offrons <b>1 ⚡</b>.</p></div>`;
    if (q.etat === "ratee") return `<div class="question" data-q="${esc(id)}"><p class="q-texte">${esc(q.question)}</p>
      <p class="q-faux">Ce n'était pas ça. Cette question reviendra un autre jour.</p></div>`;
    const touches = ["7", "8", "9", "4", "5", "6", "1", "2", "3", ",", "0", "⌫"];
    return `<div class="question" data-q="${esc(id)}"><p class="q-texte">${esc(q.question)}</p>
      <p class="q-source">Réponse dans : ${esc(q.source)} · ${q.essais} essai${q.essais > 1 ? "s" : ""} · 1 ⚡ offerte si c'est juste</p>
      <div class="calculette">
        <div class="ecran-calc${faux ? " faux" : ""}" aria-live="polite"><span>${esc(s) || "&nbsp;"}</span><small>${esc(q.unite || "")}</small></div>
        <div class="touches">${touches.map((t) => `<button type="button" data-t="${t}" aria-label="${t === "⌫" ? "Effacer" : t}">${t}</button>`).join("")}</div>
        <button type="button" class="btn petit principal valider" data-valider ${!s || this.occupe ? "disabled" : ""}>Valider</button>
      </div>
      ${faux ? `<p class="q-faux">Ce n'est pas ça. Il vous reste un essai.</p>` : ""}</div>`;
  },

  rendre(zone) {
    if (!zone) return;
    const qs = this.qs;
    let h;
    if (!qs) h = `<div class="question"><p class="aide" style="margin:0">Les questions du jour ne répondent pas. Rechargez la page.</p></div>`;
    else if (qs[0].etat === "aucune") h = `<div class="question merci"><p class="q-merci">Vous avez trouvé toutes les questions du bord. Bravo ! D'autres arriveront avec les prochains journaux de bord.</p></div>`;
    else {
      const finies = qs.every((q) => q.etat !== "ouverte");
      h = `<p class="q-titre">Questions du jour</p>${qs.map((q) => this.bloc(q)).join("")}
        ${finies ? `<p class="aide" style="margin:.4rem 0 0">De nouvelles questions vous attendent demain.</p>` : ""}`;
    }
    zone.innerHTML = `<div class="questions-jour">${h}</div>`;
    zone.onclick = (ev) => this.clic(ev, zone);
  },

  async clic(ev, zone) {
    const b = ev.target.closest("button"), bloc = ev.target.closest("[data-q]");
    if (!b || !bloc || !this.qs) return;
    const id = bloc.dataset.q, q = this.qs.find((x) => x.id === id);
    if (!q || q.etat !== "ouverte") return;
    let s = this.saisie[id] || "";
    if (b.dataset.t) {
      const t = b.dataset.t;
      if (t === "⌫") s = s.slice(0, -1);
      else if (t === ",") { if (s && !s.includes(",")) s += ","; }
      else if (s.length < 7) s = s === "0" ? t : s + t;
      this.saisie[id] = s; this.faux[id] = false;
      return this.rendre(zone);
    }
    if (!b.hasAttribute("data-valider") || !s || this.occupe) return;
    this.occupe = true; this.rendre(zone);
    const { data, error } = await Compte.sb.rpc("repondre_du_jour", { p_question: id, p_reponse: s.replace(",", ".") });
    this.occupe = false;
    const r = !error && data && data[0];
    this.saisie[id] = "";
    if (!r) { await this.charger(); this.faux[id] = false; return this.rendre(zone); }
    q.etat = r.etat; q.essais = r.essais;
    this.faux[id] = !r.juste && r.etat === "ouverte";
    if (r.juste) {
      if (Compte.vaisseau) { Compte.vaisseau.energie = r.energie; Compte.majBarre(); }
      if (window.Inventaire) Inventaire.annoncer("⚡ +1 énergie perso · merci pour votre aide !");
      const corps = document.getElementById("terminal-corps");
      if (corps && document.getElementById("b-question-jour")) return Compte.rafraichir();
    }
    this.rendre(zone);
    this.indice(zone.closest("#terminal-corps") || document);
  },
};
