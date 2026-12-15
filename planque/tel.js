"use strict";
(() => {
  const petit = matchMedia("(pointer: coarse) and (max-width: 760px), (pointer: coarse) and (max-height: 520px)");
  const H = document.documentElement, suivis = [];
  const couche = () => {
    const o = screen.orientation && screen.orientation.type;
    return o ? o.startsWith("landscape") : innerWidth > innerHeight;
  };
  const TEL = window.TEL = {
    actif: false,
    couche: false,
    suivre(fn) {
      suivis.push(fn);
    },
    /* Dans une page ouverte dans le lecteur : changer d'adresse sans ajouter d'étape à la touche Retour */
    aller(url) {
      location.replace(url);
    },
    /* la planque (planque/index.html) tient la pile de la touche Retour ; on la cherche en remontant les cadres */
    retour() {
      let w = window;
      for (let i = 0; i < 4; i++) {
        try {
          if (w.PlanqueRetour) return w.PlanqueRetour;
          if (w.parent === w) break;
          w = w.parent;
        } catch (e) {
          break;
        }
      }
      return null;
    },
    /* Feuille du bas : on la tire par sa poignée (ou son titre), elle s'arrête à l'une de ses hauteurs.
       o.hauteurs() → [petite, …, grande] en pixels ; o.cran : celui de départ ; o.fermer : appelé si on la tire tout en bas. */
    feuille(el, o) {
      let cran = o.cran || 0, g = null;
      const poser = (h, doux) => {
        el.style.transition = doux ? "height .26s cubic-bezier(.25,.8,.3,1)" : "none";
        el.style.height = h + "px";
      };
      const F = {
        get cran() {
          return cran;
        },
        aller(i, doux = true) {
          if (TEL.couche) {
            el.style.height = "";
            el.style.transition = "";
            return;
          }
          const hs = o.hauteurs();
          cran = Math.max(0, Math.min(hs.length - 1, i));
          poser(hs[cran], doux);
          el.classList.toggle("f-grande", cran === hs.length - 1);
          el.classList.toggle("f-petite", cran === 0);
          if (cran === 0 && o.remonter !== false) el.scrollTop = 0;
          if (o.change) o.change(cran);
        },
        refaire() {
          if (TEL.actif && !TEL.couche) F.aller(cran, false);
          else {
            el.style.height = "";
            el.style.transition = "";
          }
        }
      };
      const prise = (e) => TEL.actif && !TEL.couche && e.target.closest(".f-poignee, .exp-niveau, .exp-titre-wrap") && !e.target.closest("button:not(.f-poignee), a");
      el.addEventListener("pointerdown", (e) => {
        if (!prise(e)) return;
        g = { id: e.pointerId, y: e.clientY, h: el.offsetHeight, t: e.timeStamp, bouge: false, yv: e.clientY, tv: e.timeStamp, v: 0 };
        try {
          el.setPointerCapture(e.pointerId);
        } catch (er) {
        }
      });
      el.addEventListener("pointermove", (e) => {
        if (!g || e.pointerId !== g.id) return;
        const d = g.y - e.clientY;
        if (!g.bouge && Math.abs(d) < 7) return;
        g.bouge = true;
        const dt = e.timeStamp - g.tv;
        if (dt > 0) {
          g.v = 0.6 * g.v + 0.4 * (g.yv - e.clientY) / dt;
          g.yv = e.clientY;
          g.tv = e.timeStamp;
        }
        const hs = o.hauteurs();
        poser(Math.max(o.fermer ? 30 : hs[0] - 30, Math.min(hs[hs.length - 1] + 12, g.h + d)), false);
      });
      const fin = (e) => {
        if (!g || e.pointerId !== g.id) return;
        const a = g, hs = o.hauteurs();
        g = null;
        if (!a.bouge) {
          if (e.type === "pointerup") F.aller(cran === hs.length - 1 ? 0 : cran + 1);
          return;
        }
        const h = el.offsetHeight + a.v * 160;
        if (o.fermer && h < hs[0] * 0.6) return o.fermer();
        let i = 0;
        hs.forEach((x, k) => {
          if (Math.abs(x - h) < Math.abs(hs[i] - h)) i = k;
        });
        F.aller(i);
      };
      el.addEventListener("pointerup", fin);
      el.addEventListener("pointercancel", fin);
      TEL.suivre(() => F.refaire());
      return F;
    }
  };
  function maj() {
    const a = petit.matches, c = a && couche();
    const change = a !== TEL.actif || c !== TEL.couche;
    TEL.actif = a;
    TEL.couche = c;
    H.classList.toggle("tel", a);
    H.classList.toggle("tel-p", a && !c);
    H.classList.toggle("tel-l", c);
    return change;
  }
  maj();
  let t = 0;
  addEventListener("resize", () => {
    maj();
    clearTimeout(t);
    t = setTimeout(() => {
      maj();
      suivis.forEach((f) => f());
    }, 90);
  });
  if (petit.addEventListener) petit.addEventListener("change", () => {
    maj();
    suivis.forEach((f) => f());
  });
})();
