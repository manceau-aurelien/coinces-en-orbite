"use strict";
/* Le livre : chaque feuille est une vraie surface souple (WebGL 2) qui se cintre, porte une ombre et suit le doigt.
   Aucun verrou : on peut attraper, relâcher ou relancer des pages pendant que d'autres tournent encore. */
(function () {
  const { L, H, Plume, parchemin } = window.Ecriture;
  const P = window.PagesSora;
  const N = Math.ceil(P.TOTAL / 2);             // feuilles de papier ; la feuille 0 est la couverture
  const PMAX = N;                               // p = nombre de feuilles tournées
  const DISTANCE = 3600;                        // recul de la caméra (unités de page)
  const toile = document.querySelector("#livre");
  const lecture = document.querySelector("#lecture");
  const sobre = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const gl = toile.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
  let S = 1, VL = 1, VH = 1, dpr = 1, simple = false, pret = false;
  let p = 0, cote = 1;                          // cote : page montrée sur téléphone (1 = droite, -1 = gauche)
  let camera = { x: L / 2, anim: null };
  let budgetVivant = sobre ? Infinity : 0, ecrit = sobre, tEcrit = 0;

  const feuilles = [];
  for (let k = 0; k <= N; k++) feuilles.push({ k, t: 0, v: 0, anim: null, m: 0, mCible: 0, v0: 1, l: k ? L : L + 10, h: k ? H : H + 22 });

  /* ---------- Géométrie d'une feuille : arc de courbure b autour de l'angle moyen ---------- */
  function point(u, t, b, l) {
    const th = Math.PI * t;
    if (Math.abs(b) < 1e-3) return [u * Math.cos(th) * l, u * Math.sin(th) * l];
    const a = th - b, c = a + 2 * b * u;
    return [((Math.sin(c) - Math.sin(a)) / (2 * b)) * l, (-(Math.cos(c) - Math.cos(a)) / (2 * b)) * l];
  }
  /* Libre : le bord part d'abord puis traîne dans l'air. Tenue au doigt : le bord mène. */
  function courbure(f, t) {
    if (f.k === 0) return 0;
    const libre = 0.48 * Math.sin(2 * Math.PI * t), tenue = 0.86 * Math.sin(Math.PI * t);
    return libre + (tenue - libre) * f.m;
  }
  function xEcran(f, u, t) {
    const [x, z] = point(u, t, courbure(f, t), f.l);
    return { x, k: DISTANCE / (DISTANCE - z) };
  }

  /* ---------- WebGL ---------- */
  let prog, progPlat, maille, nbIndices, aniso, texRuban;
  const VS = `#version 300 es
  in vec2 a; uniform vec2 uT; uniform float uTour, uB, uV0, uSkew, uBiais, uOmbre; uniform vec4 uCam;
  out vec2 uv; out vec3 nor; out vec3 pos;
  void main(){
    float PI=3.14159265;
    vec2 q=a; if(uOmbre>.5) q=vec2(a.x*1.04, a.y*1.04-.02);
    float t=clamp(uTour+uSkew*(a.y-uV0)*sin(PI*uTour),0.,1.);
    float th=PI*t, b=uB, A=th-b, C=A+2.*b*q.x; float x,z;
    if(abs(b)<1e-3){ x=q.x*cos(th); z=q.x*sin(th); }
    else { x=(sin(C)-sin(A))/(2.*b); z=-(cos(C)-cos(A))/(2.*b); }
    z=max(z,0.);
    pos=vec3(x*uT.x,(q.y-.5)*uT.y,z*uT.x);
    nor=vec3(-sin(C),0.,cos(C)); uv=q;
    vec3 w=pos;
    if(uOmbre>.5){ w.x+=pos.z*.16; w.y+=pos.z*.1; w.z=0.; }
    float D=uCam.w, k=(D-w.z)/D;
    gl_Position=vec4((w.x-uCam.x)*uCam.y, -w.y*uCam.z, (-w.z/D-uBiais)*k, k);
  }`;
  const FS = `#version 300 es
  precision highp float;
  in vec2 uv; in vec3 nor; in vec3 pos; out vec4 o;
  uniform sampler2D uR, uVe; uniform vec4 uCam; uniform float uOmbre, uTour, uPapier;
  void main(){
    float h=clamp(pos.z/560.,0.,1.);
    if(uOmbre>.5){
      float f=mix(.03,.34,h);
      float al=smoothstep(0.,f,1.04-uv.x)*smoothstep(-.02,f*.6-.02,uv.y)*smoothstep(-.02,f*.6-.02,1.-uv.y);
      o=vec4(vec3(.09,.05,.02),1.)*(al*(.40-.22*h)*smoothstep(0.,.06,h+.02)); return;
    }
    vec3 n=normalize(nor), vue=vec3(uCam.x,0.,uCam.w)-pos;
    bool face=dot(n,vue)>0.;
    vec3 c=face?texture(uR,uv).rgb:texture(uVe,vec2(1.-uv.x,uv.y)).rgb;
    if(!face) n=-n;
    vec3 lum=normalize(vec3(-.36,-.4,.86));
    float d=dot(n,lum)/lum.z;
    float s=clamp(.70+.30*d,.62,1.04);
    c*=vec3(s,s*.988,s*.965);
    float contre=clamp(1.-n.z,0.,1.)*uPapier;
    c+=vec3(.075,.05,.02)*contre*step(d,1.);
    if(uPapier>.5){
      float bord=uv.x*560.;
      c*=1.-.34*exp(-bord/15.)-.13*exp(-bord/62.);
      c*=1.+.035*smoothstep(60.,150.,bord)*(1.-smoothstep(150.,330.,bord));
    } else if(!face){ c*=1.-.3*exp(-uv.x*560./20.); }
    o=vec4(c,1.);
  }`;
  const VP = `#version 300 es
  in vec2 a; uniform vec4 uRect, uCam; out vec2 uv; out vec2 px;
  void main(){ vec2 w=mix(uRect.xy,uRect.zw,a); uv=a; px=w; gl_Position=vec4((w.x-uCam.x)*uCam.y,-w.y*uCam.z,0.,1.); }`;
  const FP = `#version 300 es
  precision highp float; in vec2 uv; in vec2 px; out vec4 o;
  uniform vec4 uCol, uBoite; uniform float uFlou, uTexe; uniform sampler2D uR;
  void main(){
    if(uTexe>.5){ o=texture(uR,uv)*uCol.a; return; }
    float al=uCol.a;
    if(uFlou>0.){ vec2 c=(uBoite.xy+uBoite.zw)*.5, d=abs(px-c)-(uBoite.zw-uBoite.xy)*.5+uFlou;
      float r=length(max(d,0.)); al*=1.-smoothstep(0.,uFlou*2.,r); al*=al; }
    o=vec4(uCol.rgb,1.)*al;
  }`;

  function programme(vs, fs, noms) {
    const pr = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([ty, src]) => {
      const s = gl.createShader(ty);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(pr, s);
    });
    gl.bindAttribLocation(pr, 0, "a");
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    const u = {};
    noms.forEach((n) => (u[n] = gl.getUniformLocation(pr, n)));
    return { pr, u };
  }

  function initGL() {
    prog = programme(VS, FS, ["uT", "uTour", "uB", "uV0", "uSkew", "uBiais", "uOmbre", "uCam", "uR", "uVe", "uPapier"]);
    progPlat = programme(VP, FP, ["uRect", "uCam", "uCol", "uBoite", "uFlou", "uTexe", "uR"]);
    const NX = 56, NY = 14, v = [], ix = [];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) v.push(i / NX, j / NY);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const q = j * (NX + 1) + i;
      ix.push(q, q + 1, q + NX + 1, q + 1, q + NX + 2, q + NX + 1);
    }
    nbIndices = ix.length;
    maille = gl.createVertexArray();
    gl.bindVertexArray(maille);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    texRuban = null;
    textures.clear();
  }

  /* ---------- Pages dessinées puis envoyées à la carte graphique ---------- */
  const textures = new Map();                   // id -> {hi, lo}
  const infos = new Map();                      // page -> {liens, texte}

  const recto = (k) => (k === 0 ? "couv" : 2 * k - 1);
  const verso = (k) => (k === 0 ? 0 : 2 * k <= P.TOTAL ? 2 * k : "vide");
  const finesse = () => Math.min(2.2, Math.max(1, S * dpr));

  function dessiner(id, ech, c, brute) {
    const couv = id === "couv" || id === 0, l = couv ? L + 10 : L, h = couv ? H + 22 : H;
    c = c || document.createElement("canvas");
    c.width = Math.round(l * ech); c.height = Math.round(h * ech);
    const x = c.getContext("2d");
    x.setTransform(c.width / l, 0, 0, c.height / h, 0, 0);
    if (id === "couv") { P.couverture(x, l, h); return c; }
    if (id === 0) {                             // contreplat : cuir rabattu tout autour du papier
      x.fillStyle = "#2c2017"; x.fillRect(0, 0, l, h);
      x.translate(10, 11);
      x.beginPath(); x.rect(0, 0, L, H); x.clip();
    }
    const n = id === "vide" ? 18 : id;
    parchemin(x, n + 3, n % 2 === 0);
    if (id !== "vide") {
      const g = new Plume(x, n, n === P.VIVANTE ? budgetVivant : undefined);
      P.PAGES[n](g);
      if (n > 0) { const b = g.budget; g.budget = Infinity; g.folio(); g.budget = b; }
      infos.set(n, { liens: g.liens, texte: g.texte, total: g.depense, bas: g.y });
      if (n === P.VIVANTE && !brute) window.CrayonLecteur.poser(x);
    }
    return c;
  }

  function texture(c, tex) {
    const neuve = !tex;
    tex = tex || gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (neuve || tex.l !== c.width || tex.h !== c.height) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      tex.l = c.width; tex.h = c.height;
    } else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return tex;
  }

  function fabriquer(id, niveau) {
    const t = textures.get(id) || {};
    if (t[niveau]) return t[niveau];
    t[niveau] = texture(dessiner(id, niveau === "hi" ? finesse() : 0.62));
    textures.set(id, t);
    return t[niveau];
  }
  function donner(id) {
    const t = textures.get(id);
    return (t && (t.hi || t.lo)) || fabriquer(id, "lo");
  }

  /* Une page préparée par image, seulement quand rien ne bouge */
  function suivantAPreparer() {
    const voulus = [];
    for (const d of [0, -1, 1, -2]) {           // les feuilles voisines, nettes
      const k = p + d;
      if (k < 0 || k > N) continue;
      voulus.push(recto(k), verso(k));
    }
    for (const id of voulus) if (!(textures.get(id) || {}).hi) return [id, "hi"];
    for (let k = 0; k <= N; k++) for (const id of [recto(k), verso(k)]) if (!(textures.get(id) || {}).lo) return [id, "lo"];
    for (const [id, t] of textures) if (t.hi && !voulus.includes(id) && id !== "couv") { gl.deleteTexture(t.hi); delete t.hi; }
    return null;
  }

  /* ---------- Rendu ---------- */
  function cam(u) { gl.uniform4f(u, camera.x, (2 * S) / VL, (2 * S) / VH, DISTANCE); }

  function plat(x0, y0, x1, y1, col, flou) {
    const u = progPlat.u, f = flou || 0;
    gl.uniform4f(u.uRect, x0 - f, y0 - f, x1 + f, y1 + f);
    gl.uniform4f(u.uBoite, x0, y0, x1, y1);
    gl.uniform4f(u.uCol, col[0], col[1], col[2], col[3]);
    gl.uniform1f(u.uFlou, f);
    gl.uniform1f(u.uTexe, 0);
    gl.drawElements(gl.TRIANGLES, nbIndices, gl.UNSIGNED_SHORT, 0);
  }

  function feuille(f, ombre) {
    const u = prog.u, t = f.t;
    gl.uniform2f(u.uT, f.l, f.h);
    gl.uniform1f(u.uTour, t);
    gl.uniform1f(u.uB, courbure(f, t));
    gl.uniform1f(u.uV0, f.v0);
    gl.uniform1f(u.uSkew, f.k === 0 ? 0 : 0.075 * (1 - 0.35 * f.m));
    gl.uniform1f(u.uBiais, 2e-5 * ((1 - t) * (N - f.k) + t * f.k));
    gl.uniform1f(u.uOmbre, ombre ? 1 : 0);
    gl.uniform1f(u.uPapier, f.k ? 1 : 0);
    if (!ombre) {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, donner(recto(f.k)));
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, donner(verso(f.k)));
      gl.activeTexture(gl.TEXTURE0);
    }
    gl.drawElements(gl.TRIANGLES, nbIndices, gl.UNSIGNED_SHORT, 0);
  }

  function ruban() {
    if (texRuban) return texRuban;
    const c = document.createElement("canvas");
    c.width = 60; c.height = 240;
    const x = c.getContext("2d"), d = x.createLinearGradient(0, 0, 60, 0);
    d.addColorStop(0, "#8f1636"); d.addColorStop(0.45, "#d5315f"); d.addColorStop(1, "#98193b");
    x.beginPath(); x.moveTo(3, 0); x.lineTo(57, 0); x.lineTo(57, 238); x.lineTo(30, 204); x.lineTo(3, 238); x.closePath();
    x.fillStyle = d; x.fill();
    const o = x.createLinearGradient(0, 0, 0, 80);
    o.addColorStop(0, "rgba(30,0,10,.65)"); o.addColorStop(1, "rgba(30,0,10,0)");
    x.fillStyle = o; x.fill();
    return (texRuban = texture(c));
  }
  const xRuban = () => { const t = feuilles[(P.RUBAN + 1) / 2].t; return 27 * (1 - 2 * t) - (t > 0.5 ? 6 : 0); };
  const Y_RUBAN = H / 2 + 8;

  function dessinerScene() {
    gl.viewport(0, 0, toile.width, toile.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindVertexArray(maille);
    gl.disable(gl.DEPTH_TEST);

    const tc = feuilles[0].t;
    const tournees = feuilles.slice(1).reduce((s, f) => s + f.t, 0);
    const restantes = N - tournees;
    const haut = H / 2, G = (H + 22) / 2, CW = L + 10;

    gl.useProgram(progPlat.pr);
    cam(progPlat.u.uCam);
    gl.uniform1i(progPlat.u.uR, 0);
    const ouvert = tc > 0.5 ? (tc - 0.5) * 2 : 0;
    plat(-CW * ouvert + 18, -G + 34, CW + 26, G + 44, [0.01, 0.005, 0, 0.7], 46);
    plat(-CW * ouvert + 4, -G + 10, CW + 8, G + 14, [0.01, 0.005, 0, 0.75], 14);

    /* ruban : il dépasse sous le livre */
    gl.bindTexture(gl.TEXTURE_2D, ruban());
    const rx = xRuban();
    gl.uniform4f(progPlat.u.uRect, rx - 11, Y_RUBAN - 10, rx + 11, Y_RUBAN + 64);
    gl.uniform4f(progPlat.u.uCol, 1, 1, 1, 1);
    gl.uniform1f(progPlat.u.uTexe, 1);
    gl.drawElements(gl.TRIANGLES, nbIndices, gl.UNSIGNED_SHORT, 0);

    /* plats de la couverture, dos, tranches */
    plat(-7, -G, CW, G, [0.135, 0.095, 0.065, 1]);
    plat(-7, -G, 7, G, [0.085, 0.058, 0.04, 1]);
    const tranche = (sens, n) => {
      const nb = Math.round(Math.max(0, n) * 0.9);
      for (let i = nb; i >= 1; i--) {
        const v = i % 2 ? 0.74 : 0.86, d = i * 0.95;
        if (sens > 0) plat(0, -haut + d * 0.2, L + d, haut + d * 0.55, [v, v * 0.89, v * 0.69, 1]);
        else plat(-L - d, -haut + d * 0.2, 0, haut + d * 0.55, [v, v * 0.89, v * 0.69, 1]);
      }
    };
    tranche(1, restantes - 1);

    /* feuilles posées : seules les deux du dessus se voient */
    gl.useProgram(prog.pr);
    cam(prog.u.uCam);
    gl.uniform1i(prog.u.uR, 0);
    gl.uniform1i(prog.u.uVe, 1);
    const mobiles = feuilles.filter((f) => f.t > 0.0005 && f.t < 0.9995);
    const poseeG = feuilles.filter((f) => f.t >= 0.9995).pop();
    const poseeD = feuilles.find((f) => f.t <= 0.0005);
    if (tc >= 0.9995) {
      feuille(feuilles[0]);
      gl.useProgram(progPlat.pr);
      tranche(-1, feuilles.slice(1).filter((f) => f.t >= 0.9995).length);   // seulement les feuilles posées : une feuille en vol ne masque pas la page de gauche
      gl.useProgram(prog.pr);
    }
    if (poseeD) feuille(poseeD);
    if (poseeG && poseeG.k > 0) feuille(poseeG);

    for (const f of mobiles) feuille(f, true);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    for (const f of mobiles) feuille(f);
    gl.disable(gl.DEPTH_TEST);
  }

  /* ---------- Mouvement ---------- */
  function lancer(f, cible, duree, retard) {
    if (Math.abs(f.t - cible) < 1e-5 && !f.anim) { f.t = cible; return; }
    if (sobre) { f.t = cible; f.anim = null; return; }
    f.anim = { t0: f.t, v0: f.v, t1: cible, debut: performance.now() + (retard || 0), duree: Math.max(240, duree * Math.sqrt(Math.abs(f.t - cible))) };
    reveiller();
  }
  function avancer(a, t) {
    const r = Math.min(1, Math.max(0, (t - a.debut) / a.duree));
    if (t < a.debut) return { val: a.t0, v: 0, fini: false };
    const r2 = r * r, r3 = r2 * r, d = a.v0 * a.duree;
    const val = (2 * r3 - 3 * r2 + 1) * a.t0 + (r3 - 2 * r2 + r) * d + (-2 * r3 + 3 * r2) * a.t1;
    const v = ((6 * r2 - 6 * r) * a.t0 + (3 * r2 - 4 * r + 1) * d + (-6 * r2 + 6 * r) * a.t1) / a.duree;
    return { val, v, fini: r >= 1 };
  }

  function cibleCamera() { return simple ? (cote * L) / 2 : p === 0 ? L / 2 : 0; }
  function bougerCamera(duree) {
    const c = cibleCamera();
    if (sobre) { camera.x = c; camera.anim = null; reveiller(); return; }
    camera.anim = { t0: camera.x, v0: 0, t1: c, debut: performance.now(), duree };
    reveiller();
  }

  /* p = nombre de feuilles tournées ; les feuilles en trop partent l'une derrière l'autre */
  function tournerVers(np, ncote, duree) {
    np = Math.max(0, Math.min(PMAX, np));
    insistance = 0;
    rangerCrayon();
    const pas = Math.abs(np - p), avance = np > p;
    const D = duree || (pas > 1 ? 900 : 980), ecart = pas > 5 ? 85 : 105;
    const elan = pas > 2 ? 70 : 0;              // les pages d'arrivée sont envoyées à la carte avant le départ
    if (pas > 2) for (const id of [verso(np - 1), recto(np)]) if (id !== undefined && np >= 1) fabriquer(id, "hi");
    const liste = [];
    if (avance) for (let k = p; k < np; k++) liste.push(k);
    else for (let k = p - 1; k >= np; k--) liste.push(k);
    liste.forEach((k, i) => {
      const f = feuilles[k];
      if (!f.anim && (f.t === 0 || f.t === 1)) { f.m = 0; f.v0 = 0.75; }
      f.mCible = 0;
      lancer(f, avance ? 1 : 0, k === 0 ? 1050 : D, elan + i * ecart);
    });
    p = np;
    cote = ncote === undefined ? cote : ncote;
    if (pas || simple) bougerCamera(pas ? Math.max(D * 0.95, D * 0.7 + (pas - 1) * ecart) : 520);
    survol = null;
    signaler();
  }

  function allerPage(n, instant) {
    n = Math.max(0, Math.min(P.TOTAL, n));
    const np = n % 2 ? (n + 1) / 2 : n / 2 + 1, c = n % 2 ? 1 : -1;
    if (!instant) return tournerVers(np, c);
    insistance = 0;
    rangerCrayon();
    feuilles.forEach((f) => { f.anim = null; f.v = 0; f.t = f.k < np ? 1 : 0; });
    p = np; cote = c;
    camera.anim = null; camera.x = cibleCamera();
    signaler(); reveiller();
  }
  function suivante() {
    if (simple) {
      if (cote < 0) return tournerVers(p, 1);
      if (p < PMAX) return tournerVers(p + 1, -1);
    } else if (p < PMAX) return tournerVers(p + 1);
    insister();
  }
  function precedente() {
    if (simple) {
      if (p === 0) return;
      if (cote > 0) return tournerVers(p, -1);
      return tournerVers(p - 1, 1);
    }
    if (p > 0) tournerVers(p - 1);
  }
  /* ---------- Au bout du cahier : insister trois fois, et une main vient ---------- */
  const imgMain = document.querySelector("#main");
  const main = { active: false, x: 0, y: 0, vx: 0, vy: 0, a: 0, trait: null, repos: 0, boucle: 0, sale: false };
  let insistance = 0, base17 = null, comp17 = null;

  function insister() {
    if (main.active) return;
    insistance++;
    if (insistance >= 3) { insistance = 0; return prendreCrayon(); }
    fremir(feuilles[PMAX], 0.035 + 0.03 * insistance);
  }
  function versEcran(x, y) { return [(x - camera.x) * S + VL / 2, (y - H / 2) * S + VH / 2]; }

  function prendreCrayon() {
    if (!ecrit) { ecrit = true; budgetVivant = Infinity; toileVivante = null; }
    const t = textures.get(P.VIVANTE);
    if (t) for (const n of ["hi", "lo"]) if (t[n]) { gl.deleteTexture(t[n]); delete t[n]; }
    fabriquer(P.VIVANTE, "hi");
    base17 = dessiner(P.VIVANTE, finesse(), null, true);
    comp17 = document.createElement("canvas");
    comp17.width = base17.width; comp17.height = base17.height;
    main.l = Math.max(250, Math.min(460, 430 * S));
    main.h = main.l * 10 / 9;
    imgMain.style.width = main.l + "px";
    if (!main.active) { main.x = L + 260; main.y = H + 320; main.a = 0.5; main.vx = L * 0.56; main.vy = H * 0.72; }
    main.active = true;
    main.repos = performance.now();
    reveiller();
    if (!main.boucle) main.boucle = requestAnimationFrame(bougerMain);
  }
  function rangerCrayon() {
    if (!main.active) return;
    main.active = false;
    main.trait = null;
    main.vx = L + 420; main.vy = H + 420;
  }
  function bougerMain() {
    main.boucle = 0;
    const k = main.trait ? 0.72 : main.active ? 0.2 : 0.1;
    main.x += (main.vx - main.x) * k;
    main.y += (main.vy - main.y) * k;
    main.a += ((main.trait ? 0.03 * Math.sin(main.x * 0.05) : 0) - main.a) * 0.14;
    const [ex, ey] = versEcran(main.x, main.y), leve = main.trait ? 0 : 5;
    imgMain.style.transform = `translate(${ex - main.l * 0.1111 + leve}px, ${ey - main.h * 0.62 - leve}px) rotate(${main.a}rad)`;
    if (main.sale) composer17();
    /* au téléphone, la main s'en va si l'on n'écrit plus : le doigt redevient libre de tourner les pages */
    if (main.active && simple && !main.trait && performance.now() - main.repos > 9000) rangerCrayon();
    const vue = main.active || main.y < H + 300;
    imgMain.style.opacity = vue ? 1 : 0;
    if (vue) main.boucle = requestAnimationFrame(bougerMain);
  }
  function composer17() {
    main.sale = false;
    const x = comp17.getContext("2d");
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.drawImage(base17, 0, 0);
    x.setTransform(comp17.width / L, 0, 0, comp17.height / H, 0, 0);
    window.CrayonLecteur.poser(x);
    const t = textures.get(P.VIVANTE) || {};
    t.hi = texture(comp17, t.hi);
    textures.set(P.VIVANTE, t);
    if (t.lo) { gl.deleteTexture(t.lo); delete t.lo; }
    reveiller();
  }
  const surPage17 = (q) => main.active && q.x > 0 && q.x < L && Math.abs(q.y) < H / 2;
  function ecrireLa(ev, q) {
    const x = q.x, y = q.y + H / 2, d = main.trait, pr = ev.pointerType === "pen" ? ev.pressure : 0.6;
    if (!d) window.CrayonLecteur.tracer(x, y, x + 0.4, y + 0.4, pr);
    else if (Math.hypot(x - d[0], y - d[1]) < 2.2) { main.vx = x; main.vy = y; return; }   // pas d'amas de points serrés
    else window.CrayonLecteur.tracer(d[0], d[1], x, y, pr);
    main.trait = [x, y];
    main.vx = x; main.vy = y;
    main.repos = performance.now();
    main.sale = true;
  }

  /* Le coin se soulève un instant : seule invitation à tourner */
  function fremir(f, hauteur) {
    if (sobre || !f || f.anim || f.t !== 0) return;
    f.m = f.mCible = 1; f.v0 = 0.9;
    lancer(f, hauteur || 0.05, 1400);
    setTimeout(() => { if (f.t < 0.12 && p <= f.k && !prise) lancer(f, 0, 1600); }, hauteur ? 420 : 620);
  }

  let boucle = 0, dernier = 0;
  function reveiller() { if (!boucle && pret) { dernier = performance.now(); boucle = requestAnimationFrame(image); } }

  function image(t) {
    boucle = 0;
    t = performance.now();
    const dt = Math.min(64, t - dernier);
    dernier = t;
    let actif = false;
    if (main.active && (p !== PMAX || (simple && cote !== 1))) rangerCrayon();   // on quitte la dernière page : la main s'en va
    for (const f of feuilles) {
      if (f.anim) {
        const r = avancer(f.anim, t);
        f.t = Math.max(0, Math.min(1, r.val));
        f.v = r.v;
        if (r.fini) { f.t = f.anim.t1; f.v = 0; f.anim = null; }
        actif = true;
      }
      if (Math.abs(f.m - f.mCible) > 0.002) { f.m += (f.mCible - f.m) * (1 - Math.exp(-dt / 110)); actif = true; } else f.m = f.mCible;
    }
    /* jamais une feuille ne traverse sa voisine */
    for (let k = 1; k <= N; k++) if (feuilles[k].t > feuilles[k - 1].t) feuilles[k].t = feuilles[k - 1].t;
    if (camera.anim) {
      const r = avancer(camera.anim, t);
      camera.x = r.val;
      if (r.fini) { camera.x = camera.anim.t1; camera.anim = null; }
      actif = true;
    }
    if (ecrireVivante(t, actif)) actif = true;
    else if (!actif && !prise) {
      const s = suivantAPreparer();
      if (s) { fabriquer(s[0], s[1]); actif = true; }
    }
    dessinerScene();
    if (actif || prise) boucle = requestAnimationFrame(image);
  }

  /* La dernière note s'écrit sous les yeux de l'indiscret, une seule fois */
  let toileVivante = null;
  function ecrireVivante(t, bouge) {
    if (ecrit || prise) return false;
    const visible = p === (P.VIVANTE + 1) / 2 && (!simple || cote === 1);
    if (!visible || bouge) return false;
    const tx = textures.get(P.VIVANTE);
    if (!tx || !tx.hi) fabriquer(P.VIVANTE, "hi");
    if (!tEcrit) tEcrit = t + 500;
    if (t - tEcrit < 45) return true;
    const pas = Math.min(120, t - tEcrit);
    tEcrit = t;
    budgetVivant += pas * 0.03;
    toileVivante = dessiner(P.VIVANTE, finesse(), toileVivante);
    const e = textures.get(P.VIVANTE);
    e.hi = texture(toileVivante, e.hi);
    if (e.lo) { gl.deleteTexture(e.lo); delete e.lo; }
    if (budgetVivant > infos.get(P.VIVANTE).total + 4) { ecrit = true; budgetVivant = Infinity; toileVivante = null; }
    return !ecrit;
  }

  /* ---------- Doigt et souris ---------- */
  let prise = null, survol = null;
  function lieu(ev) {
    const r = toile.getBoundingClientRect();
    const ex = (ev.clientX - r.left - VL / 2) / S, y = (ev.clientY - r.top - VH / 2) / S;
    return { ex, x: ex + camera.x, y };
  }
  const dansLivre = (q) => Math.abs(q.y) < H / 2 + 12 && q.x < L + 14 && q.x > (p === 0 ? -10 : -L - 14);
  const surRuban = (q) => Math.abs(q.x - xRuban()) < 26 && q.y > H / 2 + 2 && q.y < Y_RUBAN + 76;
  function lienSous(q) {
    if (feuilles.some((f) => f.t > 0.06 && f.t < 0.94)) return null;
    const n = q.x >= 0 ? (p === 0 ? null : 2 * p - 1) : p > 0 ? 2 * (p - 1) : null;
    if (n === null || !infos.has(n)) return null;
    const x = q.x >= 0 ? q.x : q.x + L, y = q.y + H / 2;
    return infos.get(n).liens.find((l) => x > l.x && x < l.x + l.l && y > l.y && y < l.y + l.h) || null;
  }

  toile.addEventListener("pointerdown", (ev) => {
    if (!pret || (ev.pointerType === "mouse" && ev.button !== 0)) return;
    const q = lieu(ev);
    if (surPage17(q) && !surRuban(q)) {         // le crayon touche le papier
      main.doigt = ev.pointerId;
      main.trait = null;
      ecrireLa(ev, q);
      try { toile.setPointerCapture(ev.pointerId); } catch (e) { /* pointeur simulé */ }
      return;
    }
    prise = { id: ev.pointerId, q0: q, x0: ev.clientX, y0: ev.clientY, f: null, pan: false, trace: [[ev.clientX, performance.now()]], bouge: false };
    try { toile.setPointerCapture(ev.pointerId); } catch (e) { /* pointeur simulé */ }
    reveiller();
  });

  toile.addEventListener("pointermove", (ev) => {
    const q = lieu(ev);
    if (main.trait && ev.pointerId === main.doigt) {
      const evs = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [];
      for (const e of evs.length ? evs : [ev]) ecrireLa(e, lieu(e));
      return;
    }
    if (!prise) return surSouris(ev, q);
    if (ev.pointerId !== prise.id) return;
    const dx = ev.clientX - prise.x0;
    prise.trace.push([ev.clientX, performance.now()]);
    if (prise.trace.length > 6) prise.trace.shift();
    if (!prise.bouge) {
      if (Math.abs(dx) < 7) return;
      prise.bouge = true;
      const avant = dx < 0;
      if (simple && ((avant && cote < 0) || (!avant && cote > 0 && p > 0))) { prise.pan = true; prise.cam0 = camera.x; camera.anim = null; return; }
      const k = avant ? p : p - 1;
      if (avant && k === PMAX && (simple || dansLivre(prise.q0))) { prise.bout = feuilles[PMAX]; prise.bout.anim = null; prise.bout.mCible = 1; prise.bout.v0 = 0.85; return; }
      if ((!simple && !dansLivre(prise.q0)) || k < 0 || k >= PMAX) { prise.vide = true; return; }
      const f = feuilles[k];
      prise.f = f;
      rangerCrayon();
      prise.avant = avant;
      if (f.anim) { f.anim = null; f.v = 0; }
      f.mCible = 1;
      f.v0 = Math.max(0, Math.min(1, (prise.q0.y + H / 2) / H)) > 0.5 ? 0.85 : 0.5;
      /* point de papier pris entre les doigts */
      const bord = Math.abs(prise.q0.x) / f.l;
      prise.u = Math.max(0.55, Math.min(1, bord));
      prise.decal = xEcran(f, prise.u, f.t).x - (avant ? 1 : -1) * bord * f.l;
      if (simple) prise.decal = 0;
    }
    if (prise.pan) {
      camera.x = Math.max(-L / 2, Math.min(L / 2, prise.cam0 - dx / S));
      return reveiller();
    }
    if (prise.bout) { prise.bout.t = 0.11 * (1 - Math.exp(Math.min(0, dx) / 260)); return reveiller(); }   // la dernière feuille résiste
    if (!prise.f) return;
    const f = prise.f, veux = lieu(ev).ex;
    /* on cherche l'angle qui place ce point de la feuille exactement sous le doigt */
    let a = 0, b = 1;
    for (let i = 0; i < 22; i++) {
      const t = (a + b) / 2;
      const cx = simple ? (L / 2) * (1 - 2 * t) : f.k === 0 ? (L / 2) * (1 - t) : camera.x;
      const e = xEcran(f, prise.u, t);
      if ((e.x - cx) * e.k > veux + (simple ? 0 : prise.decal)) a = t; else b = t;
    }
    const voulu = simple ? Math.max(0, Math.min(1, (prise.avant ? -dx : VL * 0.8 + -dx) / (VL * 0.8))) : (a + b) / 2;
    prise.but = voulu;
    if (!prise.suivi) { prise.suivi = true; suivreDoigt(); }
  });

  /* La feuille rattrape le doigt avec un peu de souplesse au lieu de sauter */
  function suivreDoigt() {
    if (!prise || !prise.f) return;
    const f = prise.f, t = performance.now(), dt = Math.min(50, t - (prise.ts || t - 16));
    prise.ts = t;
    f.t += (prise.but - f.t) * (1 - Math.exp(-dt / 38));
    if (simple) camera.x = (L / 2) * (1 - 2 * f.t);
    else if (f.k === 0) camera.x = (L / 2) * (1 - f.t);
    camera.anim = null;
    reveiller();
    requestAnimationFrame(suivreDoigt);
  }

  function lacher(ev) {
    if (main.trait && ev.pointerId === main.doigt) { main.trait = null; main.repos = performance.now(); return; }
    if (!prise || ev.pointerId !== prise.id) return;
    const pr = prise;
    prise = null;
    const a = pr.trace[0], b = pr.trace[pr.trace.length - 1];
    const vit = b[1] > a[1] && performance.now() - b[1] < 90 ? (b[0] - a[0]) / (b[1] - a[1]) : 0;   // px/ms
    if (!pr.bouge) return cliquer(pr.q0, ev);
    if (pr.pan) {
      const d = camera.x - pr.cam0;
      if (Math.abs(d) > L * 0.22 || Math.abs(vit) > 0.35) cote = d > 0 ? 1 : -1;
      bougerCamera(380);
      return signaler();
    }
    if (pr.bout) { pr.bout.mCible = 0; insister(); pr.bout.anim = null; return lancer(pr.bout, 0, 1500); }
    if (!pr.f) return;
    const f = pr.f;
    f.v = Math.max(-0.004, Math.min(0.004, (-vit / (S * L)) * 0.45));
    const fin = Math.abs(vit) > 0.3 ? (vit < 0 ? 1 : 0) : f.t > 0.5 ? 1 : 0;
    f.mCible = 0;
    const np = fin ? f.k + 1 : f.k;
    p = np;
    if (simple) cote = fin ? -1 : 1;
    lancer(f, fin, 820);
    bougerCamera(620);
    signaler();
  }
  toile.addEventListener("pointerup", lacher);
  toile.addEventListener("pointercancel", lacher);

  function cliquer(q) {
    if (main.active && simple && Math.abs(q.y) > H / 2 && !surRuban(q)) return rangerCrayon();
    if (surRuban(q)) return allerPage(P.RUBAN);
    if (p > 0) { const l = lienSous(q); if (l) return allerPage(l.page); }
    if (simple) return q.ex > 0 || p === 0 ? suivante() : precedente();
    if (!dansLivre(q)) return;
    if (q.x >= 0) suivante(); else precedente();
  }

  function surSouris(ev, q) {
    if (ev.pointerType === "touch" || simple) return;
    const l = p > 0 ? lienSous(q) : null;
    if (surPage17(q)) { toile.style.cursor = "none"; main.vx = q.x; main.vy = q.y + H / 2; return; }
    toile.style.cursor = l || surRuban(q) ? "pointer" : dansLivre(q) ? "grab" : "default";
    /* le bord de la page se soulève sous la souris */
    let f = null, vers = 0;
    if (!l && p > 0 && Math.abs(q.y) < H / 2) {
      if (q.x > L * 0.8 && q.x < L + 12 && p < PMAX) { f = feuilles[p]; vers = 0.042; }
      else if (q.x < -L * 0.8 && q.x > -L - 12 && p > 1) { f = feuilles[p - 1]; vers = 0.958; }
    }
    if (survol && survol !== f) { if (!survol.anim || Math.abs(survol.anim.t1 - Math.round(survol.t)) < 0.1) lancer(survol, survol.t < 0.5 ? 0 : 1, 1500); survol = null; }
    if (f && f !== survol && !f.anim && (f.t === 0 || f.t === 1)) { survol = f; f.m = f.mCible = 1; f.v0 = q.y > 0 ? 0.9 : 0.4; lancer(f, vers, 1700); }
  }
  toile.addEventListener("pointerleave", () => { if (survol && !prise) { lancer(survol, survol.t < 0.5 ? 0 : 1, 1500); survol = null; } });

  addEventListener("keydown", (ev) => {
    if (["ArrowRight", "PageDown", " "].includes(ev.key)) { ev.preventDefault(); suivante(); }
    else if (["ArrowLeft", "PageUp"].includes(ev.key)) { ev.preventDefault(); precedente(); }
    else if (ev.key === "Escape") rangerCrayon();
    else if (ev.key === "Home") tournerVers(0, 1);
  });

  /* ---------- Texte pour lecteurs d'écran ---------- */
  function signaler() {
    const pages = p === 0 ? [] : [2 * (p - 1), 2 * p - 1].filter((n) => n >= 0 && n <= P.TOTAL);
    lecture.textContent = "";
    if (p === 0) lecture.append(Object.assign(document.createElement("p"), { textContent: "Couverture : Terriens, cahier I, Sora. Privé." }));
    for (const n of pages) {
      if (!infos.has(n)) fabriquer(n, "lo");
      const art = document.createElement("article");
      art.dataset.page = n;
      const i = infos.get(n);
      i.texte.forEach((t) => {
        const e = document.createElement("p");
        t.split(/(\[[^\]]+>\d+\])/).forEach((m) => {
          const l = m.match(/^\[(.+)>(\d+)\]$/);
          if (l) {
            const a = Object.assign(document.createElement("a"), { href: "#p" + l[2], textContent: l[1] });
            a.addEventListener("click", (ev) => { ev.preventDefault(); allerPage(+l[2]); });
            e.append(a);
          } else e.append(m.replace(/~[^~]+~\s?/g, "").replace(/[_*]/g, ""));
        });
        art.append(e);
      });
      lecture.append(art);
    }
  }

  /* ---------- Mise en place ---------- */
  function mesurer() {
    VL = innerWidth; VH = innerHeight;
    dpr = Math.min(3, devicePixelRatio || 1);
    simple = VL / VH < 1.05;
    const avant = S;
    S = simple ? Math.min((VL * 0.965) / (L + 12), (VH * 0.9) / (H + 40)) : Math.min((VL * 0.95) / (2 * L + 40), (VH * 0.885) / (H + 40));
    toile.width = Math.round(VL * dpr);
    toile.height = Math.round(VH * dpr);
    if (pret && Math.abs(avant - S) > 0.02) for (const t of textures.values()) if (t.hi) { gl.deleteTexture(t.hi); delete t.hi; }
    camera.anim = null;
    camera.x = cibleCamera();
    if (main.active) prendreCrayon();
    reveiller();
  }

  async function demarrer() {
    if (!gl) { document.body.classList.add("sans-webgl"); for (const n of Object.keys(P.PAGES)) { dessiner(+n, 0.5); } p = 1; signaler(); return; }
    const police = new FontFace("Caveat", `url(${window.RESSOURCES.police})`, { weight: "400 700" });
    document.fonts.add(await police.load());
    await Promise.all(Object.entries(window.RESSOURCES.images).map(async ([nom, src]) => {
      const im = new Image();
      im.src = src;
      await im.decode();
      window.Ecriture.images[nom] = im;
    }));
    initGL();
    imgMain.src = window.RESSOURCES.images.main;
    mesurer();
    pret = true;
    fabriquer("couv", "hi");
    signaler();
    reveiller();
    toile.classList.add("pret");
    setTimeout(() => { if (p === 0) fremirCouverture(); }, 1600);
  }
  function fremirCouverture() {
    const f = feuilles[0];
    if (sobre || f.anim || f.t !== 0 || prise) return;
    lancer(f, 0.06, 2600);
    setTimeout(() => { if (p === 0 && !prise && f.t <= 0.07) lancer(f, 0, 2600); }, 900);
  }

  addEventListener("resize", mesurer);
  toile.addEventListener("webglcontextlost", (ev) => { ev.preventDefault(); pret = false; });
  toile.addEventListener("webglcontextrestored", () => { initGL(); pret = true; reveiller(); });

  window.CarnetSora = {
    allerPage, suivante, precedente,
    fermer: () => tournerVers(0, 1),
    etat: () => ({ p, cote, simple, page: p === 0 ? -1 : simple ? (cote > 0 ? 2 * p - 1 : 2 * p - 2) : 2 * p - 1, ecrit, crayon: main.active, insistance, enMouvement: feuilles.some((f) => f.anim) || !!camera.anim, t: feuilles.map((f) => +f.t.toFixed(3)), pret }),
    infos: (n) => { if (!infos.has(n)) dessiner(n, 0.5); return infos.get(n); },
    poser: (k, t, tenue) => { const f = feuilles[k]; f.anim = null; f.t = t; f.m = f.mCible = tenue ? 1 : 0; reveiller(); },
    ecran: (n, x, y) => ({ x: ((n % 2 ? x : x - L) - camera.x) * S + VL / 2, y: (y - H / 2) * S + VH / 2 }),
  };

  demarrer();
})();
