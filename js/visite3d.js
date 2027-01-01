(() => {
  "use strict";
  const EYE_H = 1.68;
  const TOUCHES_MARCHE = ["KeyW", "KeyZ", "KeyA", "KeyQ", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
  const PLAYER_R = 0.42;
  const PITCH_MAX = 1.15;
  const FOV_BASE = 62 * Math.PI / 180;
  const FOV_MIN = 20 * Math.PI / 180;
  const FOV_MAX = 68 * Math.PI / 180;
  const PQ = {
    K: 500 / EYE_H,
    OX: 29.6375,
    OZ: 7.308,
    x0: 26.95,
    x1: 32.32,
    z0: 4.62,
    z1: 9.99,
    H: 1e3 / (500 / EYE_H),
    px0: 27.46,
    px1: 28.66,
    ph: 2.3,
    // l'ouverture (1,20 m × 2,30 m), derrière l'étagère
    glisse: 1.25,
    // la cloison et l'étagère coulissent de 1,25 m vers la droite (vu du salon)
    CLE: "planque-sora"
  };
  const PQ_NEUVE = (() => {
    try {
      return localStorage.getItem("planque-version") !== "ancienne";
    } catch (e) {
      return true;
    }
  })();
  const PQ3D_V = 6;
  const ROOMS = {
    "CA-1": { code: "CA-1", nom: "Baie de réveil", spawn: [-4.4, 0.3, Math.PI / 2, 0.03] },
    "CA-2": { code: "CA-2", nom: "Couloir panoramique", spawn: [11.2, 0.2, 0.95, 0.02] },
    "CA-4": { code: "CA-4", nom: "Salle commune", spawn: [26.8, 0.65, 0.35, -0.02] },
    PLANQUE: { code: "CA-4", nom: "La planque de Sora", spawn: [29, 6.9, Math.PI, 0.02] },
    "CA-3": { code: "CA-3", nom: "Poste terminal", spawn: [39.7, 0.9, 0.55, 0.04] },
    "CA-6": { code: "CA-6", nom: "Atelier de codage", spawn: [49.4, 1.2, 0.45, 0.06] }
  };
  const T6 = { x0: 47.9, x1: 58.9, z0: -4, z1: 4, H: 3.8, porte: 47.1 };
  const BAIE_ORDRE = [3, 14, 7, 19, 0, 11, 16, 5, 21, 9, 2, 13, 18, 6, 10, 20, 1, 15, 8, 12, 4, 17];
  const ETAGERE = { x0: 55.95, x1: 58.25, y0: 1, y1: 2.7, z: -3.5, W: 512, H: 380, cases: [[46, 76], [276, 76], [46, 176], [276, 176], [46, 276], [276, 276]], cw: 190, ch: 88 };
  function etatAtelier() {
    return window.VaisseauApp && window.VaisseauApp.etatAtelier ? window.VaisseauApp.etatAtelier() : "eclaire";
  }
  const T3 = { x0: 38.3, x1: 46.3, z0: -3.4, z1: 3.4, H: 3.6, porte: 37.5, poste: { x: 42.3, z: -0.42, eyeY: 1.3, yaw: 0, pitch: 0.12 } };
  const SOCLE = { x: -4.4, z: 0.3, r: 0.62, h: 0.12, duree: 2.6 };
  const CARTE = window.CarteVaisseau;
  const WALK_BOXES = [
    { x0: -6.5, x1: 6.5, z0: -3.55, z1: 3.5, room: "CA-1" },
    { x0: 6.45, x1: 8.15, z0: -1.2, z1: 1.2, room: "CA-2", door: 1 },
    { x0: 8.1, x1: 22.1, z0: -2.7, z1: 2.7, room: "CA-2" },
    { x0: 22.05, x1: 23.75, z0: -1.2, z1: 1.2, room: "CA-4", door: 2 },
    { x0: 23.7, x1: 36.7, z0: -4.4, z1: 4.4, room: "CA-4" },
    { x0: 27.46, x1: 28.66, z0: 4.3, z1: 4.75, room: "PLANQUE", door: 3 },
    { x0: 26.95, x1: 32.32, z0: 4.62, z1: 9.99, room: "PLANQUE" },
    { x0: 36.65, x1: 38.35, z0: -1.2, z1: 1.2, room: "CA-3", door: 4 },
    { x0: 38.3, x1: 46.3, z0: -3.4, z1: 3.4, room: "CA-3" },
    { x0: 46.25, x1: 47.95, z0: -1.2, z1: 1.2, room: "CA-6", door: 5 },
    { x0: 47.9, x1: 58.9, z0: -4, z1: 4, room: "CA-6" }
  ];
  const PQ_TABOURET = { x: 30.92, z: 7.55, r: 0.27, assise: 0.87 };
  const PQ_TIROIR_COURSE = 0.48;
  const PQ_TIROIRS = [
    { idx: 0, id: "pq-tiroir-0", nom: "Tiroir du haut", yBot: 0.7879, yTop: 1.0634, z0: 8.1379, z1: 9.1829, contenu: null },
    { idx: 1, id: "pq-tiroir-1", nom: "Tiroir du milieu", yBot: 0.4536, yTop: 0.7291, z0: 8.1379, z1: 9.1829, contenu: null },
    { idx: 2, id: "pq-tiroir-2", nom: "Tiroir du bas", yBot: 0.1193, yTop: 0.3948, z0: 8.1379, z1: 9.1829, contenu: null }
  ];
  const PQ_PAQUETS = [
    { id: "machine-1", nom: "La machine du terrien · planches 1 à 5 · feuilleter", premiere: "planche-01.webp", z0: 8.2, z1: 8.64 },
    { id: "machine-2", nom: "La machine du terrien · planches 6 à 10 · feuilleter", premiere: "planche-06.webp", z0: 8.682, z1: 9.122 }
  ];
  const PQ_PAQUET_X = [31.6, 31.848];
  const OBSTACLES = [
    { x0: 30.64, x1: 31.2, z0: 7.27, z1: 7.83 },
    // Tabouret de Sora (planque)
    { x0: 28.15, x1: 32.25, z0: -1.7, z1: -0.25 },
    // Banquette CA-4
    { x0: 29, x1: 31.4, z0: -3.23, z1: -2.63 },
    // Table basse CA-4 (avancée vers le hublot : on se tient debout entre les deux)
    { x0: 29.1, x1: 31.96, z0: 4.62, z1: 5.43 },
    // Couchette de Sora (planque)
    { x0: 31.28, x1: 32.33, z0: 5.22, z1: 9.4 },
    // Bureau de Sora (planque)
    { x0: 40.25, x1: 44.35, z0: -3.4, z1: -1 },
    // Console et grand écran du terminal (CA-3)
    { x0: 42.05, x1: 42.55, z0: -0.7, z1: -0.15 },
    // Tabouret du poste (CA-3)
    { x0: 44.5, x1: 45.5, z0: 1.4, z1: 2.4 },
    // Dock de veille de Byte (CA-3)
    { x0: 50.55, x1: 56.25, z0: -4, z1: -1.85 },
    // Établi et écrans de l'atelier (CA-6)
    { x0: 55.9, x1: 58.9, z0: -4, z1: -3.45 },
    // Étagère des programmes (CA-6)
    { x0: 47.9, x1: 48.5, z0: -3.8, z1: -1.5 },
    // Baie de machines ouest (CA-6)
    { x0: 58.3, x1: 58.9, z0: -3.8, z1: -1.5 }
    // Baie de machines est (CA-6)
  ];
  function mat4Identity(out) {
    out.fill(0);
    out[0] = out[5] = out[10] = out[15] = 1;
    return out;
  }
  function mat4Perspective(out, fovy, aspect, near, far) {
    const f = 1 / Math.tan(fovy / 2);
    const nf = 1 / (near - far);
    out.fill(0);
    out[0] = f / aspect;
    out[5] = f;
    out[10] = (far + near) * nf;
    out[11] = -1;
    out[14] = 2 * far * near * nf;
    return out;
  }
  function mat4LookAt(out, ex, ey, ez, cx, cy, cz, ux, uy, uz) {
    let zx = ex - cx, zy = ey - cy, zz = ez - cz;
    let len = Math.hypot(zx, zy, zz) || 1;
    zx /= len;
    zy /= len;
    zz /= len;
    let xx = uy * zz - uz * zy;
    let xy = uz * zx - ux * zz;
    let xz = ux * zy - uy * zx;
    len = Math.hypot(xx, xy, xz) || 1;
    xx /= len;
    xy /= len;
    xz /= len;
    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;
    out[0] = xx;
    out[1] = yx;
    out[2] = zx;
    out[3] = 0;
    out[4] = xy;
    out[5] = yy;
    out[6] = zy;
    out[7] = 0;
    out[8] = xz;
    out[9] = yz;
    out[10] = zz;
    out[11] = 0;
    out[12] = -(xx * ex + xy * ey + xz * ez);
    out[13] = -(yx * ex + yy * ey + yz * ez);
    out[14] = -(zx * ex + zy * ey + zz * ez);
    out[15] = 1;
    return out;
  }
  function mat4Translate(out, x, y, z) {
    mat4Identity(out);
    out[12] = x;
    out[13] = y;
    out[14] = z;
    return out;
  }
  function mat4RotateY(out, tx, ty, tz, rad) {
    const c = Math.cos(rad), s = Math.sin(rad);
    out.fill(0);
    out[0] = c;
    out[2] = -s;
    out[5] = 1;
    out[8] = s;
    out[10] = c;
    out[12] = tx;
    out[13] = ty;
    out[14] = tz;
    out[15] = 1;
    return out;
  }
  function mat4Multiply(out, a, b) {
    for (let c = 0; c < 4; c++) {
      const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
      out[c * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
      out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
      out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
      out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
    }
    return out;
  }
  function rgba(hex, a = 1) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255, a];
  }
  function makeBuilder() {
    return { v: [], lines: [] };
  }
  function pushVert(b, p, n, uv, c) {
    b.v.push(p[0], p[1], p[2], n[0], n[1], n[2], uv[0], uv[1], c[0], c[1], c[2], c[3]);
  }
  function pushEdge(b, a, d, c) {
    b.lines.push(a[0], a[1], a[2], c[0], c[1], c[2], c[3], d[0], d[1], d[2], c[0], c[1], c[2], c[3]);
  }
  function addQuad(b, p0, p1, p2, p3, n, col, opts = {}) {
    const uvs = opts.uv || [[0, 0], [1, 0], [1, 1], [0, 1]];
    pushVert(b, p0, n, uvs[0], col);
    pushVert(b, p1, n, uvs[1], col);
    pushVert(b, p2, n, uvs[2], col);
    pushVert(b, p0, n, uvs[0], col);
    pushVert(b, p2, n, uvs[2], col);
    pushVert(b, p3, n, uvs[3], col);
    if (opts.edges) {
      const ec = opts.edgeCol || rgba("#090e17", 0.95);
      const eps = 25e-4;
      const o = (p) => [p[0] + n[0] * eps, p[1] + n[1] * eps, p[2] + n[2] * eps];
      const q0 = o(p0), q1 = o(p1), q2 = o(p2), q3 = o(p3);
      pushEdge(b, q0, q1, ec);
      pushEdge(b, q1, q2, ec);
      pushEdge(b, q2, q3, ec);
      pushEdge(b, q3, q0, ec);
    }
  }
  function addBox(b, x0, x1, y0, y1, z0, z1, col, opts = {}) {
    const ec = opts.edgeCol || rgba("#080d16", 0.95);
    const faces = opts.faces || { nx: 1, px: 1, ny: 1, py: 1, nz: 1, pz: 1 };
    const topCol = opts.topCol || col;
    if (faces.nz) addQuad(b, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], col);
    if (faces.pz) addQuad(b, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], col);
    if (faces.nx) addQuad(b, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], col);
    if (faces.px) addQuad(b, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], col);
    if (faces.py) addQuad(b, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], topCol);
    if (faces.ny) addQuad(b, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], col);
    if (opts.edges !== false) {
      const c000 = [x0, y0, z0], c100 = [x1, y0, z0], c110 = [x1, y1, z0], c010 = [x0, y1, z0];
      const c001 = [x0, y0, z1], c101 = [x1, y0, z1], c111 = [x1, y1, z1], c011 = [x0, y1, z1];
      for (const [p, q] of [
        [c000, c100],
        [c100, c110],
        [c110, c010],
        [c010, c000],
        [c001, c101],
        [c101, c111],
        [c111, c011],
        [c011, c001],
        [c000, c001],
        [c100, c101],
        [c110, c111],
        [c010, c011]
      ]) pushEdge(b, p, q, ec);
    }
  }
  function addCylinder(b, cx, y0, cz, r, h, segs, col, opts = {}) {
    const ec = opts.edgeCol || rgba("#080d16", 0.9);
    const y1 = y0 + h;
    for (let i = 0; i < segs; i++) {
      const a0 = i / segs * Math.PI * 2;
      const a1 = (i + 1) / segs * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);
      const nx = Math.cos((a0 + a1) * 0.5), nz = Math.sin((a0 + a1) * 0.5);
      addQuad(
        b,
        [cx + c0 * r, y0, cz + s0 * r],
        [cx + c1 * r, y0, cz + s1 * r],
        [cx + c1 * r, y1, cz + s1 * r],
        [cx + c0 * r, y1, cz + s0 * r],
        [nx, 0, nz],
        col,
        { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] }
      );
      if (opts.edges !== false) {
        pushEdge(b, [cx + c0 * r, y0, cz + s0 * r], [cx + c1 * r, y0, cz + s1 * r], ec);
        pushEdge(b, [cx + c0 * r, y1, cz + s0 * r], [cx + c1 * r, y1, cz + s1 * r], ec);
      }
      pushVert(b, [cx, y1, cz], [0, 1, 0], [0.5, 0.5], col);
      pushVert(b, [cx + c1 * r, y1, cz + s1 * r], [0, 1, 0], [0.5, 0.5], col);
      pushVert(b, [cx + c0 * r, y1, cz + s0 * r], [0, 1, 0], [0.5, 0.5], col);
    }
  }
  function addSphere(b, cx, cy, cz, r, stacks, slices, col) {
    for (let i = 0; i < stacks; i++) {
      const v0 = i / stacks, v1 = (i + 1) / stacks;
      const phi0 = v0 * Math.PI, phi1 = v1 * Math.PI;
      for (let j = 0; j < slices; j++) {
        const u0 = j / slices, u1 = (j + 1) / slices;
        const th0 = u0 * Math.PI * 2, th1 = u1 * Math.PI * 2;
        const pt = (p, t) => {
          const nx = Math.sin(p) * Math.cos(t);
          const ny = Math.cos(p);
          const nz = Math.sin(p) * Math.sin(t);
          return { p: [cx + r * nx, cy + r * ny, cz + r * nz], n: [nx, ny, nz] };
        };
        const a = pt(phi0, th0), d = pt(phi0, th1), c = pt(phi1, th1), e = pt(phi1, th0);
        pushVert(b, a.p, a.n, [u0, v0], col);
        pushVert(b, e.p, e.n, [u0, v1], col);
        pushVert(b, c.p, c.n, [u1, v1], col);
        pushVert(b, a.p, a.n, [u0, v0], col);
        pushVert(b, c.p, c.n, [u1, v1], col);
        pushVert(b, d.p, d.n, [u1, v0], col);
      }
    }
  }
  function makeCanvasTex(gl, w, h, drawFn, repeat = false) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext("2d");
    drawFn(ctx, w, h);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    return tex;
  }
  function buildTextures(gl, etat) {
    const earth = makeCanvasTex(gl, 1024, 512, (ctx, w, h) => {
      const ocean = ctx.createLinearGradient(0, 0, 0, h);
      ocean.addColorStop(0, "#0a2750");
      ocean.addColorStop(0.5, "#0d4a8a");
      ocean.addColorStop(1, "#0a254b");
      ctx.fillStyle = ocean;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#2b7a52";
      const blobs = [
        [190, 156, 84, 52],
        [260, 216, 44, 84],
        [224, 296, 52, 72],
        [484, 144, 92, 60],
        [520, 236, 60, 88],
        [590, 172, 116, 72],
        [730, 210, 84, 56],
        [784, 324, 56, 44],
        [896, 172, 60, 52],
        [380, 190, 38, 26],
        [660, 270, 48, 38]
      ];
      for (const [x, y, rx, ry] of blobs) {
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#52b372";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.fillStyle = "#dbeafe";
      ctx.fillRect(0, 0, w, 28);
      ctx.fillRect(0, h - 28, w, 28);
      ctx.fillStyle = "rgba(241, 245, 249, 0.34)";
      for (let i = 0; i < 34; i++) {
        const cx = i * 131 % w, cy = 44 + i * 67 % (h - 88);
        ctx.beginPath();
        ctx.ellipse(cx, cy, 46 + i % 4 * 24, 8 + i % 3 * 5, -0.08, 0, Math.PI * 2);
        ctx.fill();
      }
    }, true);
    const floorTile = makeCanvasTex(gl, 256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#162131";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#0a1019";
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.strokeStyle = "#223349";
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.fillStyle = "#394d63";
      for (const [rx, ry] of [[12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12]]) {
        ctx.beginPath();
        ctx.arc(rx, ry, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#101926";
      for (let y = 52; y < h - 52; y += 20) ctx.fillRect(46, y, w - 92, 8);
    }, true);
    const makeDynTex = (w, h) => {
      const cv = document.createElement("canvas");
      cv.width = w;
      cv.height = h;
      const ctx = cv.getContext("2d");
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      return { cv, ctx, tex };
    };
    const murDyn = makeDynTex(512, 256);
    murDyn.ctx.fillStyle = "#0e1726";
    murDyn.ctx.fillRect(0, 0, 512, 256);
    murDyn.ctx.fillStyle = "#67e8f9";
    murDyn.ctx.font = "bold 22px Segoe UI, sans-serif";
    murDyn.ctx.textAlign = "center";
    murDyn.ctx.fillText("Sora installe ses recherches…", 256, 134);
    gl.bindTexture(gl.TEXTURE_2D, murDyn.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, murDyn.cv);
    const ecranDyn = makeDynTex(256, 256);
    const jourBtns = [];
    for (let j = 1; j <= 6; j++) {
      jourBtns.push(makeCanvasTex(gl, 128, 64, (ctx, w, h) => {
        ctx.fillStyle = "#101b2b";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = j === 6 ? "#f43f5e" : "#38bdf8";
        ctx.lineWidth = 4;
        ctx.strokeRect(3, 3, w - 6, h - 6);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "800 22px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`JOUR ${j}`, w / 2, 40);
      }));
    }
    const cahierCouv = makeCanvasTex(gl, 128, 176, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#543d2b");
      g.addColorStop(1, "#2a1d14");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#18110c";
      ctx.fillRect(0, 0, 12, h);
      ctx.fillStyle = "#efe2c3";
      ctx.fillRect(22, 34, 86, 56);
      ctx.fillStyle = "#2a2540";
      ctx.font = "bold 19px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Terriens", 65, 58);
      ctx.fillStyle = "#c2234f";
      ctx.fillRect(32, 66, 66, 2);
      ctx.fillStyle = "#574e5c";
      ctx.font = "12px Segoe UI, sans-serif";
      ctx.fillText("cahier I · Sora", 65, 82);
    });
    const codeBarresTex = makeCanvasTex(gl, 128, 84, (ctx, w, h) => {
      ctx.fillStyle = "#f4f1ea";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.fillStyle = "#1b2433";
      let bx = 12, n = 7;
      while (bx < w - 14) {
        const bw = 1 + (n = (n * 13 + 5) % 17) % 3;
        if (n % 2) ctx.fillRect(bx, 12, bw * 1.5, 42);
        bx += (bw + 1) * 1.5;
      }
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "center";
      ctx.fillText("3 760223 017066", w / 2, 70);
    });
    const cahierOuvert = makeCanvasTex(gl, 256, 160, (ctx, w, h) => {
      ctx.fillStyle = "#2a1d14";
      ctx.fillRect(0, 0, w, h);
      const page = (x0) => {
        const g = ctx.createLinearGradient(x0, 0, x0 + 124, 0);
        g.addColorStop(0, "#f4ecd8");
        g.addColorStop(1, "#e2d7bd");
        ctx.fillStyle = g;
        ctx.fillRect(x0, 6, 122, h - 12);
      };
      page(4);
      page(130);
      ctx.fillStyle = "rgba(0,0,0,.28)";
      ctx.fillRect(124, 6, 8, h - 12);
      ctx.strokeStyle = "#5a5470";
      ctx.lineWidth = 1.6;
      const lignes = (x0, y0, n) => {
        for (let i = 0; i < n; i++) {
          const y = y0 + i * 13, l = 70 + i * 37 % 36;
          ctx.beginPath();
          ctx.moveTo(x0, y);
          for (let k = 0; k <= l; k += 6) ctx.lineTo(x0 + k, y + Math.sin(k * 0.7 + i) * 1.6);
          ctx.stroke();
        }
      };
      ctx.fillStyle = "#2a2540";
      ctx.font = "bold 18px Segoe UI, sans-serif";
      ctx.fillText("Terriens", 16, 30);
      ctx.fillStyle = "#c2234f";
      ctx.fillRect(16, 36, 70, 2);
      lignes(16, 56, 7);
      lignes(142, 22, 7);
      ctx.fillStyle = "#c2234f";
      ctx.font = "italic 14px Segoe UI, sans-serif";
      ctx.fillText("en cours…", 170, 140);
    });
    const plaque = (titre, sous, col = "#22d3ee", bg = "#091321") => makeCanvasTex(gl, 256, 64, (ctx, w, h) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = col;
      ctx.lineWidth = 4;
      ctx.strokeRect(3, 3, w - 6, h - 6);
      ctx.fillStyle = col;
      ctx.font = "800 22px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(titre, w / 2, sous ? 30 : 40);
      if (sous) {
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "bold 14px Segoe UI, sans-serif";
        ctx.fillText(sous, w / 2, 50);
      }
    });
    const terminalVeille = makeCanvasTex(gl, 512, 288, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.65);
      g.addColorStop(0, "#0a1626");
      g.addColorStop(1, "#03070e");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#155e75";
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, w - 6, h - 6);
      ctx.textAlign = "center";
      ctx.fillStyle = "#22d3ee";
      ctx.font = "800 30px Segoe UI, sans-serif";
      ctx.fillText("TERMINAL EN VEILLE", w / 2, h / 2 - 6);
      ctx.fillStyle = "#7dd3fc";
      ctx.font = "600 17px Segoe UI, sans-serif";
      ctx.fillText("Mettre le casque pour se connecter", w / 2, h / 2 + 26);
      ctx.fillStyle = "#0e7490";
      ctx.font = "700 13px ui-monospace, monospace";
      ctx.fillText("LIAISON TERRE · CA-3", w / 2, h - 22);
    });
    const codeAtelier = makeCanvasTex(gl, 256, 176, (ctx, w, h) => {
      ctx.fillStyle = "#050b14";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#155e75";
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.fillStyle = "#0e2a3d";
      ctx.fillRect(4, 4, w - 8, 20);
      ctx.fillStyle = "#67e8f9";
      ctx.font = "700 11px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText("atelier_appli.js", w / 2, 18);
      ctx.textAlign = "left";
      ctx.font = "700 11.5px ui-monospace, monospace";
      [["async function", "#c084fc"], ["lancerAppli(cts)", "#67e8f9"], ["// Liaison CA-5", "#64748b"], ["const flux =", "#e2e8f0"], ["  'PROJECTION'", "#fb923c"], ["if (energie>=25)", "#c084fc"], ["  ouvrirSalle()", "#e2e8f0"], ["return true;", "#e2e8f0"], ["// Vers Terre", "#64748b"], ["charge += 1;", "#86efac"], ["// Build OK ✓", "#4ade80"]].forEach(([t, c], i) => {
        ctx.fillStyle = c;
        ctx.fillText(t, 14, 40 + i * 12.4);
      });
    });
    const enCours = etat && etat.atelier && etat.atelier.en_cours;
    const ecranEtabli = makeCanvasTex(gl, 1024, 352, (ctx, w, h) => {
      ctx.fillStyle = "#06101d";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, w - 6, h - 6);
      ctx.fillStyle = "#0e2236";
      ctx.fillRect(6, 6, w - 12, 34);
      [["#f43f5e", 26], ["#fbbf24", 46], ["#4ade80", 66]].forEach(([c, x]) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(x, 23, 6, 0, 7);
        ctx.fill();
      });
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "800 16px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("ATELIER DE CODAGE · CONCEPTION DES APPLIS & JEUX", w / 2, 29);
      ctx.textAlign = "left";
      if (!enCours) {
        ctx.fillStyle = "#64748b";
        ctx.font = "700 26px Segoe UI, sans-serif";
        ctx.fillText("L'établi est libre.", 40, 120);
        return;
      }
      ctx.fillStyle = "#22d3ee";
      ctx.font = "900 17px Segoe UI, sans-serif";
      ctx.fillText("SUR L'ÉTABLI", 40, 78);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "900 38px Segoe UI, sans-serif";
      ctx.fillText(enCours.nom || "", 40, 122);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 19px Segoe UI, sans-serif";
      ctx.fillText(enCours.par || "", 40, 150);
      const larg = w - 80;
      if (enCours.avancement == null) {
        ctx.setLineDash([10, 8]);
        ctx.strokeStyle = "#1e3a5f";
        ctx.lineWidth = 2;
        ctx.strokeRect(40, 168, larg, 28);
        ctx.setLineDash([]);
        ctx.fillStyle = "#475569";
        ctx.font = "900 15px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(enCours.etape || "EN RÉFLEXION", 40 + larg / 2, 188);
        ctx.textAlign = "left";
      } else {
        const av = Math.max(0, Math.min(100, Number(enCours.avancement) || 0));
        ctx.fillStyle = "#13233a";
        ctx.fillRect(40, 168, larg, 28);
        ctx.fillStyle = "#22d3ee";
        ctx.fillRect(40, 168, larg * av / 100, 28);
        ctx.fillStyle = "#67e8f9";
        ctx.font = "900 17px Segoe UI, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(av + " %", 40 + larg, 222);
        ctx.textAlign = "left";
      }
      ctx.fillStyle = "#64748b";
      ctx.font = "700 15px Segoe UI, sans-serif";
      ctx.fillText("JOURNAL DE CONSTRUCTION", 40, 222);
      const j = (enCours.journal || []).slice(-3);
      j.forEach((l, i) => {
        const plein = `› ${l.date} · ${l.texte}`;
        let t = plein;
        ctx.font = "700 17px Consolas, monospace";
        while (ctx.measureText(t + "…").width > larg && t.length > 4) t = t.slice(0, -1);
        if (t !== plein) t += "…";
        ctx.fillStyle = i === j.length - 1 ? "#86efac" : "#64748b";
        ctx.fillText(t, 40, 254 + i * 30);
      });
    });
    const seuilNoir = makeCanvasTex(gl, 256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#01040a";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        const x = 128 + Math.cos(i * 2.39) * (8 + i * 1.4), y = 120 + Math.sin(i * 2.39) * (6 + i * 0.9), c = i % 5 ? "#22d3ee" : "#fbbf24";
        ctx.fillStyle = c;
        ctx.globalAlpha = 0.25;
        ctx.beginPath();
        ctx.arc(x, y, 3.5, 0, 7);
        ctx.fill();
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(x, y, 1.3, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
    const etagereDyn = makeDynTex(ETAGERE.W, ETAGERE.H);
    const secB = etat && (etat.secteurs || []).find((x) => x.id === "B");
    const bOuvert = !!(secB && (secB.ouvert || (secB.requis || 0) <= (etat.energie || 0)));
    return {
      codeAtelier,
      ecranEtabli,
      seuilNoir,
      etagereDyn,
      etagere: etagereDyn.tex,
      pRetourTerminal: plaque("← POSTE TERMINAL", "CA-3", "#22d3ee"),
      pProjection: plaque("PROJECTION →", "VERROUILLÉE", "#f97316", "#23120b"),
      terminalVeille,
      pRetourSalon: plaque("← SALLE COMMUNE", "CA-4", "#22d3ee"),
      pAtelier: bOuvert ? plaque("ATELIER · PROJECTION →", "SECTEUR B", "#22d3ee") : plaque("SECTEUR B →", `${secB ? secB.requis : 25} % REQUIS`, "#f97316", "#23120b"),
      pRouteur: plaque("ROUTEUR", "TERMINAL ON", "#22d3ee", "#04101c"),
      earth,
      floorTile,
      murSora: murDyn.tex,
      murDyn,
      ecranMural: ecranDyn.tex,
      ecranDyn,
      jourBtns,
      cahierCouv,
      cahierOuvert,
      codeBarresTex,
      pSocle: plaque("SOCLE DE LIAISON", "TERRE → VAISSEAU", "#22d3ee", "#071829"),
      pByte: plaque("01 · BYTE", "OUVERT · VIDE", "#38bdf8"),
      pLea: plaque("02 · LÉA", "RÉVEIL FORCÉ", "#22d3ee"),
      pSoraStase: plaque("03 · SORA", "STASE EN COURS", "#7dd3fc", "#0c1f35"),
      pSoraOuvert: plaque("03 · SORA", "OUVERT · VIDE", "#22d3ee"),
      pSta: plaque("STA · STASE", "ACCÈS VERROUILLÉ", "#f97316", "#23120b"),
      pTerm: plaque("TERMINAL CA-3 →", "ACCÈS OUVERT", "#22d3ee"),
      pLumTerm: plaque("TERMINAL →", "POSTE LIAISON", "#f97316", "#1a1109"),
      pSoraSol: plaque("SE RETOURNER", "MUR DE SORA", "#22d3ee", "#071829")
    };
  }
  function buildScene(gl, tex) {
    const draws = [];
    const hitboxes = [];
    const earthParts = [];
    function uploadMesh(b, opts = {}) {
      const vArr = new Float32Array(b.v);
      const lArr = new Float32Array(b.lines);
      const vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, vArr, gl.STATIC_DRAW);
      let lbo = null;
      const lineCount = lArr.length / 7;
      if (lineCount > 0) {
        lbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, lbo);
        gl.bufferData(gl.ARRAY_BUFFER, lArr, gl.STATIC_DRAW);
      }
      const item = {
        vbo,
        vertCount: vArr.length / 12,
        lbo,
        lineCount,
        tex: opts.tex || null,
        texMix: opts.tex ? opts.texMix != null ? opts.texMix : 1 : 0,
        emissive: opts.emissive || 0,
        alpha: opts.alpha != null ? opts.alpha : 1,
        fog: opts.fog !== false,
        id: opts.id || null,
        kind: opts.kind || "static",
        // "static" | "door1L" | "door1R" | "door2L" | "door2R" | "soraOn" | "soraOff" | "blink"
        depthWrite: opts.depthWrite !== false
      };
      draws.push(item);
      return item;
    }
    const C_FLOOR = rgba("#1a2636");
    const C_WALL = rgba("#152131");
    const C_WALL_DARK = rgba("#0e1724");
    const C_PANEL = rgba("#1e2e42");
    const C_ARCH = rgba("#35485f");
    const C_CEIL = rgba("#0d1522");
    const C_TRIM = rgba("#2b3d52");
    const C_CYAN = rgba("#22d3ee");
    const C_CYAN_SOFT = rgba("#67e8f9");
    const C_AMBER = rgba("#f97316");
    const C_AMBER_LIGHT = rgba("#fdba74");
    const C_GLASS = rgba("#7dd3fc", 0.16);
    const C_STASE_GLASS = rgba("#67e8f9", 0.52);
    function construireSocleEtCarte() {
      const blanc = rgba("#ffffff"), { x, z, r, h } = SOCLE;
      const b = makeBuilder();
      addCylinder(b, x, 0, z, r, h * 0.55, 40, C_PANEL);
      addCylinder(b, x, 0, z, r - 0.09, h, 40, C_TRIM);
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + i * Math.PI / 2;
        addCylinder(b, x + Math.cos(a) * (r + 0.02), 0, z + Math.sin(a) * (r + 0.02), 0.055, 0.2, 12, C_ARCH);
      }
      uploadMesh(b, { id: "socle" });
      const e = makeBuilder();
      addCylinder(e, x, h, z, r - 0.15, 6e-3, 40, C_CYAN_SOFT, { edges: false });
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + i * Math.PI / 2;
        addCylinder(e, x + Math.cos(a) * (r + 0.02), 0.2, z + Math.sin(a) * (r + 0.02), 0.04, 0.03, 12, C_CYAN, { edges: false });
      }
      uploadMesh(e, { emissive: 0.95, id: "socle" });
      const c = makeBuilder();
      addCylinder(c, x, h + 7e-3, z, r - 0.24, 4e-3, 36, rgba("#0b2233"), { edges: false });
      uploadMesh(c, { id: "socle" });
      const c2 = makeBuilder();
      addCylinder(c2, x, h + 0.012, z, 0.16, 4e-3, 28, C_CYAN, { edges: false });
      uploadMesh(c2, { emissive: 0.9, id: "socle", kind: "blink" });
      const voile = makeCanvasTex(gl, 8, 256, (ctx, w, hh) => {
        const g = ctx.createLinearGradient(0, 0, 0, hh);
        g.addColorStop(0, "rgba(125,211,252,0)");
        g.addColorStop(0.55, "rgba(103,232,249,.35)");
        g.addColorStop(1, "rgba(207,250,254,.95)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, hh);
      });
      const v = makeBuilder(), rv = r - 0.15, n = 40;
      for (let i = 0; i < n; i++) {
        const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, q = (a, y) => [x + Math.cos(a) * rv, y, z + Math.sin(a) * rv];
        addQuad(v, q(a0, h), q(a1, h), q(a1, 2.9), q(a0, 2.9), [Math.cos(a0), 0, Math.sin(a0)], blanc, { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
      }
      const dv = uploadMesh(v, { tex: voile, texMix: 1, emissive: 1, alpha: 0.1, depthWrite: false, fog: false, kind: "socleVoile" });
      dv.texAlpha = 1;
      const an = makeBuilder();
      for (let i = 0; i < n; i++) {
        const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, q = (a, y) => [x + Math.cos(a) * (rv + 0.02), y, z + Math.sin(a) * (rv + 0.02)];
        addQuad(an, q(a0, 0), q(a1, 0), q(a1, 0.035), q(a0, 0.035), [Math.cos(a0), 0, Math.sin(a0)], C_CYAN_SOFT);
      }
      uploadMesh(an, { emissive: 1, alpha: 0.85, depthWrite: false, kind: "socleAnneau" });
      const pl = makeBuilder();
      addQuad(pl, [x + 0.86, 0.012, z + 0.62], [x + 0.86, 0.012, z - 0.62], [x + 1.17, 0.012, z - 0.62], [x + 1.17, 0.012, z + 0.62], [0, 1, 0], blanc, { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
      uploadMesh(pl, { tex: tex.pSocle, texMix: 1, emissive: 0.7, id: "socle" });
      for (let zz = z + r + 0.14; zz < 3.4; zz += 0.34) addBox(bEmissive, x - 0.03, x + 0.03, 8e-3, 0.02, zz, Math.min(3.46, zz + 0.2), C_CYAN, { edges: false });
      const et = window.VaisseauApp && window.VaisseauApp.etat ? window.VaisseauApp.etat() : null;
      if (!CARTE || !et) return [];
      const P = CARTE.P, yb = P.y1 - P.H, X = (u) => P.x1 - u, Y = (vv) => P.y1 - vv;
      const bx = makeBuilder();
      addBox(bx, -6.5, 6.5, yb - 0.1, P.y1 + 0.1, P.z + 0.015, 4.2, C_ARCH);
      addBox(bx, -6.5, 6.5, 0, yb - 0.1, P.z + 0.02, 4.2, C_PANEL);
      addBox(bx, -6.5, 6.5, yb - 0.2, yb - 0.1, P.z - 0.16, 4.2, C_TRIM);
      uploadMesh(bx, { id: "carte" });
      addBox(bEmissive, -6.2, 6.2, yb - 0.09, yb - 0.06, P.z - 0.01, P.z + 0.02, C_CYAN, { edges: false });
      addBox(bEmissive, -6.2, 6.2, P.y1 + 0.03, P.y1 + 0.06, P.z - 0.01, P.z + 0.02, C_CYAN, { edges: false });
      const panneau = (u, vv, w, hh, zz, t, o = {}) => {
        const q = makeBuilder();
        addQuad(q, [X(u), Y(vv + hh), zz], [X(u + w), Y(vv + hh), zz], [X(u + w), Y(vv), zz], [X(u), Y(vv), zz], [0, 0, -1], blanc, { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
        return uploadMesh(q, { tex: t, texMix: 1, emissive: 0.86, ...o });
      };
      const ouverte = (sa) => window.VaisseauApp.ouverte(sa), cells = CARTE.cellules(et, ouverte);
      const WF = 4096, HF = Math.round(WF * P.H / P.L);
      panneau(0, 0, P.L, P.H, P.z, makeCanvasTex(gl, WF, HF, (ctx) => CARTE.dessinerFond(ctx, WF, HF, et, cells)), { id: "carte" });
      const ppm = window.TEL && window.TEL.actif ? 680 : 1e3;
      const hits = cells.map((c3) => {
        const W = Math.round(c3.w * ppm), Hp = Math.round(c3.ht * ppm), cv = document.createElement("canvas");
        cv.width = W;
        cv.height = Hp;
        const t = makeCanvasTex(gl, 4, 4, (ctx) => {
          ctx.fillStyle = "#0a1626";
          ctx.fillRect(0, 0, 4, 4);
        });
        const peindre = (img) => {
          CARTE.dessinerCellule(cv.getContext("2d"), W, Hp, c3, img);
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
          gl.generateMipmap(gl.TEXTURE_2D);
          const an2 = gl.getExtension("EXT_texture_filter_anisotropic");
          if (an2) gl.texParameterf(gl.TEXTURE_2D, an2.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an2.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
        };
        const im = new Image();
        im.onload = () => peindre(im);
        im.onerror = () => peindre(null);
        im.src = CARTE.image(c3);
        panneau(c3.u, c3.v, c3.w, c3.ht, P.z - 0.012, t, { id: "carte:" + c3.id, emissive: 0.92 });
        return { c: c3, box: [X(c3.u + c3.w), X(c3.u), Y(c3.v + c3.ht), Y(c3.v), P.z - 0.05, P.z + 0.02] };
      });
      const ici = cells.find((c3) => c3.id === "CA-1");
      if (ici) {
        const t = makeCanvasTex(gl, 512, 132, (ctx, w, hh) => CARTE.dessinerIci(ctx, w, hh));
        panneau(ici.u + ici.w / 2 - 0.42, ici.v - 0.14, 0.84, 0.217, P.z - 0.03, t, { kind: "blink", id: "carte:CA-1", alpha: 0.985, depthWrite: false }).texAlpha = 1;
      }
      return hits;
    }
    {
      const bEarth = makeBuilder();
      addSphere(bEarth, 0, 0, 0, 23, 28, 44, rgba("#ffffff"));
      earthParts.push(uploadMesh(bEarth, { tex: tex.earth, texMix: 1, fog: false, emissive: 0.25, kind: "earth" }));
      const bAtmo = makeBuilder();
      addSphere(bAtmo, 0, 0, 0, 23.8, 22, 36, rgba("#38bdf8", 0.19));
      earthParts.push(uploadMesh(bAtmo, { fog: false, emissive: 1, alpha: 0.19, depthWrite: false, kind: "earth" }));
    }
    {
      const bFloor = makeBuilder();
      const floorArea = (x0, x1, z0, z1) => {
        addQuad(bFloor, [x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0], [0, 1, 0], rgba("#d4e1f0"), {
          uv: [[x0 * 0.55, z1 * 0.55], [x1 * 0.55, z1 * 0.55], [x1 * 0.55, z0 * 0.55], [x0 * 0.55, z0 * 0.55]]
        });
      };
      floorArea(-6.5, 6.5, -4.2, 4.2);
      floorArea(6.5, 8.1, -1.25, 1.25);
      floorArea(8.1, 22.1, -2.7, 2.7);
      floorArea(22.1, 23.7, -1.25, 1.25);
      floorArea(23.7, 36.7, -4.4, 4.4);
      floorArea(PQ.px0, PQ.px1, 4.4, PQ.z0);
      floorArea(PQ.x0, PQ.x1, PQ.z0, PQ.z1);
      floorArea(36.7, T3.x0, -1.25, 1.25);
      floorArea(T3.x0, T3.x1, T3.z0, T3.z1);
      floorArea(T3.x1, T6.x0, -1.25, 1.25);
      floorArea(T6.x0, T6.x1, T6.z0, T6.z1);
      uploadMesh(bFloor, { tex: tex.floorTile, texMix: 0.92 });
    }
    const bArch = makeBuilder();
    const bEmissive = makeBuilder();
    const bGlass = makeBuilder();
    function addDoorWallX(x, zMin, zMax, H, normalX) {
      const nx = normalX;
      if (nx > 0) {
        addQuad(bArch, [x, 0, zMin], [x, 0, -1.25], [x, H, -1.25], [x, H, zMin], [1, 0, 0], C_WALL, { edges: true });
        addQuad(bArch, [x, 0, 1.25], [x, 0, zMax], [x, H, zMax], [x, H, 1.25], [1, 0, 0], C_WALL, { edges: true });
        addQuad(bArch, [x, 2.55, -1.25], [x, 2.55, 1.25], [x, H, 1.25], [x, H, -1.25], [1, 0, 0], C_WALL_DARK, { edges: true });
      } else {
        addQuad(bArch, [x, 0, -1.25], [x, 0, zMin], [x, H, zMin], [x, H, -1.25], [-1, 0, 0], C_WALL, { edges: true });
        addQuad(bArch, [x, 0, zMax], [x, 0, 1.25], [x, H, 1.25], [x, H, zMax], [-1, 0, 0], C_WALL, { edges: true });
        addQuad(bArch, [x, 2.55, 1.25], [x, 2.55, -1.25], [x, H, -1.25], [x, H, 1.25], [-1, 0, 0], C_WALL_DARK, { edges: true });
      }
    }
    addQuad(bArch, [-6.5, 3.85, -4.2], [6.5, 3.85, -4.2], [6.5, 3.85, 4.2], [-6.5, 3.85, 4.2], [0, -1, 0], C_CEIL);
    addQuad(bArch, [-6.5, 0, -4.2], [-6.5, 0, 4.2], [-6.5, 3.85, 4.2], [-6.5, 3.85, -4.2], [1, 0, 0], C_WALL, { edges: true });
    addDoorWallX(6.5, -4.2, 4.2, 3.85, -1);
    addQuad(bArch, [-6.5, 0, -4.2], [6.5, 0, -4.2], [6.5, 2.58, -4.2], [-6.5, 2.58, -4.2], [0, 0, 1], C_WALL, { edges: true });
    addQuad(bArch, [-6.5, 3.55, -4.2], [6.5, 3.55, -4.2], [6.5, 3.85, -4.2], [-6.5, 3.85, -4.2], [0, 0, 1], C_WALL_DARK, { edges: true });
    addQuad(bArch, [-6.5, 2.58, -4.2], [-5.4, 2.58, -4.2], [-5.4, 3.55, -4.2], [-6.5, 3.55, -4.2], [0, 0, 1], C_WALL_DARK, { edges: true });
    addQuad(bArch, [5.4, 2.58, -4.2], [6.5, 2.58, -4.2], [6.5, 3.55, -4.2], [5.4, 3.55, -4.2], [0, 0, 1], C_WALL_DARK, { edges: true });
    for (const mx of [-5.4, -2.7, 0, 2.7, 5.4]) addBox(bArch, mx - 0.08, mx + 0.08, 2.56, 3.57, -4.26, -4.12, C_ARCH);
    addBox(bArch, -5.45, 5.45, 2.52, 2.6, -4.26, -4.1, C_ARCH);
    addBox(bArch, -5.45, 5.45, 3.52, 3.6, -4.26, -4.1, C_ARCH);
    addQuad(bGlass, [-5.35, 2.58, -4.18], [5.35, 2.58, -4.18], [5.35, 3.52, -4.18], [-5.35, 3.52, -4.18], [0, 0, 1], C_GLASS);
    addQuad(bArch, [6.5, 0, 4.2], [-6.5, 0, 4.2], [-6.5, 3.85, 4.2], [6.5, 3.85, 4.2], [0, 0, -1], C_WALL, { edges: true });
    for (const ax of [-5.6, -1.8, 1.8, 5.6]) {
      addBox(bArch, ax - 0.16, ax + 0.16, 0, 3.85, -4.2, -3.72, C_ARCH);
      addBox(bArch, ax - 0.16, ax + 0.16, 0, 3.85, 3.72, 4.2, C_ARCH);
      addBox(bArch, ax - 0.16, ax + 0.16, 3.56, 3.85, -3.72, 3.72, C_ARCH);
      addBox(bEmissive, ax - 0.05, ax + 0.05, 3.52, 3.57, -3, 3, rgba("#38bdf8"));
    }
    addBox(bArch, -6.5, -6.32, 0, 2.68, -1.36, 1.36, C_ARCH);
    addBox(bArch, -6.42, -6.28, 0.02, 2.48, -1.16, 1.16, rgba("#1e293b"));
    addBox(bEmissive, -6.28, -6.24, 1.35, 1.65, 1.24, 1.38, C_AMBER);
    {
      const bp = makeBuilder();
      addQuad(bp, [-6.25, 2.15, 0.78], [-6.25, 2.15, -0.78], [-6.25, 2.55, -0.78], [-6.25, 2.55, 0.78], [1, 0, 0], rgba("#ffffff"), {
        uv: [[0, 1], [1, 1], [1, 0], [0, 0]]
      });
      uploadMesh(bp, { tex: tex.pSta, texMix: 1, emissive: 0.75, id: "porte-stase" });
    }
    const buildSasPod = (cx, id, plateTex, isOpen, accent) => {
      const bPod = makeBuilder();
      addBox(bPod, cx - 1.05, cx + 1.05, 0, 0.16, -4.18, -3.32, C_TRIM);
      addBox(bPod, cx - 1.05, cx - 0.85, 0.16, 2.42, -4.18, -3.38, C_PANEL);
      addBox(bPod, cx + 0.85, cx + 1.05, 0.16, 2.42, -4.18, -3.38, C_PANEL);
      addBox(bPod, cx - 1.05, cx + 1.05, 2.28, 2.52, -4.18, -3.34, C_TRIM);
      addBox(bPod, cx - 0.85, cx + 0.85, 0.16, 2.28, -4.16, -4.02, rgba("#08101c"));
      const em = makeBuilder();
      addBox(em, cx - 0.65, cx + 0.65, 2.18, 2.24, -3.95, -3.85, accent);
      if (id === "sas02") {
        addBox(em, cx + 0.74, cx + 0.82, 0.4, 1.9, -3.48, -3.38, C_AMBER);
      }
      uploadMesh(em, { emissive: 0.9, id });
      uploadMesh(bPod, { id });
      const bPl = makeBuilder();
      addQuad(bPl, [cx - 0.76, 2.31, -3.31], [cx + 0.76, 2.31, -3.31], [cx + 0.76, 2.61, -3.31], [cx - 0.76, 2.61, -3.31], [0, 0, 1], rgba("#ffffff"), {
        uv: [[0, 1], [1, 1], [1, 0], [0, 0]]
      });
      uploadMesh(bPl, { tex: plateTex, texMix: 1, emissive: 0.65, id });
      if (!isOpen) {
        const bg = makeBuilder();
        addBox(bg, cx - 0.83, cx + 0.83, 0.18, 2.26, -3.52, -3.44, C_STASE_GLASS, { edges: true });
        return uploadMesh(bg, { alpha: 0.56, emissive: 0.35, depthWrite: false, id, kind: id === "sas03" ? "soraOff" : "static" });
      }
      return null;
    };
    buildSasPod(-3.6, "sas01", tex.pByte, true, C_CYAN);
    buildSasPod(0, "sas02", tex.pLea, true, C_CYAN_SOFT);
    buildSasPod(3.6, "sas03", tex.pSoraStase, false, C_CYAN_SOFT);
    {
      const bPlOpen = makeBuilder();
      addQuad(bPlOpen, [3.6 - 0.76, 2.31, -3.3], [3.6 + 0.76, 2.31, -3.3], [3.6 + 0.76, 2.61, -3.3], [3.6 - 0.76, 2.61, -3.3], [0, 0, 1], rgba("#ffffff"), {
        uv: [[0, 1], [1, 1], [1, 0], [0, 0]]
      });
      uploadMesh(bPlOpen, { tex: tex.pSoraOuvert, texMix: 1, emissive: 0.75, id: "sas03", kind: "soraOn" });
    }
    {
      const bVis = makeBuilder();
      addCylinder(bVis, 4.85, 0.01, -2.05, 0.09, 0.035, 10, rgba("#cbd5e1"));
      addBox(bVis, 4.83, 5.05, 0.02, 0.06, -2.07, -2.03, rgba("#94a3b8"));
      uploadMesh(bVis, { id: "vis" });
    }
    const carteHits = construireSocleEtCarte();
    addBox(bArch, 6.46, 8.14, 0, 2.6, -1.35, -1.25, C_TRIM);
    addBox(bArch, 6.46, 8.14, 0, 2.6, 1.25, 1.35, C_TRIM);
    addBox(bArch, 6.46, 8.14, 2.55, 2.7, -1.35, 1.35, C_TRIM);
    addBox(bEmissive, 6.55, 8.05, 2.48, 2.54, -0.7, 0.7, C_CYAN);
    const buildDoorLeaf = (x, z0, z1, kind, id) => {
      const bd = makeBuilder();
      addBox(bd, x - 0.06, x + 0.06, 0.02, 2.52, z0, z1, rgba("#25364a"));
      addBox(bd, x - 0.07, x + 0.07, 1.18, 1.36, z0 + 0.08, z1 - 0.08, C_AMBER);
      uploadMesh(bd, { kind, id });
    };
    buildDoorLeaf(7.3, -1.24, 0, "door1L", "p1");
    buildDoorLeaf(7.3, 0, 1.24, "door1R", "p1");
    addQuad(bArch, [8.1, 3.4, -2.7], [22.1, 3.4, -2.7], [22.1, 3.4, 2.7], [8.1, 3.4, 2.7], [0, -1, 0], C_CEIL);
    addDoorWallX(8.1, -2.7, 2.7, 3.4, 1);
    addDoorWallX(22.1, -2.7, 2.7, 3.4, -1);
    addQuad(bArch, [22.1, 0, 2.7], [8.1, 0, 2.7], [8.1, 3.4, 2.7], [22.1, 3.4, 2.7], [0, 0, -1], C_WALL, { edges: true });
    addBox(bArch, 8.6, 21.6, 0.96, 1.03, 2.46, 2.54, rgba("#94a3b8"));
    for (let px = 9; px <= 21; px += 3) addBox(bArch, px - 0.04, px + 0.04, 0.92, 1.02, 2.54, 2.7, C_AMBER);
    addBox(bEmissive, 8.3, 21.9, 0.01, 0.03, -0.06, 0.06, rgba("#22d3ee", 0.9));
    addQuad(bArch, [8.1, 0, -2.7], [22.1, 0, -2.7], [22.1, 0.82, -2.7], [8.1, 0.82, -2.7], [0, 0, 1], C_WALL, { edges: true });
    addQuad(bArch, [8.1, 2.9, -2.7], [22.1, 2.9, -2.7], [22.1, 3.4, -2.7], [8.1, 3.4, -2.7], [0, 0, 1], C_WALL_DARK, { edges: true });
    for (const [xA, xB] of [[8.1, 9.5], [14.3, 15.9], [20.7, 22.1]]) {
      addQuad(bArch, [xA, 0.82, -2.7], [xB, 0.82, -2.7], [xB, 2.9, -2.7], [xA, 2.9, -2.7], [0, 0, 1], C_PANEL, { edges: true });
    }
    for (const [bx0, bx1] of [[9.5, 14.3], [15.9, 20.7]]) {
      addBox(bArch, bx0 - 0.1, bx1 + 0.1, 0.78, 0.86, -2.78, -2.58, C_ARCH);
      addBox(bArch, bx0 - 0.1, bx1 + 0.1, 2.86, 2.94, -2.78, -2.58, C_ARCH);
      addBox(bArch, bx0 - 0.08, bx0 + 0.08, 0.82, 2.9, -2.78, -2.58, C_ARCH);
      addBox(bArch, bx1 - 0.08, bx1 + 0.08, 0.82, 2.9, -2.78, -2.58, C_ARCH);
      addQuad(bGlass, [bx0, 0.84, -2.68], [bx1, 0.84, -2.68], [bx1, 2.88, -2.68], [bx0, 2.88, -2.68], [0, 0, 1], C_GLASS);
    }
    for (const ax of [9, 11.9, 15.1, 18.3, 21.2]) {
      addBox(bArch, ax - 0.14, ax + 0.14, 0, 3.4, -2.7, -2.4, C_ARCH);
      addBox(bArch, ax - 0.14, ax + 0.14, 0, 3.4, 2.4, 2.7, C_ARCH);
      addBox(bArch, ax - 0.14, ax + 0.14, 3.16, 3.4, -2.4, 2.4, C_ARCH);
      addBox(bEmissive, ax - 0.04, ax + 0.04, 3.12, 3.17, -2, 2, rgba("#38bdf8"));
    }
    addBox(bArch, 22.06, 23.74, 0, 2.6, -1.35, -1.25, C_TRIM);
    addBox(bArch, 22.06, 23.74, 0, 2.6, 1.25, 1.35, C_TRIM);
    addBox(bArch, 22.06, 23.74, 2.55, 2.7, -1.35, 1.35, C_TRIM);
    addBox(bEmissive, 22.15, 23.65, 2.48, 2.54, -0.7, 0.7, C_CYAN);
    buildDoorLeaf(22.9, -1.24, 0, "door2L", "p2");
    buildDoorLeaf(22.9, 0, 1.24, "door2R", "p2");
    addQuad(bArch, [23.7, 3.9, -4.4], [36.7, 3.9, -4.4], [36.7, 3.9, 4.4], [23.7, 3.9, 4.4], [0, -1, 0], C_CEIL);
    addDoorWallX(23.7, -4.4, 4.4, 3.9, 1);
    addDoorWallX(36.7, -4.4, 4.4, 3.9, -1);
    addQuad(bArch, [23.7, 0, -4.4], [36.7, 0, -4.4], [36.7, 0.85, -4.4], [23.7, 0.85, -4.4], [0, 0, 1], C_WALL, { edges: true });
    addQuad(bArch, [23.7, 3.15, -4.4], [36.7, 3.15, -4.4], [36.7, 3.9, -4.4], [23.7, 3.9, -4.4], [0, 0, 1], C_WALL_DARK, { edges: true });
    addQuad(bArch, [23.7, 0.85, -4.4], [26.8, 0.85, -4.4], [26.8, 3.15, -4.4], [23.7, 3.15, -4.4], [0, 0, 1], C_PANEL, { edges: true });
    addQuad(bArch, [33.6, 0.85, -4.4], [36.7, 0.85, -4.4], [36.7, 3.15, -4.4], [33.6, 3.15, -4.4], [0, 0, 1], C_PANEL, { edges: true });
    addBox(bArch, 26.68, 33.72, 0.78, 0.9, -4.5, -4.22, C_ARCH);
    addBox(bArch, 26.68, 33.72, 3.1, 3.22, -4.5, -4.22, C_ARCH);
    addBox(bArch, 26.68, 26.86, 0.84, 3.16, -4.5, -4.22, C_ARCH);
    addBox(bArch, 33.54, 33.72, 0.84, 3.16, -4.5, -4.22, C_ARCH);
    addBox(bArch, 30.15, 30.25, 0.85, 3.15, -4.46, -4.34, C_TRIM);
    addQuad(bGlass, [26.82, 0.88, -4.36], [33.58, 0.88, -4.36], [33.58, 3.12, -4.36], [26.82, 3.12, -4.36], [0, 0, 1], C_GLASS);
    addQuad(bArch, [36.7, 0, 4.4], [PQ.px1, 0, 4.4], [PQ.px1, 3.9, 4.4], [36.7, 3.9, 4.4], [0, 0, -1], C_WALL, { edges: true });
    addQuad(bArch, [PQ.px0, 0, 4.4], [23.7, 0, 4.4], [23.7, 3.9, 4.4], [PQ.px0, 3.9, 4.4], [0, 0, -1], C_WALL, { edges: true });
    addQuad(bArch, [PQ.px1, PQ.ph, 4.4], [PQ.px0, PQ.ph, 4.4], [PQ.px0, 3.9, 4.4], [PQ.px1, 3.9, 4.4], [0, 0, -1], C_WALL, { edges: true });
    addQuad(bArch, [PQ.px0, 0, 4.4], [PQ.px0, 0, PQ.z0], [PQ.px0, PQ.ph, PQ.z0], [PQ.px0, PQ.ph, 4.4], [1, 0, 0], C_WALL_DARK, { edges: true });
    addQuad(bArch, [PQ.px1, 0, PQ.z0], [PQ.px1, 0, 4.4], [PQ.px1, PQ.ph, 4.4], [PQ.px1, PQ.ph, PQ.z0], [-1, 0, 0], C_WALL_DARK, { edges: true });
    addQuad(bArch, [PQ.px0, PQ.ph, 4.4], [PQ.px1, PQ.ph, 4.4], [PQ.px1, PQ.ph, PQ.z0], [PQ.px0, PQ.ph, PQ.z0], [0, -1, 0], C_WALL_DARK, { edges: true });
    if (!PQ_NEUVE) {
      const H = PQ.H, x0 = PQ.x0, x1 = PQ.x1, z0 = PQ.z0, z1 = PQ.z1, C_PQ = rgba("#182536");
      addQuad(bArch, [x0, 0, z0], [PQ.px0, 0, z0], [PQ.px0, H, z0], [x0, H, z0], [0, 0, 1], C_PQ);
      addQuad(bArch, [PQ.px1, 0, z0], [x1, 0, z0], [x1, H, z0], [PQ.px1, H, z0], [0, 0, 1], C_PQ);
      addQuad(bArch, [PQ.px0, PQ.ph, z0], [PQ.px1, PQ.ph, z0], [PQ.px1, H, z0], [PQ.px0, H, z0], [0, 0, 1], C_PQ);
      addQuad(bArch, [x1, 0, z1], [x0, 0, z1], [x0, H, z1], [x1, H, z1], [0, 0, -1], C_PQ);
      addQuad(bArch, [x0, 0, z1], [x0, 0, z0], [x0, H, z0], [x0, H, z1], [1, 0, 0], C_PQ);
      addQuad(bArch, [x1, 0, z0], [x1, 0, z1], [x1, H, z1], [x1, H, z0], [-1, 0, 0], C_PQ);
      addQuad(bArch, [x0, H, z0], [x1, H, z0], [x1, H, z1], [x0, H, z1], [0, -1, 0], C_CEIL);
      addBox(bArch, 29.1, 31.96, 0, 0.84, z0, 5.43, C_PANEL);
      addBox(bArch, 31.28, x1, 0, 1.28, 5.22, 9.4, C_PANEL);
    }
    {
      const bt = makeBuilder();
      const X = PQ_TABOURET.x, Z = PQ_TABOURET.z;
      addCylinder(bt, X, 0, Z, 0.24, 0.04, 20, C_TRIM);
      addCylinder(bt, X, 0.04, Z, 0.045, 0.74, 12, C_ARCH);
      addCylinder(bt, X, 0.36, Z, 0.17, 0.025, 20, C_TRIM);
      addCylinder(bt, X, 0.78, Z, 0.27, 0.09, 22, rgba("#3b4a5e"), { edges: true });
      uploadMesh(bt, { id: "pq-tabouret" });
    }
    for (const tr of PQ_TIROIRS) {
      const bt = makeBuilder();
      const xFaceAv = 31.38, xFaceAr = 31.412, xCaisseAr = 32.06;
      const z0 = tr.z0, z1 = tr.z1, zMid = (z0 + z1) / 2;
      const yBot = tr.yBot, yTop = tr.yTop, yMid = (yBot + yTop) / 2;
      const zIn0 = z0 + 0.028, zIn1 = z1 - 0.028, ep = 0.024;
      const yFondBot = yBot + 0.012, yFondTop = yBot + 0.034, yParoiTop = yBot + 0.195;
      addBox(bt, xFaceAv, xFaceAr, yBot - 2e-3, yTop + 2e-3, z0 - 2e-3, z1 + 2e-3, rgba("#233347"), {
        topCol: rgba("#2c3f57"),
        edgeCol: rgba("#465d78", 0.95)
      });
      addBox(bt, xFaceAv - 0.026, xFaceAv - 8e-3, yMid - 0.016, yMid + 0.016, zMid - 0.145, zMid + 0.145, rgba("#8ea6bf"), {
        edgeCol: rgba("#101826", 0.9)
      });
      addBox(bt, xFaceAv - 8e-3, xFaceAv, yMid - 0.014, yMid + 0.014, zMid - 0.135, zMid - 0.105, rgba("#5b718a"));
      addBox(bt, xFaceAv - 8e-3, xFaceAv, yMid - 0.014, yMid + 0.014, zMid + 0.105, zMid + 0.135, rgba("#5b718a"));
      addBox(bt, xFaceAr, xCaisseAr, yFondBot, yFondTop, zIn0, zIn1, rgba("#141e2b"), {
        topCol: rgba("#182536"),
        edgeCol: rgba("#2d3f54", 0.9)
      });
      addBox(bt, xFaceAr, xCaisseAr, yFondBot, yParoiTop, zIn0, zIn0 + ep, rgba("#1c2a3b"), {
        topCol: rgba("#2f435a")
      });
      addBox(bt, xFaceAr, xCaisseAr, yFondBot, yParoiTop, zIn1 - ep, zIn1, rgba("#1c2a3b"), {
        topCol: rgba("#2f435a")
      });
      addBox(bt, xCaisseAr - ep, xCaisseAr, yFondBot, yParoiTop, zIn0 + ep, zIn1 - ep, rgba("#172230"), {
        topCol: rgba("#2b3e54")
      });
      addBox(bt, xFaceAr + 0.02, xCaisseAr, yBot + 0.075, yBot + 0.105, zIn0 - 0.01, zIn0, rgba("#698199"), { edges: false });
      addBox(bt, xFaceAr + 0.02, xCaisseAr, yBot + 0.075, yBot + 0.105, zIn1, zIn1 + 0.01, rgba("#698199"), { edges: false });
      const item = uploadMesh(bt, { id: tr.id, kind: "pqTiroir", emissive: 0.6 });
      item.tiroirIdx = tr.idx;
    }
    {
      const tr = PQ_TIROIRS[0], yF = tr.yBot + 0.034, ep = 0.016, [x0, x1] = PQ_PAQUET_X;
      for (const pa of PQ_PAQUETS) {
        const cv = document.createElement("canvas");
        cv.width = 1024;
        cv.height = 600;
        const ctx = cv.getContext("2d");
        const peindre = (im2) => {
          ctx.fillStyle = "#efe9dc";
          ctx.fillRect(0, 0, 1024, 600);
          if (im2) ctx.drawImage(im2, 18, 20, 988, 556);
          else {
            ctx.fillStyle = "#1a2530";
            ctx.fillRect(18, 20, 988, 556);
          }
        };
        const tex2 = gl.createTexture();
        const envoyer = () => {
          gl.bindTexture(gl.TEXTURE_2D, tex2);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        };
        peindre(null);
        envoyer();
        const im = new Image();
        im.onload = () => {
          peindre(im);
          envoyer();
        };
        im.src = `planque/machine/${pa.premiere}?v=2`;
        const bp = makeBuilder();
        addBox(bp, x0 - 3e-3, x1 + 3e-3, yF, yF + ep, pa.z0 - 3e-3, pa.z1 + 3e-3, rgba("#ddd5c4"), { topCol: rgba("#efe9dc"), edgeCol: rgba("#b9ae98", 0.9) });
        const yH = yF + ep + 15e-4;
        const BL = [x0, yH, pa.z0], BR = [x0, yH, pa.z1], TR = [x1, yH, pa.z1], TL = [x1, yH, pa.z0];
        const bt = makeBuilder();
        addQuad(bt, BL, BR, TR, TL, [0, 1, 0], rgba("#ffffff"), { uv: [[0, 1], [1, 1], [1, 0], [0, 0]], edges: false });
        const zM = (pa.z0 + pa.z1) / 2;
        addBox(bp, x1 - 0.03, x1 + 0.012, yH, yH + 0.01, zM - 0.055, zM + 0.055, rgba("#2a3442"), { topCol: rgba("#4a5a6e"), edgeCol: rgba("#0e141c", 0.9) });
        for (const [b, o] of [[bp, {}], [bt, { tex: tex2, texMix: 1 }]]) {
          const it = uploadMesh(b, { id: "pq:" + pa.id, kind: "pqTiroir", emissive: 0.72, ...o });
          it.tiroirIdx = 0;
          it.pqObjet = pa.id;
          it.pqPaquet = true;
        }
        draws[draws.length - 1].pqCoins = [BL, BR, TR, TL];
      }
    }
    for (const ax of [24.6, 35.8]) {
      addBox(bArch, ax - 0.16, ax + 0.16, 0, 3.9, -4.4, -3.9, C_ARCH);
      addBox(bArch, ax - 0.16, ax + 0.16, 0, 3.9, 3.9, 4.4, C_ARCH);
      addBox(bArch, ax - 0.16, ax + 0.16, 3.62, 3.9, -3.9, 3.9, C_ARCH);
      addBox(bEmissive, ax - 0.05, ax + 0.05, 3.58, 3.63, -3.2, 3.2, rgba("#38bdf8"));
    }
    {
      const be = makeBuilder();
      addBox(be, 24.95, 26.35, 1.2, 2.52, -4.4, -4.28, C_ARCH);
      uploadMesh(be, { id: "ecran-mural" });
      const bs = makeBuilder();
      addQuad(bs, [25.05, 1.3, -4.27], [26.25, 1.3, -4.27], [26.25, 2.42, -4.27], [25.05, 2.42, -4.27], [0, 0, 1], rgba("#ffffff"), {
        uv: [[0, 1], [1, 1], [1, 0], [0, 0]]
      });
      uploadMesh(bs, { tex: tex.ecranMural, texMix: 1, emissive: 0.72, id: "ecran-mural" });
    }
    {
      const bl = makeBuilder();
      addBox(bl, 34.45, 35.85, 1.65, 2.28, -4.4, -4.28, C_ARCH);
      uploadMesh(bl, { id: "lumiere" });
      const bm = makeBuilder();
      addQuad(bm, [34.55, 1.73, -4.27], [35.75, 1.73, -4.27], [35.75, 2.2, -4.27], [34.55, 2.2, -4.27], [0, 0, 1], rgba("#ffffff"), {
        uv: [[0, 1], [1, 1], [1, 0], [0, 0]]
      });
      uploadMesh(bm, { tex: tex.pLumTerm, texMix: 1, emissive: 0.85, id: "lumiere", kind: "blink" });
    }
    addBox(bArch, 36.66, 38.34, 0, 2.6, -1.35, -1.25, C_TRIM);
    addBox(bArch, 36.66, 38.34, 0, 2.6, 1.25, 1.35, C_TRIM);
    addBox(bArch, 36.66, 38.34, 2.55, 2.7, -1.35, 1.35, C_TRIM);
    addBox(bEmissive, 36.75, 38.25, 2.48, 2.54, -0.7, 0.7, C_CYAN);
    buildDoorLeaf(T3.porte, -1.24, 0, "door3L", "p3");
    buildDoorLeaf(T3.porte, 0, 1.24, "door3R", "p3");
    {
      const bs = makeBuilder();
      addQuad(bs, [36.64, 2.75, -0.78], [36.64, 2.75, 0.78], [36.64, 3.15, 0.78], [36.64, 3.15, -0.78], [-1, 0, 0], rgba("#ffffff"), { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
      uploadMesh(bs, { tex: tex.pTerm, texMix: 1, emissive: 0.8, id: "p3" });
      const br = makeBuilder();
      addQuad(br, [38.36, 2.75, 0.78], [38.36, 2.75, -0.78], [38.36, 3.15, -0.78], [38.36, 3.15, 0.78], [1, 0, 0], rgba("#ffffff"), { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
      uploadMesh(br, { tex: tex.pRetourSalon, texMix: 1, emissive: 0.8, id: "p3" });
    }
    {
      const { x0, x1, z0, z1, H } = T3;
      addQuad(bArch, [x0, H, z0], [x1, H, z0], [x1, H, z1], [x0, H, z1], [0, -1, 0], C_CEIL);
      addDoorWallX(x0, z0, z1, H, 1);
      addDoorWallX(x1, z0, z1, H, -1);
      addQuad(bArch, [x0, 0, z0], [x1, 0, z0], [x1, 0.9, z0], [x0, 0.9, z0], [0, 0, 1], C_WALL, { edges: true });
      addQuad(bArch, [x0, 3, z0], [x1, 3, z0], [x1, H, z0], [x0, H, z0], [0, 0, 1], C_WALL_DARK, { edges: true });
      addQuad(bArch, [x0, 0.9, z0], [39.4, 0.9, z0], [39.4, 3, z0], [x0, 3, z0], [0, 0, 1], C_PANEL, { edges: true });
      addQuad(bArch, [45.2, 0.9, z0], [x1, 0.9, z0], [x1, 3, z0], [45.2, 3, z0], [0, 0, 1], C_PANEL, { edges: true });
      addBox(bArch, 39.28, 45.32, 0.83, 0.95, z0 - 0.1, z0 + 0.16, C_ARCH);
      addBox(bArch, 39.28, 45.32, 2.95, 3.07, z0 - 0.1, z0 + 0.16, C_ARCH);
      addBox(bArch, 39.28, 39.46, 0.9, 3, z0 - 0.1, z0 + 0.16, C_ARCH);
      addBox(bArch, 45.14, 45.32, 0.9, 3, z0 - 0.1, z0 + 0.16, C_ARCH);
      addQuad(bGlass, [39.42, 0.92, z0 + 0.04], [45.18, 0.92, z0 + 0.04], [45.18, 2.98, z0 + 0.04], [39.42, 2.98, z0 + 0.04], [0, 0, 1], C_GLASS);
      addQuad(bArch, [x1, 0, z1], [x0, 0, z1], [x0, H, z1], [x1, H, z1], [0, 0, -1], C_WALL, { edges: true });
      for (const [a, b] of [[38.9, 40.9], [41.3, 43.3], [43.7, 44.3]]) addBox(bArch, a, b, 0.5, 2.4, z1 - 0.08, z1, C_PANEL);
      addBox(bArch, x0, x1, 2.78, 2.9, z1 - 0.2, z1 - 0.08, rgba("#94a3b8"));
      for (const ax of [38.85, 45.75]) {
        addBox(bArch, ax - 0.15, ax + 0.15, 0, H, z0, z0 + 0.45, C_ARCH);
        addBox(bArch, ax - 0.15, ax + 0.15, 0, H, z1 - 0.45, z1, C_ARCH);
        addBox(bArch, ax - 0.15, ax + 0.15, H - 0.26, H, z0 + 0.45, z1 - 0.45, C_ARCH);
        addBox(bEmissive, ax - 0.05, ax + 0.05, H - 0.3, H - 0.25, z0 + 0.9, z1 - 0.9, rgba("#38bdf8"));
      }
      addBox(bEmissive, x0 + 0.1, 41.8, 0.01, 0.03, -0.05, 0.05, rgba("#22d3ee", 0.9));
    }
    {
      const bf = makeBuilder();
      addBox(bf, 40.45, 44.15, 1.08, 2.86, -2.78, -2.62, C_ARCH);
      addBox(bf, 42.18, 42.42, 0.95, 1.1, -2.74, -2.62, C_TRIM);
      uploadMesh(bf, { id: "t-ecran" });
      const bs = makeBuilder();
      addQuad(bs, [40.56, 1.18, -2.6], [44.04, 1.18, -2.6], [44.04, 2.76, -2.6], [40.56, 2.76, -2.6], [0, 0, 1], rgba("#ffffff"), {
        uv: [[0, 1], [1, 1], [1, 0], [0, 0]]
      });
      uploadMesh(bs, { tex: tex.terminalVeille, texMix: 1, emissive: 0.85, id: "t-ecran" });
    }
    {
      const bc = makeBuilder();
      addBox(bc, 40.3, 44.3, 0, 0.9, -2.6, -1.05, C_PANEL, { topCol: rgba("#26394f") });
      addBox(bc, 40.22, 44.38, 0.9, 0.96, -2.66, -0.98, C_TRIM);
      uploadMesh(bc, { id: "t-console" });
      addBox(bEmissive, 41.6, 43.9, 0.965, 0.975, -2.2, -2.17, C_CYAN_SOFT);
      addBox(bEmissive, 41.6, 43.9, 0.965, 0.975, -1.3, -1.27, C_CYAN_SOFT);
      addBox(bEmissive, 41.6, 41.63, 0.965, 0.975, -2.2, -1.27, C_CYAN_SOFT);
      addBox(bEmissive, 43.87, 43.9, 0.965, 0.975, -2.2, -1.27, C_CYAN_SOFT);
      const br = makeBuilder();
      addQuad(br, [41.7, 0.6, -0.97], [42.9, 0.6, -0.97], [42.9, 0.85, -0.97], [41.7, 0.85, -0.97], [0, 0, 1], rgba("#ffffff"), { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
      uploadMesh(br, { tex: tex.pRouteur, texMix: 1, emissive: 0.75, id: "t-console" });
    }
    {
      const bk = makeBuilder();
      const cx = 40.85, cy = 1.3, cz = -1.6, r = 0.17;
      addCylinder(bk, cx, 0.96, cz, 0.16, 0.03, 20, C_TRIM);
      addBox(bk, cx - 0.025, cx + 0.025, 0.99, cy + r - 0.02, cz - 0.025, cz + 0.025, C_ARCH);
      for (let i = 0; i <= 8; i++) {
        const a = Math.PI * (i / 8);
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
        addBox(bk, px - 0.035, px + 0.035, py - 0.03, py + 0.03, cz - 0.04, cz + 0.04, rgba("#334155"));
      }
      addBox(bk, cx - r - 0.05, cx - r + 0.04, cy - 0.12, cy + 0.04, cz - 0.08, cz + 0.08, rgba("#1e293b"));
      addBox(bk, cx + r - 0.04, cx + r + 0.05, cy - 0.12, cy + 0.04, cz - 0.08, cz + 0.08, rgba("#1e293b"));
      uploadMesh(bk, { id: "t-casque" });
      addCylinder(bEmissive, cx, 0.99, cz, 0.2, 6e-3, 24, C_CYAN);
    }
    {
      const bt = makeBuilder();
      addCylinder(bt, 42.3, 0, -0.42, 0.24, 0.04, 20, C_TRIM);
      addCylinder(bt, 42.3, 0.04, -0.42, 0.05, 0.5, 12, C_ARCH);
      addCylinder(bt, 42.3, 0.54, -0.42, 0.26, 0.08, 22, C_AMBER, { edges: true });
      uploadMesh(bt, { id: "t-tabouret" });
    }
    {
      const bd = makeBuilder();
      addCylinder(bd, 45, 0, 1.9, 0.5, 0.12, 28, C_PANEL);
      uploadMesh(bd, { id: "t-dock" });
      addCylinder(bEmissive, 45, 0.121, 1.9, 0.36, 6e-3, 28, C_CYAN_SOFT);
      for (let z = 1.35; z > -0.95; z -= 0.34) addBox(bEmissive, 44.47, 44.53, 8e-3, 0.02, z - 0.2, z, C_CYAN);
    }
    addBox(bArch, 46.26, 47.94, 0, 2.6, -1.35, -1.25, C_TRIM);
    addBox(bArch, 46.26, 47.94, 0, 2.6, 1.25, 1.35, C_TRIM);
    addBox(bArch, 46.26, 47.94, 2.55, 2.7, -1.35, 1.35, C_TRIM);
    addBox(bEmissive, 46.35, 47.85, 2.5, 2.54, -0.22, 0.22, C_AMBER);
    buildDoorLeaf(T6.porte, -1.24, 0, "door4L", "p4");
    buildDoorLeaf(T6.porte, 0, 1.24, "door4R", "p4");
    {
      const bs = makeBuilder();
      addQuad(bs, [T3.x1 - 0.02, 2.75, -0.78], [T3.x1 - 0.02, 2.75, 0.78], [T3.x1 - 0.02, 3.15, 0.78], [T3.x1 - 0.02, 3.15, -0.78], [-1, 0, 0], rgba("#ffffff"), { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
      uploadMesh(bs, { tex: tex.pAtelier, texMix: 1, emissive: 0.8, id: "p4" });
      const br = makeBuilder();
      addQuad(br, [T6.x0 + 0.02, 2.75, 0.78], [T6.x0 + 0.02, 2.75, -0.78], [T6.x0 + 0.02, 3.15, -0.78], [T6.x0 + 0.02, 3.15, 0.78], [1, 0, 0], rgba("#ffffff"), { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
      uploadMesh(br, { tex: tex.pRetourTerminal, texMix: 1, emissive: 0.8, id: "p4" });
      const bn = makeBuilder();
      addQuad(bn, [T6.x0 + 0.03, 0, -1.25], [T6.x0 + 0.03, 0, 1.25], [T6.x0 + 0.03, 2.55, 1.25], [T6.x0 + 0.03, 2.55, -1.25], [-1, 0, 0], rgba("#ffffff"), { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
      uploadMesh(bn, { tex: tex.seuilNoir, texMix: 1, emissive: 1, id: "seuil-b", kind: "seuilB" });
    }
    {
      const { x0, x1, z0, z1, H } = T6;
      addQuad(bArch, [x0, H, z0], [x1, H, z0], [x1, H, z1], [x0, H, z1], [0, -1, 0], C_CEIL);
      addDoorWallX(x0, z0, z1, H, 1);
      addDoorWallX(x1, z0, z1, H, -1);
      addQuad(bArch, [x0, 0, z0], [x1, 0, z0], [x1, 2.8, z0], [x0, 2.8, z0], [0, 0, 1], C_WALL, { edges: true });
      addQuad(bArch, [x0, 3.55, z0], [x1, 3.55, z0], [x1, H, z0], [x0, H, z0], [0, 0, 1], C_WALL_DARK, { edges: true });
      addQuad(bArch, [x0, 2.8, z0], [48.6, 2.8, z0], [48.6, 3.55, z0], [x0, 3.55, z0], [0, 0, 1], C_PANEL, { edges: true });
      addQuad(bArch, [58.2, 2.8, z0], [x1, 2.8, z0], [x1, 3.55, z0], [58.2, 3.55, z0], [0, 0, 1], C_PANEL, { edges: true });
      addBox(bArch, 48.5, 58.3, 2.74, 2.84, z0 - 0.1, z0 + 0.14, C_ARCH);
      addBox(bArch, 48.5, 58.3, 3.51, 3.6, z0 - 0.1, z0 + 0.14, C_ARCH);
      for (const mx of [48.6, 51, 53.4, 55.8, 58.2]) addBox(bArch, mx - 0.07, mx + 0.07, 2.8, 3.55, z0 - 0.1, z0 + 0.14, C_ARCH);
      addQuad(bGlass, [48.62, 2.82, z0 + 0.03], [58.18, 2.82, z0 + 0.03], [58.18, 3.53, z0 + 0.03], [48.62, 3.53, z0 + 0.03], [0, 0, 1], C_GLASS);
      addQuad(bArch, [x1, 0, z1], [x0, 0, z1], [x0, H, z1], [x1, H, z1], [0, 0, -1], C_WALL, { edges: true });
      for (const [a, b] of [[48.6, 51.2], [51.6, 54.2], [54.6, 57.2]]) addBox(bArch, a, b, 0.45, 2.5, z1 - 0.08, z1, C_PANEL);
      addBox(bArch, x0, x1, 2.95, 3.07, z1 - 0.22, z1 - 0.1, rgba("#94a3b8"));
      for (const bx of [50.4, 53.4, 56.4]) {
        addBox(bArch, bx - 0.14, bx + 0.14, H - 0.24, H, z0, z1, C_ARCH);
        addBox(bEmissive, bx - 0.04, bx + 0.04, H - 0.28, H - 0.23, z0 + 0.6, z1 - 0.6, rgba("#38bdf8"));
      }
      addBox(bEmissive, x0 + 0.1, 50.2, 0.01, 0.03, -0.05, 0.05, rgba("#22d3ee", 0.9));
    }
    {
      const et = window.VaisseauApp ? window.VaisseauApp.etat() : null;
      const nProj = et && et.projets ? et.projets.length : 0;
      const on = new Set(BAIE_ORDRE.slice(0, Math.min(22, 4 + 2 * nProj)));
      for (const [cote, xa, xb, debut] of [["a-baie-g", 47.9, 48.48, 0], ["a-baie-d", 58.32, 58.9, 11]]) {
        const bb = makeBuilder();
        addBox(bb, xa, xb, 0, 2.62, -3.78, -1.52, C_ARCH);
        const face = cote === "a-baie-g" ? xb : xa, dx = cote === "a-baie-g" ? 0.02 : -0.02;
        for (let k = 0; k < 11; k++) {
          const y = 0.2 + k * 0.215;
          addBox(bb, Math.min(face, face + dx), Math.max(face, face + dx), y, y + 0.17, -3.66, -1.64, rgba("#16202e"));
          const n = debut + k, allume = on.has(n), c = n % 4 ? "#22d3ee" : "#4ade80";
          const vx = face + dx * 2;
          addBox(allume ? bEmissive : bb, Math.min(vx, vx + dx), Math.max(vx, vx + dx), y + 0.06, y + 0.11, -2, -1.88, allume ? rgba(c) : rgba("#243246"));
        }
        uploadMesh(bb, { id: cote });
      }
    }
    {
      const bf = makeBuilder();
      addBox(bf, 48.8, 51, 1.2, 2.62, -4, -3.9, C_ARCH);
      uploadMesh(bf, { id: "a-etabli" });
      const bc = makeBuilder();
      addQuad(bc, [48.9, 1.3, -3.89], [50.9, 1.3, -3.89], [50.9, 2.52, -3.89], [48.9, 2.52, -3.89], [0, 0, 1], rgba("#ffffff"), { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
      uploadMesh(bc, { tex: tex.codeAtelier, texMix: 1, emissive: 0.85, id: "a-etabli" });
      const be = makeBuilder();
      addBox(be, 51.25, 55.6, 1.1, 2.66, -4, -3.88, C_ARCH);
      uploadMesh(be, { id: "a-etabli" });
      const bs = makeBuilder();
      addQuad(bs, [51.35, 1.18, -3.87], [55.5, 1.18, -3.87], [55.5, 2.58, -3.87], [51.35, 2.58, -3.87], [0, 0, 1], rgba("#ffffff"), { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
      uploadMesh(bs, { tex: tex.ecranEtabli, texMix: 1, emissive: 0.85, id: "a-etabli" });
    }
    {
      const bw = makeBuilder();
      addBox(bw, 50.6, 56.2, 0, 0.88, -3.15, -1.9, C_PANEL, { topCol: rgba("#26394f") });
      addBox(bw, 50.52, 56.28, 0.88, 0.95, -3.22, -1.84, C_TRIM);
      uploadMesh(bw, { id: "a-etabli" });
      for (const [a, b] of [[51, 52.3], [52.8, 54], [54.5, 55.8]]) {
        addBox(bEmissive, a, b, 0.955, 0.965, -2.85, -2.82, a === 52.8 ? rgba("#c084fc") : C_CYAN_SOFT);
        addBox(bEmissive, a, b, 0.955, 0.965, -2.18, -2.15, a === 52.8 ? rgba("#c084fc") : C_CYAN_SOFT);
      }
      for (let x = 50.8; x < 56; x += 0.42) addBox(bEmissive, x, x + 0.22, 0.4, 0.43, -1.83, -1.82, C_CYAN);
    }
    {
      const E = ETAGERE;
      const bs = makeBuilder();
      addBox(bs, E.x0 - 0.06, E.x1 + 0.06, E.y0 - 0.08, E.y1 + 0.06, -4, E.z - 0.04, C_ARCH);
      uploadMesh(bs, { id: "a-etagere" });
      const bf = makeBuilder();
      addQuad(bf, [E.x0, E.y0, E.z], [E.x1, E.y0, E.z], [E.x1, E.y1, E.z], [E.x0, E.y1, E.z], [0, 0, 1], rgba("#ffffff"), { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
      uploadMesh(bf, { tex: tex.etagere, texMix: 1, emissive: 0.85, id: "a-etagere" });
    }
    {
      const bp = makeBuilder();
      addBox(bp, T6.x1 - 0.2, T6.x1, 0, 2.65, -1.32, 1.32, C_ARCH);
      addBox(bp, T6.x1 - 0.26, T6.x1 - 0.14, 0.02, 2.48, -1.14, 1.14, rgba("#1b2a3c"));
      addBox(bp, T6.x1 - 0.27, T6.x1 - 0.13, 1.18, 1.36, -1, 1, C_AMBER);
      uploadMesh(bp, { id: "a-porte-projection" });
      const bs = makeBuilder();
      addQuad(bs, [T6.x1 - 0.28, 2, -0.78], [T6.x1 - 0.28, 2, 0.78], [T6.x1 - 0.28, 2.4, 0.78], [T6.x1 - 0.28, 2.4, -0.78], [-1, 0, 0], rgba("#ffffff"), {
        uv: [[0, 1], [1, 1], [1, 0], [0, 0]]
      });
      uploadMesh(bs, { tex: tex.pProjection, texMix: 1, emissive: 0.8, id: "a-porte-projection" });
    }
    {
      const bc = makeBuilder();
      addBox(bc, 28.25, 32.15, 0, 0.36, -1.72, -0.35, C_TRIM);
      addBox(bc, 28.34, 30.14, 0.36, 1.06, -0.58, -0.32, C_AMBER, { topCol: C_AMBER_LIGHT });
      addBox(bc, 30.26, 32.06, 0.36, 1.06, -0.58, -0.32, C_AMBER, { topCol: C_AMBER_LIGHT });
      addBox(bc, 28.34, 30.14, 0.36, 0.62, -1.68, -0.62, C_AMBER, { topCol: C_AMBER_LIGHT });
      addBox(bc, 30.26, 32.06, 0.36, 0.62, -1.68, -0.62, C_AMBER, { topCol: C_AMBER_LIGHT });
      addBox(bc, 28.22, 28.48, 0.36, 0.82, -1.66, -0.34, C_PANEL);
      addBox(bc, 31.92, 32.18, 0.36, 0.82, -1.66, -0.34, C_PANEL);
      addBox(bc, 29.1, 31.3, 0.32, 0.4, -3.2, -2.66, C_PANEL);
      addBox(bc, 29.3, 29.45, 0, 0.32, -3.08, -2.78, C_ARCH);
      addBox(bc, 30.95, 31.1, 0, 0.32, -3.08, -2.78, C_ARCH);
      uploadMesh(bc, { id: "canape" });
    }
    {
      const bMur = makeBuilder();
      addBox(bMur, PQ.px1, 33.04, 0.62, 3.14, 4.25, 4.4, C_ARCH);
      uploadMesh(bMur, { id: "mur-sora", kind: "soraOn" });
      const uS = (32.962 - PQ.px1) / 5.422;
      const bTableau = makeBuilder();
      addQuad(bTableau, [32.962, 0.68, 4.24], [PQ.px1, 0.68, 4.24], [PQ.px1, 3.08, 4.24], [32.962, 3.08, 4.24], [0, 0, -1], rgba("#ffffff"), {
        uv: [[0, 1], [uS, 1], [uS, 0], [0, 0]]
      });
      uploadMesh(bTableau, { tex: tex.murSora, texMix: 1, emissive: 0.72, id: "mur-sora", kind: "soraOn" });
      const bLeaf = makeBuilder();
      addBox(bLeaf, PQ.px0, PQ.px1, 0, PQ.ph, 4.3, 4.4, C_WALL);
      uploadMesh(bLeaf, { kind: "planqueLeaf" });
      const bLeafMur = makeBuilder();
      addBox(bLeafMur, PQ.px0, PQ.px1, 0.62, 3.14, 4.25, 4.3, C_ARCH);
      uploadMesh(bLeafMur, { id: "planque-cloison", kind: "planqueBoard" });
      const bLeafTab = makeBuilder();
      addQuad(bLeafTab, [PQ.px1, 0.68, 4.24], [27.54, 0.68, 4.24], [27.54, 3.08, 4.24], [PQ.px1, 3.08, 4.24], [0, 0, -1], rgba("#ffffff"), {
        uv: [[uS, 1], [1, 1], [1, 0], [uS, 0]]
      });
      uploadMesh(bLeafTab, { tex: tex.murSora, texMix: 1, emissive: 0.72, id: "planque-cloison", kind: "planqueBoard" });
      const bRail = makeBuilder();
      addBox(bRail, 28.72, 32.94, 3.15, 3.52, 4.22, 4.38, C_PANEL);
      uploadMesh(bRail, { kind: "soraOn" });
      for (let j = 1; j <= 6; j++) {
        const bxMax = 32.88 - (j - 1) * 0.685;
        const bxMin = bxMax - 0.6;
        const bj = makeBuilder();
        addQuad(bj, [bxMax, 3.19, 4.2], [bxMin, 3.19, 4.2], [bxMin, 3.47, 4.2], [bxMax, 3.47, 4.2], [0, 0, -1], rgba("#ffffff"), {
          uv: [[0, 1], [1, 1], [1, 0], [0, 0]]
        });
        uploadMesh(bj, { tex: tex.jourBtns[j - 1], texMix: 1, emissive: 0.85, id: `mur-j${j}`, kind: "soraOn" });
        addHit(`mur-j${j}`, "CA-4", `Mur de Sora · Passer au jour ${j}`, [bxMin, bxMax, 3.16, 3.51, 4.12, 4.32], null, { murJour: j });
      }
      const bSlide = makeBuilder();
      addBox(bSlide, 32.28, 32.88, 3.12, 3.18, 4.17, 4.23, rgba("#f43f5e"));
      uploadMesh(bSlide, { emissive: 0.96, kind: "murSlide" });
      const bShelf = makeBuilder();
      addBox(bShelf, 27.62, 27.67, 0.85, 2.38, 3.98, 4.23, C_WALL_DARK);
      addBox(bShelf, 28.45, 28.5, 0.85, 2.38, 3.98, 4.23, C_WALL_DARK);
      for (const sy of [2.15, 1.6, 1.05]) addBox(bShelf, 27.58, 28.54, sy - 0.04, sy + 0.01, 3.95, 4.23, C_ARCH);
      addBox(bShelf, 28.24, 28.38, 2.16, 2.3, 4.04, 4.16, C_TRIM);
      addBox(bShelf, 28.26, 28.29, 2.3, 2.38, 4.08, 4.11, rgba("#f43f5e"));
      addBox(bShelf, 28.31, 28.34, 2.3, 2.39, 4.08, 4.11, rgba("#b69cff"));
      addBox(bShelf, 27.84, 28.24, 1.06, 1.15, 4.02, 4.18, rgba("#f4f1ea"));
      uploadMesh(bShelf, { kind: "murShelf" });
      const bBook = makeBuilder();
      addBox(bBook, 27.88, 28.23, 1.62, 2.09, 4.04, 4.18, rgba("#3a281d"));
      uploadMesh(bBook, { id: "mur-cahier", kind: "murBook" });
      const bBookCover = makeBuilder();
      addQuad(bBookCover, [28.22, 1.63, 4.035], [27.89, 1.63, 4.035], [27.89, 2.08, 4.035], [28.22, 2.08, 4.035], [0, 0, -1], rgba("#ffffff"), {
        uv: [[0, 1], [1, 1], [1, 0], [0, 0]]
      });
      uploadMesh(bBookCover, { tex: tex.cahierCouv, texMix: 1, emissive: 0.4, id: "mur-cahier", kind: "murBook" });
      const bOpen = makeBuilder();
      addQuad(bOpen, [28.31, 1.615, 4.06], [28.05, 1.615, 4.17], [28.05, 2.02, 4.17], [28.31, 2.02, 4.06], [0, 0, -1], rgba("#ffffff"), {
        uv: [[0, 1], [0.5, 1], [0.5, 0], [0, 0]],
        edges: true
      });
      addQuad(bOpen, [28.05, 1.615, 4.17], [27.79, 1.615, 4.06], [27.79, 2.02, 4.06], [28.05, 2.02, 4.17], [0, 0, -1], rgba("#ffffff"), {
        uv: [[0.5, 1], [1, 1], [1, 0], [0.5, 0]],
        edges: true
      });
      uploadMesh(bOpen, { tex: tex.cahierOuvert, texMix: 1, emissive: 0.45, id: "mur-cahier-ouvert", kind: "murBookOpen" });
      const bLock = makeBuilder();
      addQuad(bLock, [28.18, 1.72, 4.21], [27.93, 1.72, 4.21], [27.93, 1.9, 4.21], [28.18, 1.9, 4.21], [0, 0, -1], rgba("#ffffff"), {
        uv: [[0, 1], [1, 1], [1, 0], [0, 0]]
      });
      uploadMesh(bLock, { tex: tex.codeBarresTex, texMix: 1, emissive: 0.8, id: "mur-serrure", kind: "murLock" });
      const bFl = makeBuilder();
      addQuad(bFl, [31.2, 0.014, 1.4], [29.2, 0.014, 1.4], [29.2, 0.014, 2.35], [31.2, 0.014, 2.35], [0, 1, 0], rgba("#ffffff"), {
        uv: [[0, 1], [1, 1], [1, 0], [0, 0]]
      });
      uploadMesh(bFl, { tex: tex.pSoraSol, texMix: 1, emissive: 0.85, id: "mur-sora", kind: "soraOn" });
      const bWait = makeBuilder();
      addBox(bWait, 28.72, 32, 1.1, 2.5, 4.3, 4.4, C_PANEL);
      uploadMesh(bWait, { kind: "soraOff" });
    }
    {
      const bMark = makeBuilder();
      addCylinder(bMark, 0, 0.012, 0, 0.34, 0.012, 24, rgba("#22d3ee", 0.5), { edges: false });
      uploadMesh(bMark, { alpha: 0.5, emissive: 0.9, depthWrite: false, kind: "marque" });
    }
    uploadMesh(bArch);
    uploadMesh(bEmissive, { emissive: 0.92 });
    uploadMesh(bGlass, { alpha: 0.16, emissive: 0.25, depthWrite: false });
    function addHit(id, room, label, box, internalDoor = null, extra = null) {
      hitboxes.push({ id, room, label, min: [box[0], box[2], box[4]], max: [box[1], box[3], box[5]], internalDoor, ...extra || {} });
    }
    addHit("porte-stase", "CA-1", "Porte · Stase profonde (STA)", [-6.6, -6.1, 0, 2.6, -1.35, 1.35]);
    addHit("socle", "CA-1", "Socle de liaison · c'est ici que vous arrivez", [SOCLE.x - SOCLE.r, SOCLE.x + SOCLE.r, 0, 0.5, SOCLE.z - SOCLE.r, SOCLE.z + SOCLE.r]);
    if (carteHits.length) addHit("carte", "CA-1", "La carte du vaisseau · toucher pour la voir en entier", [CARTE.P.x1 - CARTE.P.L, CARTE.P.x1, CARTE.P.y1 - CARTE.P.H, CARTE.P.y1, CARTE.P.z, 4.2]);
    for (const { c, box } of carteHits) addHit("carte:" + c.id, "CA-1", `${c.code} · ${c.nom}${c.ok ? "" : c.verrou ? " · verrouillée" : ` · ${c.requis} % requis`}`, box, null, { carte: c });
    addHit("sas01", "CA-1", "Sas 01 · Byte", [-4.65, -2.55, 0, 2.65, -4.25, -3.2]);
    addHit("sas02", "CA-1", "Sas 02 · Léa", [-1.05, 1.05, 0, 2.65, -4.25, -3.2]);
    addHit("sas03", "CA-1", "Sas 03 · Sora", [2.55, 4.65, 0, 2.65, -4.25, -3.2]);
    addHit("verriere", "CA-1", "Verrière de la baie", [-5.4, 5.4, 2.55, 3.6, -4.3, -4.05]);
    addHit("vis", "CA-1", "Une vis sur le sol", [4.62, 5.18, 0, 0.25, -2.28, -1.82]);
    addHit("p1", "CA-1", "Passage · Couloir CA-2 →", [6.8, 7.8, 0, 2.55, -1.3, 1.3], { x: 9.2, z: 0, yaw: Math.PI / 2 });
    addHit("baie-g", "CA-2", "Baie panoramique gauche", [9.4, 14.4, 0.8, 2.95, -2.85, -2.5]);
    addHit("baie-d", "CA-2", "Baie panoramique droite", [15.8, 20.8, 0.8, 2.95, -2.85, -2.5]);
    addHit("p2", "CA-2", "Passage · Salle commune CA-4 →", [22.4, 23.4, 0, 2.55, -1.3, 1.3], { x: 24.9, z: 0, yaw: Math.PI / 2 });
    addHit("ecran-mural", "CA-4", "Écran mural (toucher pour réveiller)", [24.9, 26.4, 1.18, 2.55, -4.42, -4.18]);
    addHit("hublot", "CA-4", "Grand hublot sur la Terre", [26.7, 33.7, 0.8, 3.2, -4.55, -4.18]);
    addHit("lumiere", "CA-4", "Lumière · Terminal →", [34.4, 35.9, 1.6, 2.35, -4.42, -4.18]);
    addHit("canape", "CA-4", "Banquette · S'asseoir face à la Terre", [28.18, 32.2, 0, 1.12, -1.78, -0.28]);
    addHit("mur-cahier", "CA-4", "Cahier I · Sora (cliquer pour prendre)", [27.84, 28.26, 1.58, 2.12, 3.96, 4.24]);
    addHit("mur-cahier-ouvert", "CA-4", "Cahier I · Sora écrit encore dedans", [27.79, 28.31, 1.6, 2.03, 4.02, 4.2]);
    addHit("mur-serrure", "CA-4", "Serrure cachée · Planque de Sora", [27.86, 28.24, 1.68, 2.02, 4.02, 4.28]);
    addHit("mur-sora", "CA-4", "Mur de recherche de Sora", [PQ.px1, 33.04, 0.64, 3.12, 4.14, 4.45]);
    addHit("planque-cloison", "CA-4", "Étagère de Sora · ouvrir la cloison de la planque", [PQ.px0, PQ.px1, 0, 3.14, 3.9, 4.42]);
    addHit("planque-cloison-ouverte", "CA-4", "Étagère de Sora · refermer la cloison", [PQ.px0 - PQ.glisse, PQ.px1 - PQ.glisse, 0, 3.14, 3.9, 4.42]);
    addHit("p3", "CA-4", "Passage · Poste terminal CA-3 →", [37, 38, 0, 2.55, -1.3, 1.3], { x: 39.7, z: 0, yaw: Math.PI / 2 });
    addHit("t-ecran", "CA-3", "Terminal · s'asseoir et mettre le casque", [40.45, 44.15, 1.05, 2.88, -2.8, -2.55]);
    addHit("t-casque", "CA-3", "Casque de connexion · se connecter", [40.6, 41.1, 0.95, 1.55, -1.75, -1.45]);
    addHit("t-tabouret", "CA-3", "Tabouret · s'asseoir au poste", [42.04, 42.56, 0, 0.64, -0.68, -0.16]);
    addHit("pq-tabouret", "PLANQUE", "Tabouret de Sora · s'asseoir au bureau", [
      PQ_TABOURET.x - 0.3,
      PQ_TABOURET.x + 0.3,
      0,
      PQ_TABOURET.assise + 0.04,
      PQ_TABOURET.z - 0.3,
      PQ_TABOURET.z + 0.3
    ]);
    for (const tr of PQ_TIROIRS) {
      addHit(tr.id, "PLANQUE", `${tr.nom} · ouvrir`, [
        31.352,
        31.415,
        tr.yBot - 4e-3,
        tr.yTop + 4e-3,
        tr.z0 - 4e-3,
        tr.z1 + 4e-3
      ], null, { tiroirIdx: tr.idx, baseMinX: 31.352, baseMaxX: 32.06 });
    }
    for (const pa of PQ_PAQUETS) {
      const yF = PQ_TIROIRS[0].yBot + 0.034;
      addHit(
        "pq:" + pa.id,
        "PLANQUE",
        pa.nom,
        [PQ_PAQUET_X[0], PQ_PAQUET_X[1], yF, yF + 0.06, pa.z0, pa.z1],
        null,
        { pq: pa.id, paquet: true, pqObjetMaillage: true, baseMinX: PQ_PAQUET_X[0], baseMaxX: PQ_PAQUET_X[1] }
      );
    }
    addHit("t-console", "CA-3", "Console · s'asseoir au poste", [40.3, 44.3, 0, 0.97, -2.6, -0.97]);
    addHit("t-hublot", "CA-3", "Hublot du poste", [39.3, 45.3, 0.85, 3.05, -3.5, -3.3]);
    addHit("t-dock", "CA-3", "Dock de veille de Byte", [44.5, 45.5, 0, 0.2, 1.4, 2.4]);
    addHit("p4", "CA-3", "Passage · Atelier de codage CA-6 →", [46.6, 47.6, 0, 2.55, -1.3, 1.3], { x: 49, z: 0, yaw: Math.PI / 2 });
    addHit("seuil-b", "CA-3", "Le seuil du secteur B, dans le noir", [47.6, 48, 0, 2.55, -1.3, 1.3]);
    addHit("a-verriere", "CA-6", "La verrière de l'atelier", [48.6, 58.2, 2.75, 3.6, -4.1, -3.85]);
    addHit("a-baie-g", "CA-6", "Les machines de l'atelier", [47.9, 48.55, 0, 2.65, -3.8, -1.5]);
    addHit("a-baie-d", "CA-6", "Les machines de l'atelier", [58.25, 58.9, 0, 2.65, -3.8, -1.5]);
    addHit("a-etabli", "CA-6", "L'établi de Léa", [48.8, 56.3, 0, 2.7, -4, -1.82]);
    addHit("a-etagere", "CA-6", "L'étagère des programmes", [ETAGERE.x0 - 0.06, ETAGERE.x1 + 0.06, ETAGERE.y0 - 0.08, ETAGERE.y1 + 0.06, -4, ETAGERE.z]);
    {
      const E = ETAGERE, et = window.VaisseauApp ? window.VaisseauApp.etat() : null;
      (et && et.projets ? et.projets : []).slice(0, E.cases.length).forEach((pr, i) => {
        const [cx, cy] = E.cases[i];
        const wx0 = E.x0 + cx / E.W * (E.x1 - E.x0), wx1 = E.x0 + (cx + E.cw) / E.W * (E.x1 - E.x0);
        const wy1 = E.y1 - cy / E.H * (E.y1 - E.y0), wy0 = E.y1 - (cy + E.ch) / E.H * (E.y1 - E.y0);
        addHit(`prog-${pr.id}`, "CA-6", pr.nom, [wx0, wx1, wy0, wy1, E.z - 0.05, E.z + 0.06], null, { projet: pr });
      });
    }
    addHit("a-porte-projection", "CA-6", "Porte · Salle de projection (fermée)", [T6.x1 - 0.3, T6.x1, 0, 2.65, -1.35, 1.35]);
    const starPts = [];
    for (let i = 0; i < 420; i++) {
      const th = i * 137.5 % 360 * (Math.PI / 180);
      const y = -18 + i * 29 % 58;
      const rad = 52 + i % 7 * 4;
      const sz = -Math.abs(Math.sin(th) * rad) - 10;
      const sx = 16 + Math.cos(th) * rad;
      const br = 0.55 + i % 5 * 0.1;
      starPts.push(sx, y, sz, br, br * 0.96, 1, i % 9 === 0 ? 3.2 : 2.1);
    }
    const starBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, starBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(starPts), gl.STATIC_DRAW);
    const dustPts = [];
    for (let i = 0; i < 64; i++) {
      const dx = -5.5 + i * 7.31 % 63;
      const dy = 0.4 + i * 1.13 % 2.9;
      const dz = -2.3 + i * 2.17 % 4.6;
      dustPts.push(dx, dy, dz, 0.48, 0.88, 1, 2.6);
    }
    const dustBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, dustBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dustPts), gl.STATIC_DRAW);
    return {
      draws,
      hitboxes,
      earthParts,
      starBuf,
      starCount: starPts.length / 7,
      dustBuf,
      dustCount: dustPts.length / 7
    };
  }
  const VS_MAIN = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec3 aNormal;
  layout(location=2) in vec2 aUv;
  layout(location=3) in vec4 aColor;
  uniform mat4 uProj;
  uniform mat4 uView;
  uniform mat4 uModel;
  out vec3 vWorldPos;
  out vec3 vNormal;
  out vec2 vUv;
  out vec4 vColor;
  void main() {
    vec4 wp = uModel * vec4(aPos, 1.0);
    vWorldPos = wp.xyz;
    vNormal = mat3(uModel) * aNormal;
    vUv = aUv;
    vColor = aColor;
    gl_Position = uProj * uView * wp;
  }`;
  const FS_MAIN = `#version 300 es
  precision highp float;
  in vec3 vWorldPos;
  in vec3 vNormal;
  in vec2 vUv;
  in vec4 vColor;
  uniform sampler2D uTex;
  uniform float uTexMix;
  uniform float uEmissive;
  uniform float uHover;
  uniform float uAlpha;
  uniform float uFog;
  uniform vec3 uCamPos;
  uniform float uTexAlpha;
  out vec4 outColor;
  void main() {
    vec4 texCol = texture(uTex, vUv);
    float ta = mix(1.0, texCol.a, uTexAlpha);
    if (ta < 0.03) discard;
    vec3 base = mix(vColor.rgb, texCol.rgb * vColor.rgb, uTexMix);
    vec3 N = normalize(vNormal);
    vec3 V = normalize(uCamPos - vWorldPos);
    vec3 L = normalize(vec3(0.32, 0.88, 0.36));
    float ndotl = max(dot(N, L), 0.0);

    // Points lumineux des 3 salles (CA-1, CA-2, CA-4)
    float d1 = length(vec3(0.0, 3.35, 0.0) - vWorldPos);
    float d2 = length(vec3(15.0, 3.1, 0.0) - vWorldPos);
    float d4 = length(vec3(30.2, 3.45, 0.0) - vWorldPos);
    float d3 = length(vec3(42.3, 3.2, 0.2) - vWorldPos);
    float d6 = length(vec3(53.4, 3.35, -0.6) - vWorldPos);
    float pt = 1.15 / (1.0 + 0.032 * d1 * d1) + 1.05 / (1.0 + 0.036 * d2 * d2) + 1.25 / (1.0 + 0.03 * d4 * d4) + 1.1 / (1.0 + 0.04 * d3 * d3) + 1.15 / (1.0 + 0.032 * d6 * d6);

    float lightEnergy = ndotl * 0.58 + pt * 0.52;
    float toon = lightEnergy > 0.72 ? 1.06 : (lightEnergy > 0.38 ? 0.84 : 0.58);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.14;
    vec3 ambient = vec3(0.08, 0.14, 0.24);
    vec3 lit = base * toon + ambient * base + vec3(0.42, 0.84, 1.0) * rim;
    vec3 col = mix(lit, base * 1.12, uEmissive);

    if (uFog > 0.5) {
      float dist = length(uCamPos - vWorldPos);
      float fog = clamp((dist - 16.0) / 30.0, 0.0, 0.48);
      col = mix(col, vec3(0.045, 0.085, 0.16), fog);
    }
    outColor = vec4(col, vColor.a * uAlpha * ta);
  }`;
  const VS_LINE = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec4 aColor;
  uniform mat4 uProj;
  uniform mat4 uView;
  uniform mat4 uModel;
  out vec4 vColor;
  void main() {
    vColor = aColor;
    gl_Position = uProj * uView * uModel * vec4(aPos, 1.0);
  }`;
  const FS_LINE = `#version 300 es
  precision highp float;
  in vec4 vColor;
  uniform float uHover;
  out vec4 outColor;
  void main() {
    outColor = vColor;
  }`;
  const VS_PTS = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec3 aCol;
  layout(location=2) in float aSize;
  uniform mat4 uProj;
  uniform mat4 uView;
  uniform float uDrift;
  out vec3 vCol;
  void main() {
    vCol = aCol;
    vec3 p = aPos + vec3(sin(uDrift + aPos.z) * 0.14, cos(uDrift * 0.8 + aPos.x) * 0.08, 0.0);
    gl_Position = uProj * uView * vec4(p, 1.0);
    gl_PointSize = aSize;
  }`;
  const FS_PTS = `#version 300 es
  precision highp float;
  in vec3 vCol;
  out vec4 outColor;
  void main() {
    vec2 d = gl_PointCoord - 0.5;
    float a = smoothstep(0.5, 0.1, length(d));
    outColor = vec4(vCol, a * 0.88);
  }`;
  function compileProgram(gl, vsSrc, fsSrc) {
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }
  function intersectRayBox(orig, dir, min, max) {
    let tmin = -Infinity, tmax = Infinity;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(dir[i]) < 1e-6) {
        if (orig[i] < min[i] || orig[i] > max[i]) return null;
      } else {
        const inv = 1 / dir[i];
        let t1 = (min[i] - orig[i]) * inv;
        let t2 = (max[i] - orig[i]) * inv;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
        }
        if (t1 > tmin) tmin = t1;
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return null;
      }
    }
    if (tmax < 0.15) return null;
    return tmin >= 0.15 ? tmin : tmax;
  }
  const PASSAGE = { x: (PQ.px0 + PQ.px1) / 2, x0: PQ.px0 + 0.2, x1: PQ.px1 - 0.2, z0: 3.95, z1: PQ.z0 + PLAYER_R + 0.04 };
  function dansPassage(x, z) {
    return x >= PASSAGE.x0 && x <= PASSAGE.x1 && z >= PASSAGE.z0 && z <= PASSAGE.z1;
  }
  function pointValid(x, z, doorOpen1, doorOpen2) {
    if (S.porteP >= 0.9 && dansPassage(x, z)) return true;
    if (x > 23.7 && x < 36.7 && z > 4.4 - PLAYER_R && z < PQ.z0 + PLAYER_R) return false;
    for (const o of OBSTACLES) {
      if (x + PLAYER_R > o.x0 && x - PLAYER_R < o.x1 && z + PLAYER_R > o.z0 && z - PLAYER_R < o.z1) return false;
    }
    const pts = [
      [x - PLAYER_R, z - PLAYER_R],
      [x + PLAYER_R, z - PLAYER_R],
      [x - PLAYER_R, z + PLAYER_R],
      [x + PLAYER_R, z + PLAYER_R]
    ];
    for (const [px, pz] of pts) {
      let inside = false;
      for (const b of WALK_BOXES) {
        if (b.door === 1 && doorOpen1 < 0.45) continue;
        if (b.door === 2 && doorOpen2 < 0.45) continue;
        if (b.door === 3 && S.porteP < 0.9) continue;
        if (b.door === 4 && S.door3 < 0.45) continue;
        if (b.door === 5 && (S.door4 < 0.45 || S.atelier !== "eclaire")) continue;
        if (px >= b.x0 && px <= b.x1 && pz >= b.z0 && pz <= b.z1) {
          inside = true;
          break;
        }
      }
      if (!inside) return false;
    }
    return true;
  }
  function dansCouloir(x, z) {
    for (const b of WALK_BOXES) {
      if (b.door === 3 && S.porteP < 0.5) continue;
      if (x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1) return true;
    }
    return false;
  }
  function cibleAuSol(cx, cz, px, pz) {
    const d = Math.hypot(px - cx, pz - cz);
    const n = Math.max(2, Math.ceil(d / 0.2));
    for (let i = 1; i <= n; i++) {
      const k = i / n;
      if (!dansCouloir(cx + (px - cx) * k, cz + (pz - cz) * k)) return null;
    }
    for (let k = 1; k >= 0.05; k -= 0.05) {
      const x = cx + (px - cx) * k, z = cz + (pz - cz) * k;
      if (pointValid(x, z, 1, 1)) return { x, z };
    }
    return null;
  }
  function dansPlanque(x, z) {
    return z > PQ.z0 - 0.02 && x > PQ.x0 - 0.3 && x < PQ.x1 + 0.3;
  }
  function planqueOuverte() {
    try {
      return !!(JSON.parse(localStorage.getItem(PQ.CLE)) || {}).ouvert;
    } catch (e) {
      return false;
    }
  }
  function currentRoomId(x, z = 0) {
    if (dansPlanque(x, z)) return "PLANQUE";
    if (x < 7.3) return "CA-1";
    if (x < 22.9) return "CA-2";
    if (x < T3.porte) return "CA-4";
    if (x < T6.porte) return "CA-3";
    return "CA-6";
  }
  const S = {
    inited: false,
    failed: false,
    actif: false,
    gl: null,
    scene: null,
    progs: null,
    tex: null,
    cam: { x: -0.2, z: 0.85, eyeY: EYE_H, yaw: 0, pitch: 0.04, fov: FOV_BASE, targetFov: FOV_BASE, speed: 0, walkPhase: 0 },
    focus: { mode: null, lerp: null, apres: null },
    arrivee: null,
    autoTarget: null,
    path: [],
    stuck: { t: 0, x: 0, z: 0 },
    zoomAnchor: null,
    floorHover: null,
    porteP: 0,
    porteCible: 0,
    tiroirs: [0, 0, 0],
    tiroirsCible: [0, 0, 0],
    pq: { frame: null, api: null, mode: null, clip: null, lx: 0, ly: 0, aPlacer: null },
    pointers: /* @__PURE__ */ new Map(),
    pinch: null,
    door1: 0,
    door2: 0,
    door3: 0,
    door4: 0,
    atelier: "eclaire",
    etagereSig: "",
    murVer: -1,
    murLoading: false,
    murCanvas: null,
    murExpand: 0,
    murDaySlide: 1,
    lastMurHit: null,
    ecranWake: 0,
    ecranAnim: 0,
    ecranNextDraw: 0,
    pulseId: null,
    pulseT: 0,
    earthRot: 0.25,
    time: 0,
    lastTs: 0,
    rafId: 0,
    keys: /* @__PURE__ */ new Set(),
    padDir: 0,
    drag: { down: false, moved: false, sx: 0, sy: 0, lx: 0, ly: 0 },
    pointer: { x: -1, y: -1, active: false },
    hover: null,
    hoverLabel: "",
    roomId: "CA-1",
    solH: 0,
    // hauteur du sol sous les pieds (on monte sur le socle)
    arriveeT: 99,
    // secondes depuis l'arrivée sur le socle
    aConnecter: false,
    renderCalls: 0,
    memo: null
  };
  function el(id) {
    return document.getElementById(id);
  }
  function fermerDescriptions() {
    const pan = el("panneau"), loupe = el("mur-loupe");
    if (pan && !pan.hidden) pan.hidden = true;
    if (loupe && !loupe.hidden) loupe.hidden = true;
    if (planqueModale()) S.pq.api.fermer();
    const pf = el("projet-fenetre");
    if (pf && !pf.hidden) {
      pf.hidden = true;
      const v = pf.querySelector("video");
      if (v) v.pause();
    }
    return !modalsOpen();
  }
  function modalsOpen() {
    const loupe = el("mur-loupe"), pan = el("panneau"), term = el("terminal"), pf = el("projet-fenetre");
    return loupe && !loupe.hidden || pan && !pan.hidden || term && !term.hidden || pf && !pf.hidden || planqueModale();
  }
  function updateFocusBar() {
    const bar = el("v3d-focus-bar");
    if (!bar) return;
    const zFactor = FOV_BASE / S.cam.fov;
    const tabOn = !!(S.pq.lum && S.pq.lum["tab-on"]);
    const tabPlay = !!S.pq.tabLecture;
    if (!S.focus.mode && zFactor < 1.06 && !tabOn) {
      bar.hidden = true;
      return;
    }
    el("v3d-focus-txt").textContent = S.focus.mode === "canape" ? "🪑 Assis · Molette : zoomer · Glisser : 360°" : S.focus.mode === "couchette" ? "🛏️ Sur la couchette de Sora · Molette : zoomer · Glisser : 360°" : S.focus.mode === "tabouret" ? "🪑 Au bureau de Sora · Molette : zoomer · Glisser : 360°" : S.focus.mode === "poste" ? "🎧 Au poste terminal · Toucher l'écran ou le casque pour se connecter" : S.focus.mode === "carte" ? S.carteSalle ? `🗺️ ${S.carteSalle.code} · ${S.carteSalle.nom}` : "🗺️ La carte · toucher une salle" : S.focus.mode === "mur" ? "🧠 Mur de Sora · Molette : zoomer · Glisser : balayer" : zFactor >= 1.06 ? "🔍 Molette : zoomer · Clic au sol : y aller" : tabPlay ? "▶ Tablette de Léa · vidéo en cours dans la planque" : "📺 Tablette de Léa allumée";
    const btnZoom = el("v3d-focus-zoom");
    if (btnZoom) {
      btnZoom.hidden = zFactor < 1.06;
      btnZoom.textContent = `🔍 ×${zFactor.toFixed(1).replace(".", ",")} · 100 %`;
    }
    for (const id of ["v3d-carte-prec", "v3d-carte-suiv"]) {
      const bc = el(id);
      if (bc) bc.hidden = !(S.focus.mode === "carte" && S.carteSalle);
    }
    const btnTabOff = el("v3d-focus-taboff");
    if (btnTabOff) btnTabOff.hidden = !tabOn;
    const btnExit = el("v3d-focus-exit");
    if (btnExit) {
      btnExit.hidden = !S.focus.mode;
      btnExit.textContent = S.focus.mode === "canape" || S.focus.mode === "couchette" || S.focus.mode === "poste" || S.focus.mode === "tabouret" ? "↩ Se lever" : "↩ Repartir";
    }
    bar.hidden = false;
  }
  function startCamLerp(to, dur = 0.5) {
    let dyaw = (to.yaw - S.cam.yaw + Math.PI * 3) % (Math.PI * 2) - Math.PI;
    S.focus.lerp = {
      t: 0,
      dur,
      from: { x: S.cam.x, z: S.cam.z, eyeY: S.cam.eyeY, yaw: S.cam.yaw, pitch: S.cam.pitch },
      to: { x: to.x, z: to.z, eyeY: to.eyeY, yaw: S.cam.yaw + dyaw, pitch: to.pitch }
    };
    if (!S.focus.queue) S.focus.queue = [];
    S.cam.speed = 0;
    S.autoTarget = null;
    S.path = [];
  }
  function ndcDu(clientX, clientY) {
    const r = el("v3d-canvas").getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return null;
    return { nx: (clientX - r.left) / r.width * 2 - 1, ny: 1 - (clientY - r.top) / r.height * 2 };
  }
  function zoomerVers(fov, ancre) {
    S.cam.targetFov = Math.max(FOV_MIN, Math.min(FOV_MAX, fov));
    S.zoomAnchor = ancre;
    updateFocusBar();
  }
  function zoomNormal() {
    S.zoomAnchor = null;
    S.cam.targetFov = FOV_BASE;
    updateFocusBar();
  }
  function compenserZoom(f0, f1) {
    const a = S.zoomAnchor;
    if (!a) return;
    const r = el("v3d-canvas").getBoundingClientRect();
    const asp = r.width / Math.max(1, r.height);
    const t0 = Math.tan(f0 / 2), t1 = Math.tan(f1 / 2);
    S.cam.yaw += Math.atan(a.nx * asp * t0) - Math.atan(a.nx * asp * t1);
    S.cam.pitch = Math.max(-PITCH_MAX, Math.min(PITCH_MAX, S.cam.pitch + Math.atan(a.ny * t0) - Math.atan(a.ny * t1)));
  }
  function allerVers(x, z) {
    fermerDescriptions();
    const salle = (xx, zz) => dansPlanque(xx, zz) ? 3 : xx < 7.3 ? 0 : xx < 22.9 ? 1 : xx < T3.porte ? 2 : xx < T6.porte ? 4 : 5;
    const portes = [[0, 1, [6, 0], [8.6, 0]], [1, 2, [21.6, 0], [24.2, 0.6]], [2, 3, [28.06, 3.55], [28.06, 5.3]], [2, 4, [36.2, 0.6], [38.8, 0]], [4, 5, [45.8, 0], [48.4, 0]]];
    const a = salle(S.cam.x, S.cam.z), b = salle(x, z), pts = [];
    const pt = ([px, pz]) => ({ x: px, z: pz });
    const prec = /* @__PURE__ */ new Map([[a, null]]), file = [a];
    while (file.length) {
      const u = file.shift();
      if (u === b) break;
      for (const [p, q] of portes) {
        const v = p === u ? q : q === u ? p : null;
        if (v !== null && !prec.has(v)) {
          prec.set(v, u);
          file.push(v);
        }
      }
    }
    const engage = b === 3 !== (a === 3) && dansPassage(S.cam.x, S.cam.z);
    const etapes = [];
    for (let v = b; v !== a && prec.has(v); v = prec.get(v)) etapes.unshift([prec.get(v), v]);
    for (const [u, v] of etapes) {
      const e = portes.find(([p, q]) => p === u && q === v || p === v && q === u);
      if (e[0] === u) pts.push(pt(e[2]), pt(e[3]));
      else pts.push(pt(e[3]), pt(e[2]));
    }
    if (engage) pts.shift();
    pts.push({ x, z });
    S.path = pts;
    S.arrivee = null;
    S.autoTarget = S.path.shift();
    S.stuck = { t: 0, x: S.cam.x, z: S.cam.z };
    if (S.cam.targetFov !== FOV_BASE) zoomNormal();
  }
  function planqueModale() {
    return !!(S.pq.api && S.pq.api.modal());
  }
  function basculerPorte() {
    if (S.porteCible > 0.5 && S.cam.x > PQ.px0 - 0.2 && S.cam.x < PQ.px1 + 0.2 && S.cam.z > 3.95 && S.cam.z < PQ.z0 + 0.45) return;
    S.porteCible = S.porteCible > 0.5 ? 0 : 1;
  }
  function sAsseoirAuPoste(connecter) {
    const cible = typeof connecter === "string" ? connecter : "vaisseau";
    const brancher = () => {
      if (connecter && window.VaisseauApp) window.VaisseauApp.aller("terminal/" + cible);
    };
    if (S.focus.mode === "poste" && !S.focus.lerp) {
      brancher();
      return;
    }
    const P = T3.poste;
    if (Math.hypot(S.cam.x - P.x, S.cam.z - 0.45) > 1.6) {
      S.focus.mode = null;
      updateFocusBar();
      allerVers(P.x, 0.45);
      S.arrivee = () => sAsseoirAuPoste(connecter);
      return;
    }
    S.autoTarget = null;
    S.path = [];
    enterFocus("poste", P);
    S.focus.apres = connecter ? brancher : null;
  }
  function sAsseoirCouchette() {
    S.autoTarget = null;
    S.path = [];
    enterFocus("couchette", { x: 30.55, z: 5.12, eyeY: 1.44, yaw: Math.PI, pitch: 0 });
  }
  function sAsseoirTabouretPlanque(apres) {
    const P = { x: PQ_TABOURET.x + 0.03, z: PQ_TABOURET.z, eyeY: 1.72, yaw: Math.PI / 2, pitch: -0.18 };
    const plonger = () => {
      if (!apres) return;
      startCamLerp({ x: P.x + 0.2, z: P.z, eyeY: 1.66, yaw: Math.PI / 2, pitch: -0.22 }, 0.34);
      S.focus.apres = () => {
        S.cam.x = P.x;
        S.cam.eyeY = P.eyeY;
        S.cam.pitch = P.pitch;
        apres();
      };
    };
    if (S.focus.mode === "tabouret" && !S.focus.lerp) {
      if (apres) plonger();
      return;
    }
    if (!dansPlanque(S.cam.x, S.cam.z) || Math.hypot(S.cam.x - 30.35, S.cam.z - PQ_TABOURET.z) > 2.2) {
      S.focus.mode = null;
      updateFocusBar();
      allerVers(30.35, PQ_TABOURET.z);
      S.arrivee = () => sAsseoirTabouretPlanque(apres);
      return;
    }
    S.autoTarget = null;
    S.path = [];
    enterFocus("tabouret", P);
    if (apres) {
      S.focus.queue = [{ x: P.x + 0.2, z: P.z, eyeY: 1.66, yaw: Math.PI / 2, pitch: -0.22, dur: 0.34 }];
      S.focus.apres = () => {
        S.cam.x = P.x;
        S.cam.eyeY = P.eyeY;
        S.cam.pitch = P.pitch;
        apres();
      };
    }
  }
  function clicTablette() {
    const api = S.pq.api;
    if (!api) return;
    const st = api.tabletteEtat ? api.tabletteEtat() : { allumee: false };
    if (!st.allumee) {
      if (api.allumerTablette) api.allumerTablette();
      if (api.lumieres) S.pq.lum = api.lumieres();
      updateFocusBar();
      return;
    }
    sAsseoirTabouretPlanque(() => {
      if (S.pq.api && S.pq.api.ouvrirTablette) S.pq.api.ouvrirTablette();
    });
  }
  function majSonTablette() {
    const pq = S.pq, api = pq.api;
    if (!api || !api.tabletteEtat) return;
    const st = api.tabletteEtat();
    const change = st.allumee !== pq.tabOnAvant || st.enLecture !== pq.tabLecture;
    pq.tabOnAvant = st.allumee;
    pq.tabLecture = st.enLecture;
    if (change) updateFocusBar();
    if (!st.allumee || !api.volumeTablette) {
      pq.tabVol = void 0;
      return;
    }
    let vol = 100;
    if (!st.ouverte) {
      if (dansPlanque(S.cam.x, S.cam.z)) {
        const d = Math.hypot(S.cam.x - 31.75, S.cam.z - PQ_TABOURET.z);
        if (d <= 1.05) vol = 100;
        else {
          const k = Math.max(0, 1 - (d - 1.05) / 3.85);
          vol = 10 + 90 * k * k;
        }
      } else if (S.porteP <= 0.04) {
        vol = 0;
      } else {
        const dPorte = Math.hypot(S.cam.x - 28.06, S.cam.z - 4.62);
        const base = dPorte < 4.8 ? Math.max(0, 9.5 * Math.pow(1 - dPorte / 4.8, 1.8)) : 0;
        vol = base * S.porteP * S.porteP;
      }
    }
    vol = Math.round(Math.max(0, Math.min(100, vol)));
    const now = performance.now();
    const basculeZero = vol === 0 !== (pq.tabVol === 0);
    if (pq.tabVol === void 0 || basculeZero || Math.abs(vol - pq.tabVol) >= 2 && (!pq.tabVolT || now - pq.tabVolT > 120)) {
      pq.tabVol = vol;
      pq.tabVolT = now;
      api.volumeTablette(vol);
    }
  }
  function homographieCSS(W, H, pts) {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = pts;
    const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
    const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    const det = dx1 * dy2 - dx2 * dy1;
    if (Math.abs(det) < 1e-4) return null;
    const g = (dx3 * dy2 - dx2 * dy3) / det;
    const h = (dx1 * dy3 - dx3 * dy1) / det;
    const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = x0;
    const d = y1 - y0 + g * y1, e = y3 - y0 + h * y3, f = y0;
    const n = (v) => Math.abs(v) < 1e-9 ? 0 : +v.toFixed(7);
    return `matrix3d(${n(a / W)},${n(d / W)},0,${n(g / W)},${n(b / H)},${n(e / H)},0,${n(h / H)},0,0,1,0,${n(c)},${n(f)},0,1)`;
  }
  function decoupePorteSalon(m, W, Hh) {
    if (S.roomId !== "CA-4" && S.roomId !== "PLANQUE") return null;
    if (S.porteP <= 0.04 && S.cam.z < 4.67) return null;
    if (S.cam.z < -0.25) {
      const at = (zz) => S.cam.x + (28.06 - S.cam.x) * ((zz - S.cam.z) / (4.5 - S.cam.z));
      const a = at(-1), b = at(-2.93);
      if (a > 28 && a < 32.4 || S.cam.z < -2.68 && b > 28.9 && b < 31.5) return null;
    }
    let clip = null;
    const croiser = (rect) => {
      const poly = projeterPoly(m, rect, W, Hh);
      if (poly.length < 3) {
        clip = [];
        return false;
      }
      clip = clip ? couperPoly(clip, poly) : poly;
      return clip.length >= 3;
    };
    if (S.cam.z < 4.704) {
      const bC = 24 / PQ.K;
      if (!croiser([[PQ.px0 + bC, 0, 4.708], [PQ.px1 - bC, 0, 4.708], [PQ.px1 - bC, 2.298 - bC, 4.708], [PQ.px0 + bC, 2.298 - bC, 4.708]])) return null;
    }
    if (S.porteP < 0.99) {
      const zV = 4.667 - Math.min(1, S.porteP / 0.3) * (58 / PQ.K);
      const vx0 = Math.max(PQ.px0, 28.58 - Math.max(0, (S.porteP - 0.3) / 0.7) * (335 / PQ.K));
      if (S.cam.z < zV - 4e-3) {
        if (vx0 >= PQ.px1 - 0.01) return null;
        if (!croiser([[vx0, 0, zV], [PQ.px1, 0, zV], [PQ.px1, 2.22, zV], [vx0, 2.22, zV]])) return null;
      }
    }
    if (S.cam.z < PQ.z0 - 4e-3) {
      if (!croiser([[PQ.px0, 0, PQ.z0], [PQ.px1, 0, PQ.z0], [PQ.px1, PQ.ph, PQ.z0], [PQ.px0, PQ.ph, PQ.z0]])) return null;
    }
    if (S.cam.z < 4.236) {
      const ox0 = Math.max(PQ.px0, PQ.px1 - PQ.glisse * S.porteP);
      if (ox0 >= PQ.px1 - 0.01) return null;
      if (!croiser([[ox0, 0, 4.24], [PQ.px1, 0, 4.24], [PQ.px1, PQ.ph, 4.24], [ox0, PQ.ph, 4.24]])) return null;
    }
    if (S.cam.z < 3.94) {
      const xEt = 28.54 - PQ.glisse * S.porteP;
      if (!croiser([[xEt, 0, 3.95], [PQ.px1 + 1.5, 0, 3.95], [PQ.px1 + 1.5, PQ.ph, 3.95], [xEt, PQ.ph, 3.95]])) return null;
    }
    return clip && clip.length >= 3 ? clip : null;
  }
  function majProjectionTablette3D(m, W, Hh, modale, anime) {
    const pq = S.pq, api = pq.api;
    if (!api || !api.projeterTablette3D) return { active: false, clip: null };
    const st = api.tabletteEtat ? api.tabletteEtat() : null;
    if (!st || !st.allumee || !(st.vivante != null ? st.vivante : st.aVideo) || st.ouverte || modale || anime || !pq.tabCoins) {
      api.projeterTablette3D(null);
      return { active: false, clip: null };
    }
    const dedansNet = S.cam.z >= 4.712 && S.cam.x > PQ.x0 - 0.3 && S.cam.x < PQ.x1 + 0.3;
    let clip = null;
    if (!dedansNet) {
      clip = decoupePorteSalon(m, W, Hh);
      if (!clip) {
        api.projeterTablette3D(null);
        return { active: false, clip: null };
      }
    }
    const pts = [];
    for (const [X, Y, Z] of pq.tabCoins) {
      const x = m[0] * X + m[4] * Y + m[8] * Z + m[12];
      const y = m[1] * X + m[5] * Y + m[9] * Z + m[13];
      const w = m[3] * X + m[7] * Y + m[11] * Z + m[15];
      if (w < 0.12) {
        api.projeterTablette3D(null);
        return { active: false, clip: null };
      }
      pts.push([(x / w * 0.5 + 0.5) * W, (1 - (y / w * 0.5 + 0.5)) * Hh]);
    }
    const aire = (pts[1][0] - pts[0][0]) * (pts[3][1] - pts[0][1]) - (pts[1][1] - pts[0][1]) * (pts[3][0] - pts[0][0]);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    if (aire < 80 || Math.max(...xs) < 0 || Math.min(...xs) > W || Math.max(...ys) < 0 || Math.min(...ys) > Hh) {
      api.projeterTablette3D(null);
      return { active: false, clip: null };
    }
    if (clip) {
      const vis = couperPoly(pts, clip);
      let aVis = 0;
      for (let i = 0; i < vis.length; i++) {
        const a = vis[i], b = vis[(i + 1) % vis.length];
        aVis += a[0] * b[1] - b[0] * a[1];
      }
      if (vis.length < 3 || Math.abs(aVis) * 0.5 < 16) {
        api.projeterTablette3D(null);
        return { active: false, clip: null };
      }
    }
    const dy = decalageTel();
    if (dy) {
      for (const p of pts) p[1] += dy;
      if (clip) clip = clip.map(([x, y]) => [x, y + dy]);
    }
    const mat = homographieCSS(640, 396, pts);
    const active = !!(mat && api.projeterTablette3D(mat));
    return { active, clip };
  }
  function creerPlanque() {
    const f = document.createElement("iframe");
    f.className = "v3d-planque";
    f.title = "La planque de Sora";
    f.setAttribute("tabindex", "-1");
    f.addEventListener("load", () => {
      try {
        S.pq.api = f.contentWindow.PlanqueVR || null;
        if (PQ_NEUVE) {
          S.pq.caches = {};
          f.contentWindow.__rectObjet = rectObjetPQ;
          f.contentWindow.__cacherObjet = (id, c) => {
            S.pq.caches[id] = c;
          };
        }
      } catch (e) {
        S.pq.api = null;
      }
    });
    f.src = PQ_NEUVE ? "planque/index.html?vr&neuve&v=ce58d37b5d" : "planque/index.html?vr&v=ce58d37b5d";
    el("v3d-canvas").after(f);
    S.pq.frame = f;
  }
  function projeterPoly(m, pts, W, Hh) {
    const EPS = 4e-3;
    const h = pts.map(([x, y, z]) => [
      m[0] * x + m[4] * y + m[8] * z + m[12],
      m[1] * x + m[5] * y + m[9] * z + m[13],
      m[3] * x + m[7] * y + m[11] * z + m[15]
    ]);
    const vus = [];
    for (let i = 0; i < h.length; i++) {
      const p = h[i], q = h[(i + 1) % h.length], pin = p[2] >= EPS, qin = q[2] >= EPS;
      if (pin) vus.push(p);
      if (pin !== qin) {
        const t = (EPS - p[2]) / (q[2] - p[2]);
        vus.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]), EPS]);
      }
    }
    if (vus.length < 3) return [];
    const ecran = vus.map(([cx, cy, cw]) => [(cx / cw + 1) / 2 * W, (1 - cy / cw) / 2 * Hh]);
    return couperPoly(ecran, [[-W, -Hh], [2 * W, -Hh], [2 * W, 2 * Hh], [-W, 2 * Hh]]);
  }
  function couperPoly(sujet, coupe) {
    let out = sujet;
    const aire = coupe.reduce((a, p, i) => {
      const q = coupe[(i + 1) % coupe.length];
      return a + p[0] * q[1] - q[0] * p[1];
    }, 0);
    const sens = aire > 0 ? 1 : -1;
    for (let i = 0; i < coupe.length && out.length; i++) {
      const a = coupe[i], b = coupe[(i + 1) % coupe.length], inp = out;
      const dedans = (p) => sens * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) >= 0;
      const inter = (p, q) => {
        const x1 = p[0], y1 = p[1], x2 = q[0], y2 = q[1], x3 = a[0], y3 = a[1], x4 = b[0], y4 = b[1];
        const d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4) || 1e-9;
        const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d;
        return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)];
      };
      out = [];
      for (let j = 0; j < inp.length; j++) {
        const p = inp[j], q = inp[(j + 1) % inp.length], pi = dedans(p), qi = dedans(q);
        if (pi) {
          out.push(p);
          if (!qi) out.push(inter(p, q));
        } else if (qi) out.push(inter(p, q));
      }
    }
    return out;
  }
  function dansPoly(x, y, poly) {
    if (!poly || poly.length < 3) return false;
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function majPlanque(m, W, Hh, cy) {
    const pq = S.pq;
    const soraOn = !!(window.VaisseauApp && window.VaisseauApp.soraEveillee());
    const ouverte = soraOn && planqueOuverte();
    if (ouverte && !pq.frame && (S.roomId === "CA-4" || S.roomId === "PLANQUE")) creerPlanque();
    if (PQ_NEUVE) {
      pq.pv = m;
      const modale2 = planqueModale();
      const scene2 = el("v3d-stage");
      if (scene2 && scene2.classList.contains("pq-modale") !== modale2) scene2.classList.toggle("pq-modale", modale2);
      pq.mode = null;
      if (pq.api && pq.api.lumieres) pq.lum = pq.api.lumieres();
      majSonTablette();
      majNuitPQ();
      rendreLeClavier(modale2);
      if (!pq.frame) return;
      const f2 = pq.frame.style;
      const anime = !!(pq.api && pq.api.anime && pq.api.anime());
      const projTab = majProjectionTablette3D(m, W, Hh, modale2, anime);
      const vis2 = modale2 || anime || projTab.active ? "visible" : "hidden";
      if (f2.visibility !== vis2) f2.visibility = vis2;
      const cp2 = projTab.active && projTab.clip && !modale2 ? `polygon(${projTab.clip.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})` : "none";
      if (f2.clipPath !== cp2) f2.clipPath = cp2;
      const pe2 = modale2 ? "auto" : "none";
      if (f2.pointerEvents !== pe2) f2.pointerEvents = pe2;
      return;
    }
    let mode = null, clip = null;
    if (ouverte && pq.api) {
      if (dansPlanque(S.cam.x, S.cam.z)) mode = "dedans";
      else if (S.porteP > 0.01 && S.roomId === "CA-4") {
        let cache = false;
        if (S.cam.z < -0.25) {
          const at = (zz) => S.cam.x + (28.06 - S.cam.x) * ((zz - S.cam.z) / (4.5 - S.cam.z));
          const a = at(-1), b = at(-2.93);
          cache = a > 28 && a < 32.4 || S.cam.z < -2.68 && b > 28.9 && b < 31.5;
        }
        if (!cache) {
          const loin = projeterPoly(m, [[PQ.px0, 0, PQ.z0], [PQ.px1, 0, PQ.z0], [PQ.px1, PQ.ph, PQ.z0], [PQ.px0, PQ.ph, PQ.z0]], W, Hh);
          if (loin.length >= 3) {
            clip = loin;
            if (S.cam.z < 4.215) {
              const ox0 = Math.max(PQ.px0, PQ.px1 - PQ.glisse * S.porteP);
              const pres = projeterPoly(m, [[ox0, 0, 4.24], [PQ.px1, 0, 4.24], [PQ.px1, PQ.ph, 4.24], [ox0, PQ.ph, 4.24]], W, Hh);
              clip = pres.length >= 3 ? couperPoly(loin, pres) : [];
            }
            if (clip.length >= 3) mode = "porte";
          }
        }
      }
    }
    const modale = planqueModale();
    if (pq.api && pq.api.lumieres) pq.lum = pq.api.lumieres();
    majSonTablette();
    rendreLeClavier(modale);
    const scene = el("v3d-stage");
    if (scene && scene.classList.contains("pq-modale") !== modale) scene.classList.toggle("pq-modale", modale);
    pq.mode = mode;
    pq.clip = clip;
    if (!pq.frame) return;
    const f = pq.frame.style;
    const vis = mode || modale ? "visible" : "hidden";
    if (f.visibility !== vis) f.visibility = vis;
    const cp = mode === "porte" && !modale ? `polygon(${clip.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})` : "none";
    if (f.clipPath !== cp) f.clipPath = cp;
    const pe = modale ? "auto" : "none";
    if (f.pointerEvents !== pe) f.pointerEvents = pe;
    if (mode && pq.api) {
      pq.api.poser({
        x: (PQ.OX - S.cam.x) * PQ.K,
        z: (PQ.OZ - S.cam.z) * PQ.K,
        y: (cy - EYE_H) * PQ.K,
        yaw: (S.cam.yaw - Math.PI) * 180 / Math.PI,
        pitch: S.cam.pitch * 180 / Math.PI,
        fov: S.cam.fov
      });
      pq.api.porte(S.porteP);
    }
  }
  function uploadPQ(b, o) {
    const gl = S.gl;
    const vArr = new Float32Array(b.v), lArr = new Float32Array(b.lines);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, vArr, o.dynamique ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    let lbo = null;
    const lineCount = lArr.length / 7;
    if (lineCount > 0) {
      lbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, lbo);
      gl.bufferData(gl.ARRAY_BUFFER, lArr, o.dynamique ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    }
    const item = {
      vbo,
      vertCount: vArr.length / 12,
      lbo,
      lineCount,
      tex: o.tex || null,
      texMix: o.tex ? 1 : 0,
      emissive: o.emissive || 0,
      alpha: o.alpha != null ? o.alpha : 1,
      fog: true,
      id: o.id || null,
      kind: o.kind || "pq",
      depthWrite: o.depthWrite !== false,
      texAlpha: o.texAlpha ? 1 : 0
    };
    S.scene.draws.push(item);
    return item;
  }
  function texPQ(im, petit) {
    const gl = S.gl;
    let src = im;
    if (petit && Math.max(im.width, im.height) > 1400) {
      const k = 1400 / Math.max(im.width, im.height), c = document.createElement("canvas");
      c.width = Math.round(im.width * k);
      c.height = Math.round(im.height * k);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      src = c;
    }
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const an = gl.getExtension("EXT_texture_filter_anisotropic");
    if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    return t;
  }
  const PQ_LUMIERES = ["lampe", "lampe-bureau", "veilleuse"];
  const PQ_ETAT_LUM = { lampe: "eteinte", "lampe-bureau": "lb-off", veilleuse: "vl-off" };
  async function chargerPlanque3D() {
    let data;
    try {
      data = await (await fetch(`planque/3d/planque3d.json?v=${PQ3D_V}`)).json();
    } catch (e) {
      return;
    }
    const petit = Math.min(screen.width, screen.height) < 900 || /Mobi|Android/i.test(navigator.userAgent);
    const charger = (nom) => new Promise((ok) => {
      const im = new Image();
      im.onload = () => ok(im);
      im.onerror = () => ok(null);
      im.src = `planque/3d/${nom}?v=${PQ3D_V}`;
    });
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const norm = (a) => {
      const l = Math.hypot(a[0], a[1], a[2]) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    };
    const lib = data.libelles || {};
    await Promise.all(data.quads.map(async (q) => {
      q._im = await charger(q.img);
      for (const [et, nom] of Object.entries(q.variantes || {})) (q._var || (q._var = {}))[et] = await charger(nom);
    }));
    const hits = S.scene.hitboxes;
    const zone = (objet, q, uv, n, epais) => {
      const [BL, , TR, TL] = q.coins;
      const P = (u, v) => [0, 1, 2].map((k) => TL[k] + (TR[k] - TL[k]) * u + (BL[k] - TL[k]) * v);
      const pts = [P(uv[0], uv[1]), P(uv[2], uv[1]), P(uv[2], uv[3]), P(uv[0], uv[3])];
      const aire = (uv[2] - uv[0]) * (uv[3] - uv[1]);
      const e = epais != null ? epais : 0.02 + 0.06 * (1 - Math.min(1, aire / 0.3));
      const tous = [...pts, ...pts.map((p) => p.map((c, k) => c + n[k] * e)), ...pts.map((p) => p.map((c, k) => c - n[k] * 5e-3))];
      const min = [0, 1, 2].map((k) => Math.min(...tous.map((p) => p[k])));
      const max = [0, 1, 2].map((k) => Math.max(...tous.map((p) => p[k])));
      return { id: "pq:" + objet, room: "PLANQUE", label: lib[objet] || objet, min, max, pq: objet, pqCoins: pts.map((p) => p.map((c, k) => c + n[k] * 0.012)) };
    };
    const plein = (q) => !!(q.opaque || q.mur || /face3d/.test(q.classe)) && !/lb-halo/.test(q.classe);
    const ordre = data.quads.slice().sort((a, b) => (plein(b) ? 1 : 0) - (plein(a) ? 1 : 0));
    for (const q of ordre) {
      if (!q._im) continue;
      if (q.id === "f-sol") q.coins = q.coins.map((p) => [p[0], p[1] + 4e-3, p[2]]);
      const [BL, BR, TR, TL] = q.coins;
      const n = norm(cross(sub(BR, BL), sub(TL, BL)));
      const b = makeBuilder();
      addQuad(b, BL, BR, TR, TL, n, rgba("#ffffff"), { uv: [[0, 1], [1, 1], [1, 0], [0, 0]], edges: !!q.opaque && !q.mur });
      const tex = texPQ(q._im, petit);
      const kind = /porte-vantail/.test(q.classe) ? "pqVantail" : q.objet === "cahier" || q.objet === "cahier2" ? "pqLivre" : "pq";
      const d = uploadPQ(b, { tex, emissive: 0.86, id: q.objet ? "pq:" + q.objet : null, kind, alpha: plein(q) ? 1 : 0.985, depthWrite: plein(q), texAlpha: true });
      d.pqObjet = q.objet;
      d.pqCoins = q.coins;
      if (q._var) {
        const et = Object.keys(q._var)[0];
        if (q._var[et]) d.pqVar = { etat: et, on: tex, off: texPQ(q._var[et], petit) };
      }
      for (const z of q.zones || []) hits.push(zone(z.objet, q, z.uv, n));
      if (q.objet) {
        const m = q.marge || 0, W = q.w + 2 * m, Hh = q.h + 2 * m;
        const h = zone(q.objet, q, [m / W, m / Hh, 1 - m / W, 1 - m / Hh], n, 0.05);
        h.pqObjetMaillage = true;
        hits.push(h);
      }
      if (/tablette-lea/.test(q.classe)) {
        const m = q.marge || 0, Wq = q.w + 2 * m, Hq = q.h + 2 * m;
        const u0 = (m + 10.5) / Wq, u1 = (m + q.w - 10.5) / Wq;
        const v0 = (m + 10.5) / Hq, v1 = (m + q.h - 10.5) / Hq;
        const P3 = (u, v) => [0, 1, 2].map((k) => TL[k] + (TR[k] - TL[k]) * u + (BL[k] - TL[k]) * v + n[k] * 4e-3);
        S.pq.tabCoins = [P3(u0, v0), P3(u1, v0), P3(u1, v1), P3(u0, v1)];
      }
    }
    for (const v of data.volumes || []) {
      const pts = v.quads.flatMap((i) => data.quads[i].coins);
      const min = [0, 1, 2].map((k) => Math.min(...pts.map((p) => p[k])) - 0.02);
      const max = [0, 1, 2].map((k) => Math.max(...pts.map((p) => p[k])) + 0.02);
      hits.push({ id: "pq:" + v.objet, room: "PLANQUE", label: lib[v.objet] || v.objet, min, max, pq: v.objet, pqVolume: true });
    }
    const bs = makeBuilder();
    const jaune = rgba("#ffd36a", 0.16);
    addQuad(bs, [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 1], jaune, { edges: true, edgeCol: rgba("#ffd36a", 1) });
    S.pq.survolMesh = uploadPQ(bs, { emissive: 1, kind: "pqSurvol", alpha: 0.5, depthWrite: false, dynamique: true });
    S.pq.neuve = true;
  }
  function majSurvolPQ(h) {
    const m = S.pq.survolMesh;
    if (!m) return;
    const cle = h && h.pqCoins && !h.pqObjetMaillage ? h.id + h.min.join() : null;
    if (cle === S.pq.survolCle) return;
    S.pq.survolCle = cle;
    if (!cle) return;
    const [a, b, c, d] = h.pqCoins, n = [0, 0, 1], col = rgba("#ffd36a", 0.16), ec = rgba("#ffd36a", 1);
    const bb = makeBuilder();
    addQuad(bb, d, c, b, a, n, col);
    for (const [p, q] of [[a, b], [b, c], [c, d], [d, a]]) pushEdge(bb, p, q, ec);
    const gl = S.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, m.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(bb.v), gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.lbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(bb.lines), gl.DYNAMIC_DRAW);
  }
  function voirPlanque3D() {
    return PQ_NEUVE && !!S.pq.neuve && soraOnEarly() && planqueOuverte() && (dansPlanque(S.cam.x, S.cam.z) || S.porteP > 0.3 && S.roomId === "CA-4");
  }
  function actionPlanque(id) {
    if (id === "porte") return basculerPorte();
    if (id === "couchette") return sAsseoirCouchette();
    if (id === "tablette") return clicTablette();
    const api = S.pq.api;
    if (!api) return;
    if (id.startsWith("groupe:")) return api.ouvrirGroupe(id.slice(7));
    if (PQ_LUMIERES.includes(id)) return api.basculerLumiere(id);
    api.ouvrir(id);
  }
  function decalageTel() {
    return window.TEL && window.TEL.actif ? el("v3d-canvas").getBoundingClientRect().top : 0;
  }
  function rectObjetPQ(id) {
    const d = S.scene && S.scene.draws.find((x) => x.pqObjet === id && x.pqCoins);
    const m = S.pq.pv, cv = el("v3d-canvas");
    if (!d || !m || !cv) return null;
    const W = cv.clientWidth, Hh = cv.clientHeight, pts = [];
    const dxT = d.kind === "pqTiroir" && d.tiroirIdx != null ? -S.tiroirs[d.tiroirIdx] * PQ_TIROIR_COURSE : 0;
    for (const [X0, Y, Z] of d.pqCoins) {
      const X = X0 + dxT;
      const x = m[0] * X + m[4] * Y + m[8] * Z + m[12], y = m[1] * X + m[5] * Y + m[9] * Z + m[13], w = m[3] * X + m[7] * Y + m[11] * Z + m[15];
      if (w < 0.05) return null;
      pts.push([(x / w * 0.5 + 0.5) * W, (1 - (y / w * 0.5 + 0.5)) * Hh]);
    }
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const left = Math.min(...xs), top = Math.min(...ys);
    const dy = decalageTel();
    return { left, top: top + dy, width: Math.max(...xs) - left, height: Math.max(...ys) - top, right: Math.max(...xs), bottom: Math.max(...ys) + dy };
  }
  function rendreLeClavier(modale) {
    const pq = S.pq;
    if (pq.modaleAvant && !modale) {
      try {
        const a = document.activeElement;
        if (a && a.tagName === "IFRAME") a.blur();
        window.focus();
        const cv = el("v3d-canvas");
        if (cv) {
          if (!cv.hasAttribute("tabindex")) cv.setAttribute("tabindex", "-1");
          cv.focus({ preventScroll: true });
        }
      } catch (e) {
      }
    }
    if (pq.modaleAvant !== modale) {
      document.documentElement.classList.toggle("pq-ouverte", modale);
      if (pq.api && pq.api.modaleChange) pq.api.modaleChange(modale);
    }
    pq.modaleAvant = modale;
  }
  function majNuitPQ() {
    let n = el("v3d-nuit");
    const stage = el("v3d-stage");
    if (!n && stage) {
      n = document.createElement("div");
      n.id = "v3d-nuit";
      n.style.cssText = "position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;z-index:2;background:radial-gradient(circle var(--r,0px) at var(--x,50%) var(--y,50%),transparent 0 60%,#000d 100%)";
      el("v3d-canvas").after(n);
    }
    if (!n) return;
    const L = S.pq.lum || {}, dedans = dansPlanque(S.cam.x, S.cam.z);
    let op = 0, r = 0;
    if (dedans && L.eteinte) {
      if (!L["lb-off"]) op = 0.5;
      else if (!L["vl-off"]) op = 0.78;
      else {
        op = 1;
        r = 240;
      }
    }
    if (n.style.opacity !== String(op)) n.style.opacity = op;
    n.style.setProperty("--r", r + "px");
    majLueursPQ(n, op);
    if (S.pointer && S.pointer.active) {
      const rc = n.getBoundingClientRect();
      n.style.setProperty("--x", S.pointer.x - rc.left + "px");
      n.style.setProperty("--y", S.pointer.y - rc.top + "px");
    }
  }
  function rectEcranPQ(pts) {
    const m = S.pq.pv, cv = el("v3d-canvas");
    if (!m || !cv) return null;
    const W = cv.clientWidth, Hh = cv.clientHeight;
    const poly = projeterPoly(m, pts, W, Hh);
    if (poly.length < 3) return null;
    const xs = poly.map((q) => q[0]), ys = poly.map((q) => q[1]);
    const x0 = Math.max(-W, Math.min(...xs)), x1 = Math.min(2 * W, Math.max(...xs));
    const y0 = Math.max(-Hh, Math.min(...ys)), y1 = Math.min(2 * Hh, Math.max(...ys));
    if (x1 < -W * 0.2 || x0 > W * 1.2 || y1 < -Hh * 0.2 || y0 > Hh * 1.2) return null;
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
  }
  function majLueursPQ(n, op) {
    let g = el("v3d-lueurs");
    if (!g) {
      g = document.createElement("div");
      g.id = "v3d-lueurs";
      g.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:2;mix-blend-mode:screen;transition:opacity .6s;opacity:0";
      n.before(g);
    }
    const sources = [];
    if (op > 0) {
      const porte = Math.max(0, Math.min(1, (S.porteP - 0.15) / 0.6));
      if (porte > 0.02) {
        const o = rectEcranPQ([[PQ.px0, 0, PQ.z0], [PQ.px1, 0, PQ.z0], [PQ.px1, PQ.ph, PQ.z0], [PQ.px0, PQ.ph, PQ.z0]]);
        if (o) sources.push({ x: o.cx, y: o.cy, rx: o.w * 1.15, ry: o.h * 0.8, k: porte, c: "150,195,245", f: 0.6 });
        const sol = rectEcranPQ([[PQ.px0 - 0.25, 0, PQ.z0 + 0.1], [PQ.px1 + 0.25, 0, PQ.z0 + 0.1], [PQ.px1 + 0.8, 0, PQ.z0 + 2.1], [PQ.px0 - 0.8, 0, PQ.z0 + 2.1]]);
        if (sol) sources.push({ x: sol.cx, y: sol.cy, rx: sol.w * 0.7, ry: Math.max(sol.h * 0.85, 20), k: porte * 0.9, c: "130,175,230", f: 0.45 });
      }
      const L = S.pq.lum || {};
      const d = L["tab-on"] && S.scene && S.scene.draws.find((x) => x.pqObjet === "tablette" && x.pqCoins);
      if (d) {
        const t = rectEcranPQ(d.pqCoins);
        if (t) {
          const R = Math.max(t.w, t.h);
          sources.push({ x: t.cx, y: t.cy, rx: R * 1.6, ry: R * 1.2, k: 1, c: "175,205,255", f: 0.62 });
        }
      }
    }
    const f = (v) => v.toFixed(0);
    const masque = sources.map((s) => `radial-gradient(${f(s.rx)}px ${f(s.ry)}px at ${f(s.x)}px ${f(s.y)}px,rgba(0,0,0,${(1 - 0.92 * s.k).toFixed(2)}) 0,rgba(0,0,0,${(1 - 0.55 * s.k).toFixed(2)}) 45%,#000 100%)`).join(",");
    const lueur = sources.map((s) => `radial-gradient(${f(s.rx)}px ${f(s.ry)}px at ${f(s.x)}px ${f(s.y)}px,rgba(${s.c},${(s.f * s.k).toFixed(2)}) 0,rgba(${s.c},${(s.f * s.k * 0.35).toFixed(2)}) 45%,transparent 100%)`).join(",");
    const cle = masque + "|" + op;
    if (g.dataset.cle === cle) return;
    g.dataset.cle = cle;
    n.style.webkitMaskImage = n.style.maskImage = masque || "none";
    n.style.webkitMaskComposite = "source-in";
    n.style.maskComposite = "intersect";
    g.style.background = lueur || "none";
    g.style.opacity = sources.length ? "1" : "0";
  }
  function enterFocus(mode, target) {
    S.focus.mode = mode;
    S.focus.apres = null;
    S.focus.queue = [];
    startCamLerp(target, 0.52);
    updateFocusBar();
  }
  function cellulesCarte() {
    return S.scene.hitboxes.filter((h) => h.carte);
  }
  function voirCarte(h) {
    const P = CARTE.P, cv = el("v3d-canvas"), t = Math.tan(FOV_BASE / 2), asp = cv.clientWidth / Math.max(1, cv.clientHeight);
    S.carteSalle = h ? h.carte : null;
    const c = h && h.carte, w = c ? c.w : P.L, ht = c ? c.ht : P.H;
    const d = Math.max(ht / 2 / (t * (c ? 0.86 : 0.9)), w / 2 / (t * asp * 0.94));
    const x = c ? P.x1 - c.u - c.w / 2 : Math.max(-4, Math.min(4, d > 6.6 ? S.cam.x : 0));
    S.cam.targetFov = FOV_BASE;
    S.zoomAnchor = null;
    enterFocus("carte", { x, z: Math.max(-3, P.z - d), eyeY: P.y1 - (c ? c.v + c.ht / 2 : P.H / 2), yaw: Math.PI, pitch: 0 });
    S.focus.lerp.dur = 0.75;
  }
  function tournerCarte(pas) {
    const L = cellulesCarte(), i = L.findIndex((h) => S.carteSalle && h.carte.id === S.carteSalle.id);
    voirCarte(L[(i + pas + L.length) % L.length]);
  }
  function exitFocus(standBack = true) {
    const wasMode = S.focus.mode;
    S.focus.mode = null;
    S.cam.targetFov = FOV_BASE;
    updateFocusBar();
    if (standBack && wasMode === "canape") {
      startCamLerp({ x: S.cam.x, z: -2.16, eyeY: EYE_H, yaw: 0, pitch: 0.02 }, 0.55);
    } else if (standBack && wasMode === "poste") {
      startCamLerp({ x: T3.poste.x, z: 0.4, eyeY: EYE_H, yaw: S.cam.yaw, pitch: 0.02 }, 0.45);
    } else if (standBack && wasMode === "couchette") {
      startCamLerp({ x: 30.55, z: 6, eyeY: EYE_H, yaw: S.cam.yaw, pitch: 0.02 }, 0.5);
    } else if (standBack && wasMode === "tabouret") {
      startCamLerp({ x: PQ_TABOURET.x - PQ_TABOURET.r - PLAYER_R - 0.08, z: PQ_TABOURET.z, eyeY: EYE_H, yaw: S.cam.yaw, pitch: 0.02 }, 0.45);
    } else if (standBack && wasMode === "carte") {
      S.carteSalle = null;
      startCamLerp({ x: S.cam.x, z: Math.min(1.4, S.cam.z), eyeY: EYE_H, yaw: S.cam.yaw, pitch: 0.04 }, 0.5);
    } else if (S.cam.eyeY !== EYE_H) {
      startCamLerp({ x: S.cam.x, z: S.cam.z, eyeY: EYE_H, yaw: S.cam.yaw, pitch: S.cam.pitch }, 0.3);
    }
  }
  function redrawEcran(force = false) {
    if (!S.gl || !S.tex || !S.tex.ecranDyn) return;
    if (!force && S.time < S.ecranNextDraw) return;
    S.ecranNextDraw = S.time + (S.ecranWake > 0 ? 0.06 : 0.35);
    const { cv, ctx, tex } = S.tex.ecranDyn;
    const w = cv.width, h = cv.height;
    const et = window.VaisseauApp ? window.VaisseauApp.etat() : null;
    const targetE = et ? et.energie : 5;
    const awake = S.ecranWake > 0;
    ctx.fillStyle = awake ? "#07182a" : "#040b14";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = awake ? "#22d3ee" : "#1e3a52";
    ctx.lineWidth = awake ? 6 : 4;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.textAlign = "center";
    if (!awake) {
      const pulse = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(S.time * 2.2));
      ctx.fillStyle = `rgba(34, 211, 238, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(w / 2, 74, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 20px Segoe UI, sans-serif";
      ctx.fillText("ÉCRAN EN VEILLE", w / 2, 134);
      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 15px Segoe UI, sans-serif";
      ctx.fillText("TOUCHER POUR RÉVEILLER", w / 2, 184);
    } else {
      const prog = Math.min(1, S.ecranAnim / 0.75);
      const shownE = 3 + (targetE - 3) * prog;
      const pcStr = `${shownE.toFixed(targetE % 1 ? 1 : 0).replace(".", ",")} %`;
      ctx.fillStyle = "#67e8f9";
      ctx.font = "bold 20px Segoe UI, sans-serif";
      ctx.fillText("ÉNERGIE VAISSEAU", w / 2, 40);
      ctx.fillStyle = "#f97316";
      ctx.font = "900 60px Segoe UI, sans-serif";
      ctx.fillText(pcStr, w / 2, 108);
      ctx.fillStyle = "#162638";
      ctx.fillRect(26, 128, w - 52, 24);
      ctx.fillStyle = "#22d3ee";
      ctx.fillRect(30, 132, Math.max(14, (w - 60) * shownE / 100), 16);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 28; x <= w - 28; x += 6) {
        const y = 186 + Math.sin(x * 0.08 + S.time * 7) * 9 * Math.sin(x / w * Math.PI);
        if (x === 28) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.fillText("ACTIF · RECLIQUER POUR INFOS", w / 2, 232);
    }
    S.gl.bindTexture(S.gl.TEXTURE_2D, tex);
    S.gl.pixelStorei(S.gl.UNPACK_FLIP_Y_WEBGL, false);
    S.gl.texImage2D(S.gl.TEXTURE_2D, 0, S.gl.RGBA, S.gl.RGBA, S.gl.UNSIGNED_BYTE, cv);
  }
  function majEtagere() {
    const et = window.VaisseauApp ? window.VaisseauApp.etat() : null;
    if (!et || !S.tex || !S.tex.etagereDyn) return;
    const E = ETAGERE, projets = (et.projets || []).slice(0, E.cases.length);
    const a = (p) => !p.objet || !!(window.Inventaire && window.Inventaire.possede(p.objet));
    const sig = projets.map((p) => p.id + (a(p) ? "+" : "-")).join(",");
    if (sig === S.etagereSig) return;
    S.etagereSig = sig;
    const { cv, ctx, tex } = S.tex.etagereDyn;
    ctx.fillStyle = "#0b1422";
    ctx.fillRect(0, 0, E.W, E.H);
    ctx.strokeStyle = "#2b3d52";
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, E.W - 6, E.H - 6);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "900 20px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PROGRAMMES SORTIS", E.W / 2, 44);
    for (const yy of [168, 268, 368]) {
      ctx.fillStyle = "#2b3d52";
      ctx.fillRect(10, yy, E.W - 20, 6);
    }
    E.cases.forEach(([x, y], i) => {
      const p = projets[i];
      if (!p) {
        ctx.setLineDash([9, 8]);
        ctx.strokeStyle = "#1e3a5f";
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, E.cw, E.ch);
        ctx.setLineDash([]);
        return;
      }
      const c = p.type === "jeu" ? "#fb923c" : "#22d3ee", ok = a(p);
      if (ok) {
        ctx.fillStyle = c;
        ctx.globalAlpha = 0.18;
        ctx.fillRect(x - 6, y - 6, E.cw + 12, E.ch + 12);
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = "#0f1b2d";
      ctx.fillRect(x, y, E.cw, E.ch);
      ctx.strokeStyle = c;
      ctx.lineWidth = ok ? 5 : 3;
      ctx.strokeRect(x, y, E.cw, E.ch);
      ctx.fillStyle = c;
      ctx.globalAlpha = 0.75;
      ctx.fillRect(x + 10, y + 9, E.cw - 20, 10);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#f1f5f9";
      ctx.font = "900 19px Segoe UI, sans-serif";
      const lignes = [];
      for (const m of p.nom.split(" ")) {
        const l = lignes.length ? lignes[lignes.length - 1] + " " + m : m;
        if (lignes.length && ctx.measureText(l).width <= E.cw - 16) lignes[lignes.length - 1] = l;
        else lignes.push(m);
      }
      lignes.slice(0, 2).forEach((l, k, t) => ctx.fillText(l, x + E.cw / 2, y + 44 + k * 20 - (t.length - 1) * 9));
      ctx.fillStyle = ok ? "#86efac" : "#fcd34d";
      ctx.font = "900 17px Segoe UI, sans-serif";
      ctx.fillText(ok ? "✓ débloqué" : `${p.cout || ""} ⚡`, x + E.cw / 2, y + 76);
    });
    S.gl.bindTexture(S.gl.TEXTURE_2D, tex);
    S.gl.pixelStorei(S.gl.UNPACK_FLIP_Y_WEBGL, false);
    S.gl.texImage2D(S.gl.TEXTURE_2D, 0, S.gl.RGBA, S.gl.RGBA, S.gl.UNSIGNED_BYTE, cv);
  }
  function updateMinimap() {
    const svg = el("v3d-minimap");
    if (!svg) return;
    const pqVue = soraOnEarly() && planqueOuverte();
    const zMax = pqVue ? 10 : 5;
    const mx = (x) => 6 + (x + 7) / 66 * 168;
    const mz = (z) => 9 + (z + 5) / (zMax + 5) * 60;
    const px = mx(S.cam.x), pz = mz(S.cam.z);
    const fx = Math.sin(S.cam.yaw) * 13, fz = -Math.cos(S.cam.yaw) * 10;
    const rx = Math.cos(S.cam.yaw) * 5, rz = Math.sin(S.cam.yaw) * 4;
    const p1x = px + fx - rx, p1z = pz + fz - rz;
    const p2x = px + fx + rx, p2z = pz + fz + rz;
    svg.innerHTML = `
      <rect x="${mx(-6.5)}" y="${mz(-4.2)}" width="${mx(6.5) - mx(-6.5)}" height="${mz(4.2) - mz(-4.2)}" rx="3" fill="${S.roomId === "CA-1" ? "#163047" : "#0e1d2d"}" stroke="#38bdf8" stroke-width="1.2"/>
      <rect x="${mx(8.1)}" y="${mz(-2.7)}" width="${mx(22.1) - mx(8.1)}" height="${mz(2.7) - mz(-2.7)}" rx="2" fill="${S.roomId === "CA-2" ? "#163047" : "#0e1d2d"}" stroke="#38bdf8" stroke-width="1.2"/>
      <rect x="${mx(23.7)}" y="${mz(-4.4)}" width="${mx(36.7) - mx(23.7)}" height="${mz(4.4) - mz(-4.4)}" rx="3" fill="${S.roomId === "CA-4" ? "#163047" : "#0e1d2d"}" stroke="#38bdf8" stroke-width="1.2"/>
      <rect x="${mx(6.5)}" y="${mz(-1.1)}" width="${mx(8.1) - mx(6.5)}" height="${mz(1.1) - mz(-1.1)}" fill="#22d3ee" opacity="${0.3 + S.door1 * 0.6}"/>
      <rect x="${mx(22.1)}" y="${mz(-1.1)}" width="${mx(23.7) - mx(22.1)}" height="${mz(1.1) - mz(-1.1)}" fill="#22d3ee" opacity="${0.3 + S.door2 * 0.6}"/>
      <rect x="${mx(T3.x0)}" y="${mz(T3.z0)}" width="${mx(T3.x1) - mx(T3.x0)}" height="${mz(T3.z1) - mz(T3.z0)}" rx="3" fill="${S.roomId === "CA-3" ? "#163047" : "#0e1d2d"}" stroke="#38bdf8" stroke-width="1.2"/>
      <rect x="${mx(36.7)}" y="${mz(-1.1)}" width="${mx(T3.x0) - mx(36.7)}" height="${mz(1.1) - mz(-1.1)}" fill="#22d3ee" opacity="${0.3 + S.door3 * 0.6}"/>
      ${S.atelier === "eclaire" ? `<rect x="${mx(T6.x0)}" y="${mz(T6.z0)}" width="${mx(T6.x1) - mx(T6.x0)}" height="${mz(T6.z1) - mz(T6.z0)}" rx="3" fill="${S.roomId === "CA-6" ? "#163047" : "#0e1d2d"}" stroke="#38bdf8" stroke-width="1.2"/>
      <rect x="${mx(T3.x1)}" y="${mz(-1.1)}" width="${mx(T6.x0) - mx(T3.x1)}" height="${mz(1.1) - mz(-1.1)}" fill="#fbbf24" opacity="${0.3 + S.door4 * 0.6}"/>
      <text x="${mx(53.4)}" y="15" font-size="7.5" fill="#7dd3fc" text-anchor="middle" font-weight="700">CA-6</text>` : ""}
      ${pqVue ? `<rect x="${mx(PQ.x0)}" y="${mz(PQ.z0)}" width="${mx(PQ.x1) - mx(PQ.x0)}" height="${mz(PQ.z1) - mz(PQ.z0)}" rx="2" fill="${S.roomId === "PLANQUE" ? "#3a1a2c" : "#1b1424"}" stroke="#f43f5e" stroke-width="1.2"/>
      <rect x="${mx(PQ.px0)}" y="${mz(4.4)}" width="${mx(PQ.px1) - mx(PQ.px0)}" height="${Math.max(1.5, mz(PQ.z0) - mz(4.4))}" fill="#f43f5e" opacity="${(0.25 + S.porteP * 0.7).toFixed(2)}"/>` : ""}
      <text x="${mx(0)}" y="15" font-size="7.5" fill="#7dd3fc" text-anchor="middle" font-weight="700">CA-1</text>
      <text x="${mx(15)}" y="15" font-size="7.5" fill="#7dd3fc" text-anchor="middle" font-weight="700">CA-2</text>
      <text x="${mx(30)}" y="15" font-size="7.5" fill="#7dd3fc" text-anchor="middle" font-weight="700">CA-4</text>
      <text x="${mx(42.3)}" y="15" font-size="7.5" fill="#7dd3fc" text-anchor="middle" font-weight="700">CA-3</text>
      <polygon points="${px},${pz} ${p1x},${p1z} ${p2x},${p2z}" fill="#22d3ee" opacity="0.35"/>
      <circle cx="${px}" cy="${pz}" r="3.2" fill="#f97316" stroke="#fff" stroke-width="1"/>
    `;
  }
  function updateRoomHeader() {
    const rid = currentRoomId(S.cam.x, S.cam.z);
    if (rid !== S.roomId) {
      S.roomId = rid;
      try {
        localStorage.setItem("vaisseau.pos", (ROOMS[rid] || ROOMS["CA-1"]).code);
      } catch {
      }
    }
    const r = ROOMS[rid] || ROOMS["CA-1"];
    if (S.actif && /^#3d(\/|$)/.test(location.hash) && location.hash !== "#3d/" + r.code) {
      history.replaceState(null, "", "#3d/" + r.code);
      if (window.VaisseauApp && window.VaisseauApp.noterVue) window.VaisseauApp.noterVue("3d/" + r.code);
    }
    const c = el("v3d-salle-code"), n = el("v3d-salle-nom");
    if (c && c.textContent !== r.code) c.textContent = r.code;
    if (n && n.textContent !== r.nom) n.textContent = r.nom;
  }
  function soraOnEarly() {
    return !!(window.VaisseauApp && window.VaisseauApp.soraEveillee());
  }
  function updateHover() {
    const cv = el("v3d-canvas"), lbl = el("v3d-label");
    if (!S.scene || !cv) return;
    if (S.drag.down) {
      S.hover = null;
      cv.classList.remove("survol");
      if (lbl) lbl.hidden = true;
      return;
    }
    const rect = cv.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    let ndcX = 0, ndcY = 0;
    if (S.pointer.active) {
      ndcX = (S.pointer.x - rect.left) / rect.width * 2 - 1;
      ndcY = 1 - (S.pointer.y - rect.top) / rect.height * 2;
    }
    const yaw = S.cam.yaw, pitch = S.cam.pitch;
    const cp = Math.cos(pitch), sp = Math.sin(pitch), sy = Math.sin(yaw), cy = Math.cos(yaw);
    const fwd = [cp * sy, sp, -cp * cy];
    const right = [cy, 0, sy];
    const up = [right[1] * fwd[2] - right[2] * fwd[1], right[2] * fwd[0] - right[0] * fwd[2], right[0] * fwd[1] - right[1] * fwd[0]];
    const tFov = Math.tan(S.cam.fov / 2), aspect = rect.width / rect.height;
    let rx = fwd[0] + ndcX * aspect * tFov * right[0] + ndcY * tFov * up[0];
    let ry = fwd[1] + ndcX * aspect * tFov * right[1] + ndcY * tFov * up[1];
    let rz = fwd[2] + ndcX * aspect * tFov * right[2] + ndcY * tFov * up[2];
    const rl = Math.hypot(rx, ry, rz) || 1;
    rx /= rl;
    ry /= rl;
    rz /= rl;
    const bob = S.solH + Math.sin(S.cam.walkPhase) * 0.022 * Math.min(1, Math.abs(S.cam.speed) / 4);
    const orig = [S.cam.x, S.cam.eyeY + bob, S.cam.z];
    const soraOn = !!(window.VaisseauApp && window.VaisseauApp.soraEveillee());
    const hasBook = !!(window.Inventaire && window.Inventaire.possede("cahier_sora"));
    let best = null, bestT = 13.5;
    let pqHit = null;
    if (S.pq.api && S.pq.mode && S.pointer.active) {
      const r = S.pq.frame.getBoundingClientRect(), lx = S.pointer.x - r.left, ly = S.pointer.y - r.top;
      if (S.pq.mode === "dedans" || dansPoly(lx, ly, S.pq.clip)) {
        pqHit = S.pq.api.sonder(lx, ly);
        S.pq.lx = lx;
        S.pq.ly = ly;
      } else S.pq.api.oublier();
    } else if (S.pq.api) S.pq.api.oublier();
    const pqOuverte = soraOnEarly() && planqueOuverte();
    for (const h of pqHit ? [] : S.scene.hitboxes) {
      if (h.room === "CA-1" && S.cam.x > 8.6 && h.id !== "p1") continue;
      if (h.room === "CA-4" && S.cam.x < 21.4) continue;
      if (h.room === "CA-4" && S.cam.x > 38.2 && h.id !== "p3") continue;
      if (h.room === "CA-3" && S.cam.x < 36) continue;
      if (h.room === "CA-3" && S.cam.x > 47.7 && h.id !== "p4") continue;
      if (h.room === "CA-6" && (S.cam.x < 46 || S.atelier !== "eclaire")) continue;
      if (h.id === "seuil-b" && S.atelier !== "seuil") continue;
      if (h.id === "p4" && S.atelier === "seuil" && S.cam.x < T6.porte && S.door4 > 0.5) continue;
      if (h.murJour && !soraOn) continue;
      if (h.id === "mur-cahier" && (!soraOn || S.murExpand < 0.5 || hasBook || pqOuverte)) continue;
      if (h.id === "mur-serrure" && (!soraOn || !(S.murExpand >= 0.5 && hasBook || pqOuverte))) continue;
      if (h.id === "mur-cahier-ouvert" && (!soraOn || S.murExpand >= 0.5 || pqOuverte)) continue;
      if ((h.id === "mur-cahier" || h.id === "mur-serrure" || h.id === "mur-cahier-ouvert") && S.porteP > 0.05) continue;
      if (h.id === "planque-cloison" && (!pqOuverte || S.porteP > 0.5)) continue;
      if (h.id === "planque-cloison-ouverte" && (!pqOuverte || S.porteP <= 0.5)) continue;
      if (h.room === "PLANQUE" && !voirPlanque3D() && !(h.id === "pq-tabouret" && dansPlanque(S.cam.x, S.cam.z))) continue;
      if (PQ_NEUVE && h.room !== "PLANQUE" && dansPlanque(S.cam.x, S.cam.z)) continue;
      if (h.paquet && S.tiroirs[0] < 0.85) continue;
      const t0 = intersectRayBox(orig, [rx, ry, rz], h.min, h.max);
      const t = t0 !== null && h.paquet ? Math.max(0.01, t0 - 0.3) : t0;
      if (t !== null && t < bestT) {
        bestT = t;
        best = h;
      }
    }
    if (pqHit && pqHit.type === "objet") best = { id: "planque-objet", room: "PLANQUE", label: pqHit.label, planque: true };
    S.floorHover = null;
    if (!best && (!pqHit || pqHit.type === "sol") && ry < -0.03 && S.focus.mode !== "canape" && S.focus.mode !== "couchette" && S.focus.mode !== "poste" && S.focus.mode !== "tabouret") {
      const t = -orig[1] / ry;
      if (t > 0.3 && t < 18) S.floorHover = cibleAuSol(S.cam.x, S.cam.z, orig[0] + rx * t, orig[2] + rz * t);
    }
    let label = best ? best.label : "";
    let showLabel = !!best;
    S.lastMurHit = null;
    if (best && (best.id === "p1" || best.id === "p2") && S.cam.x > (best.id === "p1" ? 7.3 : 22.9)) {
      label = best.id === "p1" ? "Passage · ← Baie de réveil CA-1" : "Passage · ← Couloir panoramique CA-2";
    }
    if (best && best.id === "p3" && S.cam.x > T3.porte) label = "Passage · ← Salle commune CA-4";
    if (best && best.id === "p4") label = S.cam.x > T6.porte ? "Passage · ← Poste terminal CA-3" : S.atelier === "ferme" ? "Porte blindée · Secteur B (verrouillée)" : "Passage · Atelier de codage CA-6 →";
    if (best && best.projet) {
      const ok = !best.projet.objet || !!(window.Inventaire && window.Inventaire.possede(best.projet.objet));
      label = `${best.projet.nom} · ${ok ? "✓ débloqué" : `${best.projet.cout || ""} ⚡ · voir`}`;
    }
    if (best && S.focus.mode === "poste" && (best.id === "t-ecran" || best.id === "t-casque")) label = "Terminal · remettre le casque";
    if (best && best.id === "ecran-mural") {
      label = S.ecranWake > 0 ? "Écran mural actif · cliquer pour infos" : "Écran mural (toucher pour réveiller)";
    } else if (best && best.id === "mur-sora" && soraOn && Math.abs(rz) > 1e-4) {
      showLabel = false;
      const tz = (4.24 - orig[2]) / rz;
      if (tz > 0.1) {
        const hx = orig[0] + rx * tz;
        const hy = orig[1] + ry * tz;
        const wx = (32.962 - hx) / 5.422 * 3050;
        const wy = (3.08 - hy) / 2.4 * 1350;
        S.lastMurHit = { wx, wy, hx, hy };
        if (window.MurSora && S.murCanvas && (S.focus.mode === "mur" || Math.hypot(S.cam.x - hx, S.cam.z - 4.24) < 5)) {
          const hitMur = window.MurSora.sonderMonde(wx, wy);
          if (hitMur) {
            label = hitMur.label;
            showLabel = true;
          }
        }
      }
    }
    if (best && best.pq && PQ_LUMIERES.includes(best.pq)) label = `${best.label} · ${S.pq.lum && S.pq.lum[PQ_ETAT_LUM[best.pq]] ? "allumer" : "éteindre"}`;
    if (best && best.pq === "porte") label = S.porteCible > 0.5 ? "Porte secrète · refermer" : "Porte secrète · ouvrir sur le salon";
    if (best && best.pq === "tablette") label = S.pq.lum && S.pq.lum["tab-on"] ? "Tablette de Léa · ouvrir le bureau de Sora" : "Tablette de Léa · allumer";
    if (best && best.tiroirIdx != null) {
      const tr = PQ_TIROIRS[best.tiroirIdx];
      label = `${tr.nom} · ${S.tiroirsCible[tr.idx] > 0.5 ? "fermer" : "ouvrir"}`;
    }
    if (PQ_NEUVE) majSurvolPQ(best && best.pq ? best : null);
    S.hover = best;
    S.hoverLabel = label;
    cv.classList.toggle("survol", !!best || !!S.floorHover);
    if (lbl) {
      if (showLabel && S.pointer.active) {
        lbl.textContent = label;
        lbl.hidden = false;
        lbl.style.left = `${Math.min(window.innerWidth - 240, Math.max(12, S.pointer.x + 14))}px`;
        lbl.style.top = `${Math.max(64, S.pointer.y - 38)}px`;
      } else {
        lbl.hidden = true;
      }
    }
  }
  function basculerTiroir(idx) {
    if (idx < 0 || idx >= PQ_TIROIRS.length) return;
    S.tiroirsCible[idx] = S.tiroirsCible[idx] > 0.5 ? 0 : 1;
  }
  S.basculerTiroir = basculerTiroir;
  function handleHit(h) {
    if (!h) return;
    if (h.pq) {
      actionPlanque(h.pq);
      return;
    }
    if (h.internalDoor) {
      S.focus.mode = null;
      updateFocusBar();
      if (h.id === "p4" && S.atelier !== "eclaire" && S.cam.x < T6.porte) {
        if (window.VaisseauApp) window.VaisseauApp.agirZone("CA-3", S.atelier === "ferme" ? "porte-atelier" : "seuil-b");
        return;
      }
      const porte = h.id === "p1" ? 7.3 : h.id === "p2" ? 22.9 : h.id === "p3" ? T3.porte : h.id === "p4" ? T6.porte : null;
      if (porte !== null && S.cam.x > porte) allerVers(2 * porte - h.internalDoor.x, h.internalDoor.z);
      else allerVers(h.internalDoor.x, h.internalDoor.z);
      return;
    }
    if (h.id === "mur-cahier-ouvert") return;
    if (h.carte) {
      voirCarte(S.focus.mode === "carte" && S.carteSalle && S.carteSalle.id === h.carte.id ? null : h);
      return;
    }
    if (h.id === "carte") {
      voirCarte(null);
      return;
    }
    if (h.id === "lumiere") {
      S.focus.mode = null;
      updateFocusBar();
      allerVers(39.7, 0);
      return;
    }
    if (h.id === "t-tabouret") {
      sAsseoirAuPoste(false);
      return;
    }
    if (h.id === "pq-tabouret") {
      sAsseoirTabouretPlanque(null);
      return;
    }
    if (h.tiroirIdx != null) {
      basculerTiroir(h.tiroirIdx);
      S.pulseId = h.id;
      S.pulseT = 0.22;
      return;
    }
    if (h.id === "t-ecran" || h.id === "t-casque" || h.id === "t-console") {
      sAsseoirAuPoste(true);
      return;
    }
    const ZONES_T3 = { "t-hublot": "hublot", "t-dock": "dock", "seuil-b": "seuil-b" };
    if (ZONES_T3[h.id]) {
      if (window.VaisseauApp) window.VaisseauApp.agirZone("CA-3", ZONES_T3[h.id]);
      return;
    }
    const ZONES_T6 = { "a-verriere": "verriere", "a-baie-g": "baie-g", "a-baie-d": "baie-d", "a-etabli": "etabli", "a-etagere": "etagere", "a-porte-projection": "porte-projection" };
    if (ZONES_T6[h.id] || h.projet) {
      if (window.VaisseauApp) window.VaisseauApp.agirZone("CA-6", ZONES_T6[h.id] || h.id);
      return;
    }
    if (h.id === "planque-cloison" || h.id === "planque-cloison-ouverte") {
      basculerPorte();
      return;
    }
    S.pulseId = h.id;
    S.pulseT = 0.28;
    if (h.murJour) {
      if (window.MurSora) {
        window.MurSora.preparer3D().then(() => window.MurSora.changerJour3D(h.murJour));
      }
      return;
    }
    if (h.id === "mur-cahier") {
      if (window.MurSora) window.MurSora.ouvrirPriseCahier3D();
      return;
    }
    if (h.id === "mur-serrure") {
      if (window.MurSora) window.MurSora.ouvrirSerrure3D();
      return;
    }
    if (h.id === "ecran-mural") {
      if (S.ecranWake <= 0) {
        S.ecranWake = 9;
        S.ecranAnim = 0;
        redrawEcran(true);
        return;
      }
      if (window.VaisseauApp) window.VaisseauApp.agirZone("CA-4", "ecran-mural");
      return;
    }
    if (h.id === "canape") {
      const assis = { x: 30.2, z: -1.12, eyeY: 1.18, yaw: 0, pitch: 0.04 };
      if (S.cam.z > -0.3) {
        const bout = S.cam.x < 30.2 ? 27.45 : 32.95;
        enterFocus("canape", { x: bout, z: Math.max(S.cam.z, 0.4), eyeY: EYE_H, yaw: 0, pitch: 0.02 });
        S.focus.lerp.dur = 0.5;
        S.focus.queue = [
          { x: bout, z: -2.16, eyeY: EYE_H, yaw: 0, pitch: 0.02, dur: 0.55 },
          { x: 30.2, z: -2.16, eyeY: EYE_H, yaw: 0, pitch: 0.02, dur: 0.5 },
          { ...assis, dur: 0.45 }
        ];
      } else enterFocus("canape", assis);
      return;
    }
    if (h.id === "mur-sora") {
      const soraOn = !!(window.VaisseauApp && window.VaisseauApp.soraEveillee());
      if (!soraOn) {
        if (window.VaisseauApp) window.VaisseauApp.agirZone("CA-1", "sas03");
        return;
      }
      const closeEnough = S.focus.mode === "mur" || S.cam.z > 0.25 && Math.abs(S.cam.x - 30.2) < 3.6 && Math.cos(S.cam.yaw) < -0.35;
      if (!closeEnough) {
        enterFocus("mur", { x: 30.15, z: 0.92, eyeY: EYE_H, yaw: Math.PI, pitch: 0.04 });
        return;
      }
      if (S.lastMurHit && window.MurSora && S.murCanvas) {
        const res = window.MurSora.toucherMonde(S.lastMurHit.wx, S.lastMurHit.wy);
        if (res) {
          if (res.type === "feuille") {
            const tx = Math.max(27.8, Math.min(32.5, S.lastMurHit.hx));
            const pitchTo = Math.max(-0.45, Math.min(0.45, Math.atan2(S.lastMurHit.hy - EYE_H, 2.15)));
            enterFocus("mur", { x: tx, z: 2.1, eyeY: EYE_H, yaw: Math.PI, pitch: pitchTo });
          }
          return;
        }
      }
      enterFocus("mur", { x: 30.15, z: 0.92, eyeY: EYE_H, yaw: Math.PI, pitch: 0.04 });
      return;
    }
    if (window.VaisseauApp) window.VaisseauApp.agirZone(h.room, h.id);
  }
  function initGL() {
    const cv = el("v3d-canvas");
    if (!cv) return false;
    const gl = cv.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
    if (!gl) {
      S.failed = true;
      const fb = el("v3d-fallback");
      if (fb) fb.hidden = false;
      return false;
    }
    S.gl = gl;
    cv.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
      S.failed = true;
      const fb = el("v3d-fallback");
      if (fb) fb.hidden = false;
    });
    S.progs = {
      main: compileProgram(gl, VS_MAIN, FS_MAIN),
      line: compileProgram(gl, VS_LINE, FS_LINE),
      pts: compileProgram(gl, VS_PTS, FS_PTS)
    };
    const tex = buildTextures(gl, window.VaisseauApp ? window.VaisseauApp.etat() : null);
    S.tex = tex;
    S.scene = buildScene(gl, tex);
    if (PQ_NEUVE) chargerPlanque3D();
    redrawEcran(true);
    const white = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, white);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
    S.whiteTex = white;
    cv.addEventListener("wheel", (ev) => {
      if (!S.actif) return;
      ev.preventDefault();
      if (modalsOpen()) return;
      const scale = ev.deltaMode === 1 ? 34 : ev.deltaMode === 2 ? 220 : 1;
      const dy = Math.max(-240, Math.min(240, ev.deltaY * scale));
      zoomerVers(S.cam.targetFov * Math.exp(dy * 12e-4), ndcDu(ev.clientX, ev.clientY));
    }, { passive: false });
    const ecartDoigts = () => {
      const p = [...S.pointers.values()];
      return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1;
    };
    cv.addEventListener("pointerdown", (ev) => {
      if (!S.actif || ev.pointerType === "mouse" && ev.button !== 0) return;
      try {
        cv.setPointerCapture(ev.pointerId);
      } catch {
      }
      S.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (S.pointers.size === 2) {
        S.pinch = { d0: ecartDoigts(), fov0: S.cam.targetFov };
        S.drag.moved = true;
        return;
      }
      S.drag = { down: true, moved: false, sx: ev.clientX, sy: ev.clientY, lx: ev.clientX, ly: ev.clientY };
      S.pointer = { x: ev.clientX, y: ev.clientY, active: true };
      cv.classList.add("glisse");
    });
    cv.addEventListener("pointermove", (ev) => {
      if (S.pointers.has(ev.pointerId)) S.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (S.pinch && S.pointers.size >= 2) {
        const p = [...S.pointers.values()];
        zoomerVers(S.pinch.fov0 * S.pinch.d0 / ecartDoigts(), ndcDu((p[0].x + p[1].x) / 2, (p[0].y + p[1].y) / 2));
        return;
      }
      S.pointer = { x: ev.clientX, y: ev.clientY, active: true };
      if (!S.drag.down) return;
      const dx = ev.clientX - S.drag.lx, dy = ev.clientY - S.drag.ly;
      S.drag.lx = ev.clientX;
      S.drag.ly = ev.clientY;
      if (Math.hypot(ev.clientX - S.drag.sx, ev.clientY - S.drag.sy) > 5) {
        S.drag.moved = true;
        if (!S.focus.queue || !S.focus.queue.length) S.focus.lerp = null;
        S.zoomAnchor = null;
      }
      const zoomScale = S.cam.fov / FOV_BASE;
      S.cam.yaw += dx * 52e-4 * zoomScale;
      S.cam.pitch = Math.max(-PITCH_MAX, Math.min(PITCH_MAX, S.cam.pitch - dy * 46e-4 * zoomScale));
    });
    const onPointerUp = (ev) => {
      S.pointers.delete(ev.pointerId);
      if (cv.hasPointerCapture && cv.hasPointerCapture(ev.pointerId)) cv.releasePointerCapture(ev.pointerId);
      if (S.pointers.size < 2) S.pinch = null;
      if (S.pointers.size) return;
      if (!S.drag.down) return;
      const wasClick = !S.drag.moved && ev.type === "pointerup";
      S.drag.down = false;
      cv.classList.remove("glisse");
      if (wasClick) {
        S.pointer = { x: ev.clientX, y: ev.clientY, active: ev.pointerType === "mouse" };
        const keep = S.pointer.active;
        S.pointer.active = true;
        updateHover();
        S.pointer.active = keep;
        if (S.hover && S.hover.planque && S.pq.api) {
          const act = S.pq.api.toucher(S.pq.lx, S.pq.ly);
          if (act === "porte") basculerPorte();
          else if (act === "couchette") sAsseoirCouchette();
          else if (act === "tablette") clicTablette();
        } else if (S.hover) handleHit(S.hover);
        else if (S.floorHover) {
          if (S.focus.mode) {
            S.focus.mode = null;
            updateFocusBar();
          }
          allerVers(S.floorHover.x, S.floorHover.z);
        }
      }
    };
    cv.addEventListener("pointerup", onPointerUp);
    cv.addEventListener("pointercancel", onPointerUp);
    cv.addEventListener("pointerleave", () => {
      S.pointer.active = false;
      S.floorHover = null;
      const lbl = el("v3d-label");
      if (lbl) lbl.hidden = true;
    });
    const pad = el("v3d-pad");
    if (pad) {
      pad.addEventListener("pointerdown", (ev) => {
        const b = ev.target.closest("[data-dir]");
        if (!b) return;
        ev.preventDefault();
        if (modalsOpen() && !fermerDescriptions()) return;
        S.autoTarget = null;
        S.path = [];
        S.padDir = +b.dataset.dir;
      });
      const stopPad = () => {
        S.padDir = 0;
      };
      pad.addEventListener("pointerup", stopPad);
      pad.addEventListener("pointercancel", stopPad);
      pad.addEventListener("pointerleave", stopPad);
    }
    for (const [id, pas] of [["v3d-carte-prec", -1], ["v3d-carte-suiv", 1]]) {
      const bc = el(id);
      if (bc) bc.addEventListener("click", () => tournerCarte(pas));
    }
    const fExit = el("v3d-focus-exit");
    if (fExit) fExit.addEventListener("click", () => exitFocus(true));
    const fTabOff = el("v3d-focus-taboff");
    if (fTabOff) {
      fTabOff.addEventListener("click", () => {
        if (S.pq.api && S.pq.api.eteindreTablette) S.pq.api.eteindreTablette();
        if (S.pq.api && S.pq.api.lumieres) S.pq.lum = S.pq.api.lumieres();
        S.pq.tabOnAvant = false;
        S.pq.tabLecture = false;
        updateFocusBar();
      });
    }
    const fZoom = el("v3d-focus-zoom");
    if (fZoom) fZoom.addEventListener("click", () => zoomNormal());
    document.addEventListener("keydown", (ev) => {
      if (!S.actif) return;
      if (S.pq.api && S.pq.api.touche && S.pq.api.touche(ev.code)) {
        ev.preventDefault();
        return;
      }
      if (ev.code === "Escape" && planqueModale()) {
        S.pq.api.fermer();
        return;
      }
      if (modalsOpen()) {
        const t = ev.target, saisie = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
        if (saisie || !TOUCHES_MARCHE.includes(ev.code) || !fermerDescriptions()) return;
      }
      if (ev.code === "Escape" && S.focus.mode) {
        ev.preventDefault();
        exitFocus(true);
        return;
      }
      S.keys.add(ev.code);
    });
    document.addEventListener("keyup", (ev) => S.keys.delete(ev.code));
    window.addEventListener("blur", () => {
      S.keys.clear();
      S.padDir = 0;
      S.drag.down = false;
    });
    S.inited = true;
    return true;
  }
  function stepPhysics(dt) {
    const d1 = Math.hypot(S.cam.x - 7.3, S.cam.z);
    const d2 = Math.hypot(S.cam.x - 22.9, S.cam.z);
    const t1 = d1 < 3.4 ? 1 : 0;
    const t2 = d2 < 3.4 ? 1 : 0;
    S.door1 += (t1 - S.door1) * Math.min(1, dt * 6.5);
    S.door2 += (t2 - S.door2) * Math.min(1, dt * 6.5);
    const t3 = Math.hypot(S.cam.x - T3.porte, S.cam.z) < 3.4 ? 1 : 0;
    S.door3 += (t3 - S.door3) * Math.min(1, dt * 6.5);
    S.arriveeT += dt;
    const surSocle = !S.focus.mode && Math.hypot(S.cam.x - SOCLE.x, S.cam.z - SOCLE.z) < SOCLE.r ? SOCLE.h : 0;
    S.solH += (surSocle - S.solH) * Math.min(1, dt * 9);
    S.atelier = etatAtelier();
    const t4 = S.atelier !== "ferme" && Math.hypot(S.cam.x - T6.porte, S.cam.z) < 3.4 ? 1 : 0;
    S.door4 += (t4 - S.door4) * Math.min(1, dt * 6.5);
    if (S.pulseT > 0) S.pulseT = Math.max(0, S.pulseT - dt);
    if (S.ecranWake > 0) {
      S.ecranWake = Math.max(0, S.ecranWake - dt);
      S.ecranAnim += dt;
      if (S.ecranWake === 0) redrawEcran(true);
    }
    const soraOn = !!(window.VaisseauApp && window.VaisseauApp.soraEveillee());
    const curJour = window.MurSora ? window.MurSora.jourCourant() : 1;
    const tExp = soraOn && curJour === 6 ? 1 : 0;
    S.murExpand += (tExp - S.murExpand) * Math.min(1, dt * 5);
    S.murDaySlide += (curJour - S.murDaySlide) * Math.min(1, dt * 9);
    if (S.porteCible < 0.5 && S.porteP > 0.02 && S.cam.z > 4.02 && dansPassage(S.cam.x, S.cam.z)) S.porteCible = 1;
    S.porteP += (S.porteCible - S.porteP) * Math.min(1, dt * 3);
    if (Math.abs(S.porteCible - S.porteP) < 2e-3) S.porteP = S.porteCible;
    for (let i = 0; i < PQ_TIROIRS.length; i++) {
      S.tiroirs[i] += (S.tiroirsCible[i] - S.tiroirs[i]) * Math.min(1, dt * 7.5);
      if (Math.abs(S.tiroirsCible[i] - S.tiroirs[i]) < 15e-4) S.tiroirs[i] = S.tiroirsCible[i];
    }
    if (S.scene && S.scene.hitboxes) {
      for (const h of S.scene.hitboxes) {
        if (h.paquet) {
          const dx = S.tiroirs[0] * PQ_TIROIR_COURSE;
          h.min[0] = h.baseMinX - dx;
          h.max[0] = h.baseMaxX - dx;
        }
        if (h.tiroirIdx != null) {
          const dx = S.tiroirs[h.tiroirIdx] * PQ_TIROIR_COURSE;
          h.min[0] = h.baseMinX - dx;
          h.max[0] = S.tiroirs[h.tiroirIdx] > 0.05 ? Math.max(31.415, h.baseMaxX - dx) : 31.415;
        }
      }
    }
    const prevZoomUi = Math.round(FOV_BASE / S.cam.fov * 10);
    const fov0 = S.cam.fov;
    S.cam.fov += (S.cam.targetFov - S.cam.fov) * Math.min(1, dt * 11);
    if (Math.abs(S.cam.fov - S.cam.targetFov) < 1e-4) S.cam.fov = S.cam.targetFov;
    if (S.cam.fov !== fov0 && !S.focus.lerp) compenserZoom(fov0, S.cam.fov);
    if (Math.round(FOV_BASE / S.cam.fov * 10) !== prevZoomUi) updateFocusBar();
    if (S.focus.lerp) {
      const L = S.focus.lerp;
      L.t = Math.min(1, L.t + dt / L.dur);
      const e = 1 - Math.pow(1 - L.t, 3);
      S.cam.x = L.from.x + (L.to.x - L.from.x) * e;
      S.cam.z = L.from.z + (L.to.z - L.from.z) * e;
      S.cam.eyeY = L.from.eyeY + (L.to.eyeY - L.from.eyeY) * e;
      S.cam.yaw = L.from.yaw + (L.to.yaw - L.from.yaw) * e;
      S.cam.pitch = L.from.pitch + (L.to.pitch - L.from.pitch) * e;
      if (L.t >= 1) {
        S.focus.lerp = null;
        if (S.focus.queue && S.focus.queue.length) {
          const n = S.focus.queue.shift();
          const q = S.focus.queue;
          startCamLerp(n, n.dur);
          S.focus.queue = q;
        } else if (S.focus.apres) {
          const f = S.focus.apres;
          S.focus.apres = null;
          f();
        }
      }
      S.earthRot += dt * 0.025;
      return;
    }
    if (S.focus.mode === "canape" || S.focus.mode === "couchette" || S.focus.mode === "poste" || S.focus.mode === "tabouret") {
      if (S.keys.has("KeyS") || S.keys.has("ArrowDown") || S.keys.has("KeyW") || S.keys.has("KeyZ") || S.keys.has("ArrowUp") || S.padDir < 0) {
        exitFocus(true);
      }
      if (S.keys.has("ArrowLeft")) S.cam.yaw -= 1.8 * dt;
      if (S.keys.has("ArrowRight")) S.cam.yaw += 1.8 * dt;
      S.earthRot += dt * 0.025;
      return;
    }
    let moveFwd = S.cam.speed;
    let strafe = 0;
    let yawDelta = 0;
    if (S.keys.has("KeyW") || S.keys.has("KeyZ") || S.keys.has("ArrowUp")) moveFwd += 4.2;
    if (S.keys.has("KeyS") || S.keys.has("ArrowDown")) moveFwd -= 4;
    if (S.keys.has("KeyA") || S.keys.has("KeyQ")) strafe -= 3.4;
    if (S.keys.has("KeyD")) strafe += 3.4;
    if (S.keys.has("ArrowLeft")) yawDelta -= 1.8;
    if (S.keys.has("ArrowRight")) yawDelta += 1.8;
    if (S.padDir) moveFwd += S.padDir * 4.4;
    if (moveFwd || strafe) {
      S.autoTarget = null;
      S.path = [];
      S.arrivee = null;
    }
    if ((moveFwd || strafe || S.autoTarget) && S.cam.targetFov !== FOV_BASE && !S.focus.mode) zoomNormal();
    if (yawDelta) S.cam.yaw += yawDelta * dt;
    let vx = Math.sin(S.cam.yaw) * moveFwd + Math.cos(S.cam.yaw) * strafe;
    let vz = -Math.cos(S.cam.yaw) * moveFwd + Math.sin(S.cam.yaw) * strafe;
    if (S.autoTarget && !S.drag.down) {
      const dx = S.autoTarget.x - S.cam.x, dz = S.autoTarget.z - S.cam.z;
      const dist = Math.hypot(dx, dz);
      const etape = S.path.length > 0;
      if (dist < (etape ? 0.45 : 0.25)) {
        S.autoTarget = etape ? S.path.shift() : null;
        if (!S.autoTarget && S.arrivee) {
          const f = S.arrivee;
          S.arrivee = null;
          f();
        }
      } else {
        vx = dx / dist * 4.5;
        vz = dz / dist * 4.5;
        const cap = Math.atan2(dx, -dz);
        const dyaw = (cap - S.cam.yaw + Math.PI * 3) % (Math.PI * 2) - Math.PI;
        if (dist > 0.8) S.cam.yaw += dyaw * Math.min(1, dt * 2.2);
      }
    }
    if (S.focus.mode === "carte" && (vx || vz)) {
      S.focus.mode = null;
      S.carteSalle = null;
      updateFocusBar();
    }
    if (!S.focus.mode && S.cam.eyeY !== EYE_H) {
      S.cam.eyeY += (EYE_H - S.cam.eyeY) * Math.min(1, dt * 7);
      if (Math.abs(S.cam.eyeY - EYE_H) < 2e-3) S.cam.eyeY = EYE_H;
    }
    const nx = S.cam.x + vx * dt;
    const nz = S.cam.z + vz * dt;
    const libreIci = pointValid(S.cam.x, S.cam.z, S.door1, S.door2);
    if (libreIci) S.dernierLibre = { x: S.cam.x, z: S.cam.z };
    const dl = S.dernierLibre && Math.hypot(S.cam.x - S.dernierLibre.x, S.cam.z - S.dernierLibre.z) < 2 ? S.dernierLibre : null;
    const sortie = (x, z) => dl ? Math.hypot(x - dl.x, z - dl.z) < Math.hypot(S.cam.x - dl.x, S.cam.z - dl.z) - 1e-4 : dansCouloir(x, z);
    if (pointValid(nx, S.cam.z, S.door1, S.door2) || !libreIci && sortie(nx, S.cam.z)) S.cam.x = nx;
    if (pointValid(S.cam.x, nz, S.door1, S.door2) || !libreIci && sortie(S.cam.x, nz)) S.cam.z = nz;
    else if (S.porteP >= 0.9 && Math.abs(vz) > Math.abs(vx) && Math.abs(nz - 4.5) < Math.abs(S.cam.z - 4.5) && Math.abs(S.cam.z - 4.5) < 0.7 && S.cam.x > PQ.px0 - 0.15 && S.cam.x < PQ.px1 + 0.15) {
      const e = PASSAGE.x - S.cam.x, gx = S.cam.x + Math.sign(e) * Math.min(Math.abs(e), Math.abs(vz) * 0.7 * dt);
      if (pointValid(gx, S.cam.z, S.door1, S.door2)) S.cam.x = gx;
    }
    if (S.autoTarget) {
      S.stuck.t += dt;
      if (S.stuck.t > 0.6) {
        if (Math.hypot(S.cam.x - S.stuck.x, S.cam.z - S.stuck.z) < 0.1) {
          S.autoTarget = null;
          S.path = [];
          S.arrivee = null;
        }
        S.stuck = { t: 0, x: S.cam.x, z: S.cam.z };
      }
    }
    if (S.focus.mode === "mur" && (S.cam.z < 0 || Math.abs(S.cam.x - 30.2) > 4.2)) {
      S.focus.mode = null;
      updateFocusBar();
    }
    const actualSpd = Math.hypot(vx, vz);
    if (actualSpd > 0.15) S.cam.walkPhase += dt * Math.min(11, actualSpd * 2.1);
    S.cam.speed *= Math.exp(-5.6 * dt);
    if (Math.abs(S.cam.speed) < 0.02) S.cam.speed = 0;
    S.earthRot += dt * 0.025;
  }
  function renderFrame(ts) {
    if (!S.actif || !S.gl || S.failed) return;
    if (S.pq.api && S.pq.api.pleinEcran && S.pq.api.pleinEcran()) {
      if (!S.pq.pleinDepuis) S.pq.pleinDepuis = ts;
      if (ts - S.pq.pleinDepuis > 600) {
        S.lastTs = 0;
        S.rafId = requestAnimationFrame(renderFrame);
        return;
      }
    } else S.pq.pleinDepuis = 0;
    if (!S.lastTs) S.lastTs = ts;
    const dt = Math.min(0.05, Math.max(1e-3, (ts - S.lastTs) / 1e3));
    S.lastTs = ts;
    S.time += dt;
    stepPhysics(dt);
    updateRoomHeader();
    updateMinimap();
    updateHover();
    redrawEcran(false);
    const soraOn = !!(window.VaisseauApp && window.VaisseauApp.soraEveillee());
    const hasBook = !!(window.Inventaire && window.Inventaire.possede("cahier_sora"));
    const pqTrouvee = soraOn && planqueOuverte();
    if (soraOn && window.MurSora) {
      if (!S.murLoading && window.MurSora.preparer3D) {
        S.murLoading = true;
        window.MurSora.preparer3D().then((res) => {
          if (res) S.murCanvas = res.canvas;
        });
      }
      const ver = window.MurSora.version3D ? window.MurSora.version3D() : 0;
      if (S.murCanvas && ver !== S.murVer) {
        S.murVer = ver;
        S.gl.bindTexture(S.gl.TEXTURE_2D, S.tex.murSora);
        S.gl.pixelStorei(S.gl.UNPACK_FLIP_Y_WEBGL, false);
        S.gl.texImage2D(S.gl.TEXTURE_2D, 0, S.gl.RGBA, S.gl.RGBA, S.gl.UNSIGNED_BYTE, S.murCanvas);
      }
    }
    majEtagere();
    const gl = S.gl, cv = el("v3d-canvas");
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(2, Math.floor(cv.clientWidth * dpr));
    const h = Math.max(2, Math.floor(cv.clientHeight * dpr));
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0.02, 0.04, 0.085, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const proj = new Float32Array(16), view = new Float32Array(16), model = new Float32Array(16);
    mat4Perspective(proj, S.cam.fov, w / h, 0.12, 130);
    const bob = S.solH + Math.sin(S.cam.walkPhase) * 0.022 * Math.min(1, Math.abs(S.cam.speed) / 4);
    const cy = S.cam.eyeY + bob;
    const tx = S.cam.x + Math.cos(S.cam.pitch) * Math.sin(S.cam.yaw);
    const ty = cy + Math.sin(S.cam.pitch);
    const tz = S.cam.z - Math.cos(S.cam.pitch) * Math.cos(S.cam.yaw);
    mat4LookAt(view, S.cam.x, cy, S.cam.z, tx, ty, tz, 0, 1, 0);
    {
      const pv = new Float32Array(16);
      mat4Multiply(pv, proj, view);
      majPlanque(pv, cv.clientWidth, cv.clientHeight, cy);
    }
    const hoverId = S.hover ? S.hover.id : null;
    let calls = 0;
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(S.progs.pts);
    gl.uniformMatrix4fv(gl.getUniformLocation(S.progs.pts, "uProj"), false, proj);
    gl.uniformMatrix4fv(gl.getUniformLocation(S.progs.pts, "uView"), false, view);
    gl.uniform1f(gl.getUniformLocation(S.progs.pts, "uDrift"), 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, S.scene.starBuf);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24);
    gl.drawArrays(gl.POINTS, 0, S.scene.starCount);
    calls++;
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1, 1);
    const pMain = S.progs.main;
    const pLine = S.progs.line;
    const uProjM = gl.getUniformLocation(pMain, "uProj");
    const uViewM = gl.getUniformLocation(pMain, "uView");
    const uModelM = gl.getUniformLocation(pMain, "uModel");
    const uTexM = gl.getUniformLocation(pMain, "uTex");
    const uTexMixM = gl.getUniformLocation(pMain, "uTexMix");
    const uEmissM = gl.getUniformLocation(pMain, "uEmissive");
    const uHoverM = gl.getUniformLocation(pMain, "uHover");
    const uAlphaM = gl.getUniformLocation(pMain, "uAlpha");
    const uFogM = gl.getUniformLocation(pMain, "uFog");
    const uCamM = gl.getUniformLocation(pMain, "uCamPos");
    const uTexAlphaM = gl.getUniformLocation(pMain, "uTexAlpha");
    const fin = S.autoTarget ? S.path.length ? S.path[S.path.length - 1] : S.autoTarget : null;
    const marque = S.floorHover && !S.drag.down ? S.floorHover : fin;
    const drawList = (passesTransparent) => {
      for (const d of S.scene.draws) {
        if (d.kind === "soraOn" && !soraOn) continue;
        if (d.kind === "soraOff" && soraOn) continue;
        if (!soraOn && (d.kind === "murSlide" || d.kind === "murShelf" || d.kind === "murBook" || d.kind === "murBookOpen" || d.kind === "murLock" || d.kind === "planqueBoard")) continue;
        if (d.kind === "murBook" && (S.murExpand < 0.5 || hasBook || pqTrouvee)) continue;
        if (d.kind === "murBookOpen" && (S.murExpand >= 0.5 || pqTrouvee)) continue;
        if (d.kind === "murLock" && !(S.murExpand >= 0.5 && hasBook || pqTrouvee)) continue;
        if (d.kind === "marque" && !marque) continue;
        if ((d.kind === "pqLivre" || d.pqPaquet) && S.pq.caches && S.pq.caches[d.pqObjet]) continue;
        if (d.kind === "pqTiroir" && (!PQ_NEUVE || !soraOn || !pqTrouvee)) continue;
        if (d.kind === "pqSurvol" && !S.pq.survolCle) continue;
        if (d.pqVar) d.tex = S.pq.lum && S.pq.lum[d.pqVar.etat] ? d.pqVar.off : d.pqVar.on;
        if (d.kind === "seuilB" && S.atelier !== "seuil") continue;
        const isTrans = d.alpha < 0.99;
        if (isTrans !== passesTransparent) continue;
        if (d.kind === "earth") mat4RotateY(model, 16, 2, -40, S.earthRot);
        else if (d.kind === "door1L") mat4Translate(model, 0, 0, -S.door1 * 1.18);
        else if (d.kind === "door1R") mat4Translate(model, 0, 0, S.door1 * 1.18);
        else if (d.kind === "door2L") mat4Translate(model, 0, 0, -S.door2 * 1.18);
        else if (d.kind === "door2R") mat4Translate(model, 0, 0, S.door2 * 1.18);
        else if (d.kind === "door3L") mat4Translate(model, 0, 0, -S.door3 * 1.18);
        else if (d.kind === "door3R") mat4Translate(model, 0, 0, S.door3 * 1.18);
        else if (d.kind === "door4L") mat4Translate(model, 0, 0, -S.door4 * 1.18);
        else if (d.kind === "door4R") mat4Translate(model, 0, 0, S.door4 * 1.18);
        else if (d.kind === "murSlide") mat4Translate(model, -(S.murDaySlide - 1) * 0.685, 0, 0);
        else if (d.kind === "marque") mat4Translate(model, marque.x, 0, marque.z);
        else if (d.kind === "planqueLeaf" || d.kind === "planqueBoard" || d.kind === "murShelf" || d.kind === "murBook" || d.kind === "murBookOpen" || d.kind === "murLock") mat4Translate(model, -S.porteP * PQ.glisse, 0, 0);
        else if (d.kind === "pqVantail") {
          const t = S.porteP, recul = Math.min(1, t / 0.3), glisse = Math.max(0, (t - 0.3) / 0.7);
          mat4Translate(model, -glisse * 335 / PQ.K, 0, -recul * 58 / PQ.K);
        } else if (d.kind === "pqTiroir") mat4Translate(model, -S.tiroirs[d.tiroirIdx] * PQ_TIROIR_COURSE, 0, 0);
        else if (d.kind === "socleAnneau") {
          const a = S.arriveeT / SOCLE.duree;
          mat4Translate(model, 0, a < 1 ? SOCLE.h + 0.05 + 2.5 * (0.5 - 0.5 * Math.cos(a * Math.PI * 5)) : 0.3 + 0.1 * Math.sin(S.time * 1.1), 0);
        } else mat4Identity(model);
        const em = d.kind === "blink" ? 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(S.time * 4.2)) : d.pqObjet === "tablette" && S.pq.lum && S.pq.lum["tab-on"] ? 1 : d.emissive;
        const hov = hoverId && d.id === hoverId || S.pulseT > 0 && d.id === S.pulseId ? 1 : 0;
        gl.depthMask(d.depthWrite);
        gl.useProgram(pMain);
        gl.uniformMatrix4fv(uProjM, false, proj);
        gl.uniformMatrix4fv(uViewM, false, view);
        gl.uniformMatrix4fv(uModelM, false, model);
        gl.uniform1f(uTexMixM, d.texMix);
        gl.uniform1f(uEmissM, em);
        gl.uniform1f(uHoverM, hov);
        gl.uniform1f(uAlphaM, d.kind === "socleVoile" ? Math.max(0.1 + 0.03 * Math.sin(S.time * 1.6), 0.9 * (1 - S.arriveeT / SOCLE.duree)) : d.alpha);
        gl.uniform1f(uTexAlphaM, d.texAlpha || 0);
        gl.uniform1f(uFogM, d.fog ? 1 : 0);
        gl.uniform3f(uCamM, S.cam.x, cy, S.cam.z);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, d.tex || S.whiteTex);
        gl.uniform1i(uTexM, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, d.vbo);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 48, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 48, 12);
        gl.enableVertexAttribArray(2);
        gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 48, 24);
        gl.enableVertexAttribArray(3);
        gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 48, 32);
        gl.drawArrays(gl.TRIANGLES, 0, d.vertCount);
        calls++;
        if (d.lbo && d.lineCount > 0) {
          gl.useProgram(pLine);
          gl.uniformMatrix4fv(gl.getUniformLocation(pLine, "uProj"), false, proj);
          gl.uniformMatrix4fv(gl.getUniformLocation(pLine, "uView"), false, view);
          gl.uniformMatrix4fv(gl.getUniformLocation(pLine, "uModel"), false, model);
          gl.uniform1f(gl.getUniformLocation(pLine, "uHover"), hov);
          gl.bindBuffer(gl.ARRAY_BUFFER, d.lbo);
          gl.enableVertexAttribArray(0);
          gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
          gl.enableVertexAttribArray(1);
          gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12);
          gl.drawArrays(gl.LINES, 0, d.lineCount);
          calls++;
        }
      }
    };
    drawList(false);
    drawList(true);
    gl.depthMask(true);
    gl.useProgram(S.progs.pts);
    gl.uniformMatrix4fv(gl.getUniformLocation(S.progs.pts, "uProj"), false, proj);
    gl.uniformMatrix4fv(gl.getUniformLocation(S.progs.pts, "uView"), false, view);
    gl.uniform1f(gl.getUniformLocation(S.progs.pts, "uDrift"), S.time * 0.6);
    gl.bindBuffer(gl.ARRAY_BUFFER, S.scene.dustBuf);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24);
    gl.drawArrays(gl.POINTS, 0, S.scene.dustCount);
    calls++;
    S.renderCalls = calls;
    S.rafId = requestAnimationFrame(renderFrame);
  }
  const MEMO_CLE = "vaisseau.3d.place";
  function placeActuelle() {
    const l = S.focus.lerp, fin = l ? S.focus.queue && S.focus.queue.length ? S.focus.queue[S.focus.queue.length - 1] : l.to : null;
    const c = fin || S.cam;
    const assis = ["canape", "couchette", "mur", "poste", "tabouret"].includes(S.focus.mode) ? S.focus.mode : null;
    return {
      code: (ROOMS[currentRoomId(c.x, c.z)] || ROOMS["CA-1"]).code,
      x: c.x,
      z: c.z,
      eyeY: assis ? c.eyeY : EYE_H,
      yaw: c.yaw,
      pitch: c.pitch,
      focus: assis,
      porte: S.porteCible
    };
  }
  function garderPlace() {
    if (!S.inited || S.failed) return;
    S.memo = placeActuelle();
    try {
      sessionStorage.setItem(MEMO_CLE, JSON.stringify(S.memo));
    } catch (e) {
    }
  }
  function lirePlace() {
    if (S.memo) return S.memo;
    try {
      const m = JSON.parse(sessionStorage.getItem(MEMO_CLE) || "null");
      if (m && typeof m.x === "number") return m;
    } catch (e) {
    }
    return null;
  }
  window.addEventListener("pagehide", () => {
    if (S.actif) garderPlace();
  });
  function materialiser() {
    S.arriveeT = 0;
    S.solH = SOCLE.h;
    const v = el("v3d-arrivee");
    if (!v) return;
    v.hidden = false;
    v.classList.remove("joue");
    void v.offsetWidth;
    v.classList.add("joue");
    clearTimeout(materialiser.t);
    materialiser.t = setTimeout(() => {
      v.hidden = true;
    }, SOCLE.duree * 1e3);
  }
  window.Visite3D = {
    /* Se connecter au vaisseau : oublie la place d'avant, la prochaine ouverture se fait sur le socle */
    connecter() {
      S.aConnecter = true;
      S.memo = null;
      S.porteCible = 0;
      S.porteP = 0;
      try {
        sessionStorage.removeItem(MEMO_CLE);
      } catch (e) {
      }
    },
    /* Aller dans une salle, à pied */
    marcherVers(code) {
      const r = ROOMS[code];
      if (!S.actif || !r || code === "CA-6" && etatAtelier() !== "eclaire") return;
      S.focus.mode = null;
      updateFocusBar();
      allerVers(code === "CA-1" ? -2.6 : r.spawn[0], code === "CA-1" ? 0.3 : r.spawn[1]);
    },
    ouvrir(salleId) {
      if (!S.inited && !S.failed) initGL();
      let raccourci = S.pq.aPlacer;
      try {
        raccourci = raccourci || sessionStorage.getItem("planque-aller");
      } catch (e) {
      }
      const memo = S.aConnecter ? null : lirePlace();
      const socle = S.aConnecter || !S.actif && !memo && !raccourci && !window.__sansSocle;
      S.aConnecter = false;
      if (S.actif && !socle && !raccourci) {
        updateRoomHeader();
        return;
      }
      if (socle) salleId = "CA-1";
      if (salleId === "CA-6" && etatAtelier() !== "eclaire") salleId = "CA-3";
      const target = ROOMS[salleId] || ROOMS["CA-1"];
      let reprise = !!memo;
      S.cam.x = target.spawn[0];
      S.cam.z = target.spawn[1];
      S.cam.eyeY = EYE_H;
      S.cam.yaw = target.spawn[2];
      S.cam.pitch = target.spawn[3];
      S.cam.fov = FOV_BASE;
      S.cam.targetFov = FOV_BASE;
      S.cam.speed = 0;
      S.focus.mode = null;
      S.focus.lerp = null;
      S.autoTarget = null;
      S.path = [];
      S.zoomAnchor = null;
      S.roomId = salleId === "PLANQUE" ? "PLANQUE" : target.code;
      if (reprise) {
        S.cam.x = memo.x;
        S.cam.z = memo.z;
        S.cam.eyeY = memo.eyeY || EYE_H;
        S.cam.yaw = memo.yaw;
        S.cam.pitch = memo.pitch;
        S.focus.mode = memo.focus || null;
        S.focus.queue = [];
        if (!S.memo && memo.porte) {
          S.porteCible = 1;
          S.porteP = 1;
        }
        S.roomId = currentRoomId(S.cam.x, S.cam.z);
      }
      let place = S.pq.aPlacer;
      try {
        if (!place && sessionStorage.getItem("planque-aller")) {
          place = sessionStorage.getItem("planque-aller");
          sessionStorage.removeItem("planque-aller");
        }
      } catch (e) {
      }
      S.pq.aPlacer = null;
      if (place) {
        S.focus.mode = null;
        S.porteCible = 1;
        if (place === "dedans") {
          S.porteP = 1;
          S.cam.x = 29;
          S.cam.z = 6.9;
          S.cam.yaw = Math.PI;
        } else {
          S.cam.x = 28.06;
          S.cam.z = 2.3;
          S.cam.yaw = Math.PI;
        }
        S.cam.pitch = 0.02;
      }
      if (socle) {
        const cvA = el("v3d-canvas");
        if (cvA && cvA.clientWidth < cvA.clientHeight) S.cam.yaw = 2;
        materialiser();
      }
      updateFocusBar();
      updateRoomHeader();
      updateMinimap();
      if (window.VaisseauApp && window.VaisseauApp.soraEveillee() && window.MurSora && window.MurSora.preparer3D && !S.murLoading) {
        S.murLoading = true;
        window.MurSora.preparer3D().then((res) => {
          if (res) S.murCanvas = res.canvas;
        });
      }
      if (!S.actif) {
        S.actif = true;
        S.lastTs = 0;
        if (!S.failed) S.rafId = requestAnimationFrame(renderFrame);
      }
    },
    fermer() {
      if (S.actif) garderPlace();
      S.actif = false;
      S.focus.mode = null;
      S.focus.lerp = null;
      updateFocusBar();
      if (S.rafId) {
        cancelAnimationFrame(S.rafId);
        S.rafId = 0;
      }
      const lbl = el("v3d-label");
      if (lbl) lbl.hidden = true;
    },
    teleporter(x, z, yaw = 0, pitch = 0) {
      S.cam.x = x;
      S.cam.z = z;
      S.cam.eyeY = EYE_H;
      S.cam.yaw = yaw;
      S.cam.pitch = pitch;
      S.cam.fov = FOV_BASE;
      S.cam.targetFov = FOV_BASE;
      S.cam.speed = 0;
      S.focus.mode = null;
      S.focus.lerp = null;
      S.autoTarget = null;
      S.path = [];
      S.zoomAnchor = null;
      updateFocusBar();
      updateRoomHeader();
      updateMinimap();
    },
    /* assis au poste terminal : le seul endroit de la 3D d'où l'on se connecte au terminal */
    auPoste() {
      return S.actif && S.focus.mode === "poste";
    },
    /* marcher jusqu'au poste, s'asseoir, mettre le casque et ouvrir le terminal à l'adresse voulue */
    allerAuPoste(cible) {
      if (S.actif) sAsseoirAuPoste(cible || true);
    },
    /* la salle où l'on a laissé le terrien dans la 3D (null s'il n'y est jamais venu dans cet onglet) */
    derniereSalle() {
      if (S.actif) return (ROOMS[S.roomId] || ROOMS["CA-1"]).code;
      const m = lirePlace();
      return m ? m.code : null;
    },
    disponible() {
      if (S.inited) return !S.failed;
      try {
        return !!document.createElement("canvas").getContext("webgl2");
      } catch (e) {
        return false;
      }
    },
    /* Le bon code a été tapé : la cloison s'ouvre (opts.devant / opts.dedans : où se placer si la visite n'est pas encore ouverte) */
    ouvrirPlanque(opts = {}) {
      try {
        localStorage.setItem(PQ.CLE, JSON.stringify({ ouvert: true }));
      } catch (e) {
      }
      S.porteCible = 1;
      if (S.focus.mode === "mur") {
        S.focus.mode = null;
        updateFocusBar();
      }
      if (!S.actif) S.pq.aPlacer = opts.dedans ? "dedans" : "devant";
    },
    etat() {
      return {
        actif: S.actif,
        webgl2: S.inited && !S.failed,
        salle: S.roomId,
        x: +S.cam.x.toFixed(3),
        z: +S.cam.z.toFixed(3),
        eyeY: +S.cam.eyeY.toFixed(3),
        yaw: +S.cam.yaw.toFixed(3),
        pitch: +S.cam.pitch.toFixed(3),
        fov: +S.cam.fov.toFixed(3),
        zoom: +(FOV_BASE / S.cam.fov).toFixed(2),
        focusMode: S.focus.mode,
        doorOpen1: +S.door1.toFixed(2),
        doorOpen2: +S.door2.toFixed(2),
        murJour: window.MurSora && window.MurSora.jourCourant ? window.MurSora.jourCourant() : 1,
        murExpand: +S.murExpand.toFixed(2),
        ecranWake: +S.ecranWake.toFixed(2),
        hoverId: S.hover ? S.hover.id : null,
        hoverLabel: S.hoverLabel,
        sol: S.floorHover ? { x: +S.floorHover.x.toFixed(2), z: +S.floorHover.z.toFixed(2) } : null,
        marche: S.autoTarget ? { x: +S.autoTarget.x.toFixed(2), z: +S.autoTarget.z.toFixed(2), reste: S.path.length } : null,
        renderCalls: S.renderCalls,
        porte: +S.porteP.toFixed(2),
        tiroirs: S.tiroirs.map((v) => +v.toFixed(2)),
        planque: S.pq.mode
      };
    }
  };
})();
(function() {
  const CLE = "coinces.v3d.guideReduit";
  function brancher() {
    const aide = document.getElementById("v3d-aide");
    const bouton = document.getElementById("v3d-aide-bouton");
    if (!aide || !bouton) return;
    function appliquer(reduit2) {
      aide.classList.toggle("reduit", reduit2);
      bouton.textContent = reduit2 ? "+" : "−";
      bouton.title = reduit2 ? "Afficher le guide" : "Réduire le guide";
      bouton.setAttribute("aria-expanded", reduit2 ? "false" : "true");
    }
    let reduit = false;
    try {
      reduit = localStorage.getItem(CLE) === "1";
    } catch (e) {
    }
    appliquer(reduit);
    bouton.addEventListener("pointerdown", (e) => e.stopPropagation());
    bouton.addEventListener("click", (e) => {
      e.stopPropagation();
      reduit = !aide.classList.contains("reduit");
      appliquer(reduit);
      try {
        localStorage.setItem(CLE, reduit ? "1" : "0");
      } catch (err) {
      }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", brancher);
  else brancher();
})();
