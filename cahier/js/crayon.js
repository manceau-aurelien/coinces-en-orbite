"use strict";
(function() {
  const { L, H, empreinte, hasard } = window.Ecriture;
  const E = 2;
  const toile = () => {
    const c = document.createElement("canvas");
    c.width = L * E;
    c.height = H * E;
    return c;
  };
  let traces = null, creux = null, tampon = null, motif = null, vide = true;
  function preparer() {
    if (traces) return;
    traces = toile();
    creux = toile();
    const x = creux.getContext("2d");
    x.scale(E, E);
    empreinte(x, "#000", 0, 0);
    tampon = toile();
    const g = document.createElement("canvas");
    g.width = g.height = 256;
    const gx = g.getContext("2d"), d = gx.createImageData(256, 256), r = hasard(31);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = r();
      d.data[i] = 52;
      d.data[i + 1] = 46;
      d.data[i + 2] = 56;
      d.data[i + 3] = v < 0.16 ? 40 : 150 + v * 105;
    }
    gx.putImageData(d, 0, 0);
    motif = traces.getContext("2d").createPattern(g, "repeat");
  }
  function tracer(x0, y0, x1, y1, pression) {
    preparer();
    vide = false;
    const x = traces.getContext("2d"), p = pression || 0.6;
    x.save();
    x.scale(E, E);
    x.lineCap = "round";
    x.strokeStyle = motif;
    for (const [l, a] of [[12, 0.06 + 0.06 * p], [6, 0.08 + 0.1 * p], [2.2, 0.62]]) {
      x.globalAlpha = a;
      x.lineWidth = l;
      x.beginPath();
      x.moveTo(x0, y0);
      x.lineTo(x1, y1);
      x.stroke();
    }
    x.restore();
  }
  function poser(x) {
    if (vide) return;
    const t = tampon.getContext("2d");
    t.globalCompositeOperation = "source-over";
    t.clearRect(0, 0, tampon.width, tampon.height);
    t.drawImage(traces, 0, 0);
    t.globalCompositeOperation = "destination-out";
    t.globalAlpha = 0.95;
    t.drawImage(creux, 0, 0);
    t.globalAlpha = 1;
    x.drawImage(tampon, 0, 0, L, H);
  }
  window.CrayonLecteur = { tracer, poser, vide: () => vide };
})();
