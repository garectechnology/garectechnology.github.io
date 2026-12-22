/* 3D model kola. Souřadnice v mm: x dopředu, y nahoru, z k pohonu. Počátek = osa zadního kola.
   Rám: rozměry ze STEP modelu. Osazení: zjednodušený tvar podle fotky. */
window.postavKolo = function (T, dil, M) {
  const V = (x, y, z = 0) => new T.Vector3(x, y, z), PI = Math.PI;
  let PX = 0, PY = 0; // posun předního kola a brzdy na osu vidlice
  const add = (id, geo, mat, tag) => { const m = new T.Mesh(geo, M(id, mat)); m.userData = { id, tag }; m.position.set(PX, PY, 0); dil(id).add(m); return m; };
  const inst = (id, geo, mat, mx, tag) => { const m = new T.InstancedMesh(geo, M(id, mat), mx.length); mx.forEach((a, i) => m.setMatrixAt(i, a)); m.userData = { id, tag }; m.position.set(PX, PY, 0); m.computeBoundingSphere(); dil(id).add(m); return m; };
  const valec = (a, b, r1, r2 = r1, seg = 40, otevr = false) => { // válec mezi body
    const d = b.clone().sub(a), g = new T.CylinderGeometry(r2, r1, d.length(), seg, 1, otevr);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()));
    const s = a.clone().add(b).multiplyScalar(.5); return g.translate(s.x, s.y, s.z);
  };
  const drat = (pts, r, n = 60, seg = 12, uzavr = false) => new T.TubeGeometry(new T.CatmullRomCurve3(pts, uzavr, 'centripetal'), n, r, seg, uzavr);
  // Plášť přes průřezy: {c střed, u, v osy, a, b poloosy, n hranatost}
  const plast = (S, seg = 32, det = 6) => {
    const R = [], N = (S.length - 1) * det;
    const cr = (f, t) => { const i = Math.min(S.length - 2, Math.floor(t)), k = t - i, p = j => f(S[Math.max(0, Math.min(S.length - 1, j))]);
      const a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); return b + .5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a))); };
    const vv = (key, t) => V(cr(s => s[key].x, t), cr(s => s[key].y, t), cr(s => s[key].z, t));
    const pos = [], uv = [], ix = [];
    for (let i = 0; i <= N; i++) {
      const t = i / det, c = vv('c', t), u = vv('u', t).normalize(), v = vv('v', t).normalize(), a = Math.max(.01, cr(s => s.a, t)), b = Math.max(.01, cr(s => s.b, t)), n = 2 / cr(s => s.n || 2, t);
      for (let j = 0; j <= seg; j++) { const f = j / seg * 2 * PI, C = Math.cos(f), Z = Math.sin(f);
        const p = c.clone().addScaledVector(u, a * Math.sign(C) * Math.abs(C) ** n).addScaledVector(v, b * Math.sign(Z) * Math.abs(Z) ** n);
        pos.push(p.x, p.y, p.z); uv.push(j / seg, i / N); }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    for (const [o, sgn] of [[0, 1], [N * (seg + 1), -1]]) { const k = pos.length / 3, c = sgn > 0 ? S[0].c : S[S.length - 1].c; pos.push(c.x, c.y, c.z); uv.push(.5, .5);
      for (let j = 0; j < seg; j++) sgn > 0 ? ix.push(k, o + j, o + j + 1) : ix.push(k, o + j + 1, o + j); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); g.userData.prst = (N + 1) * (seg + 1);
    return g;
  };
  const deska = (sh, h, x, y, z, bev = .4, cs = 10) => new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, curveSegments: cs }).translate(x, y, z);
  const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
  const bin = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)).buffer;

  /* ---------- rám ---------- */
  const OS = V(0, 0), STR = V(418.68, -73), HD = V(870.67, 362.19), hs = V(-.3007, .9537), HH = HD.clone().addScaledVector(hs, 170.5);
  const st = V(-.284, .9588), SH = V(261.27, 458.43), tt = V(.9919, .1269), dt = V(.6687, .7435);
  const ttA = V(272.8, 425.1), ttB = V(831, 496.5), dtB = V(856, 413.2);
  add('ram', valec(STR, SH, 15.9), 'ocel'); add('ram', valec(ttA.clone().addScaledVector(tt, 5), ttB, 12.7), 'ocel'); add('ram', valec(STR, dtB, 17.5), 'ocel');
  { // hlavová trubka, dutá
    const g = valec(HD, HH, 28.75, 28.75, 64, true); add('ram', g, 'ocel');
    for (const [p, s] of [[HD, -1], [HH, 1]]) { const r = new T.RingGeometry(22.5, 28.75, 48); r.applyQuaternion(new T.Quaternion().setFromUnitVectors(Z, hs.clone().multiplyScalar(s))); r.translate(p.x, p.y, p.z); add('ram', r, 'ocel'); }
  }
  { const g = valec(V(418.68, -73, -34), V(418.68, -73, 34), 25, 25, 48, true); add('ram', g, 'ocel');
    for (const s of [-1, 1]) { const r = new T.RingGeometry(20, 25, 48); if (s < 0) r.rotateY(PI); r.translate(418.68, -73, 34 * s); add('ram', r, 'ocel'); } }
  for (const s of [-1, 1]) {
    add('ram', valec(V(8.2, 13.4, 84 * s), V(52.4, 82, 75.9 * s), 6), 'ocel');
    add('ram', valec(V(52.4, 82, 75.9 * s), V(266, 416.5, 8.5 * s), 6), 'ocel');
    const k = new T.SphereGeometry(6, 20, 14); k.translate(52.4, 82, 75.9 * s); add('ram', k, 'ocel');
    const q = new T.CylinderGeometry(17.5, 17.5, 11, 40); q.rotateX(PI / 2); q.translate(1, 0, 77 * s); add('ram', q, 'ocel');
    // řetězová vzpěra: průřezy odečtené ze STEP
    const rv = [[17, -3, 83, 7, 7], [80, -13.5, 73.5, 8.2, 8.2], [140, -24.5, 60, 10.5, 8.3], [200, -35, 48, 13, 7.8], [260, -45.5, 41.5, 14, 8], [320, -56, 35, 14.6, 8.2], [370, -64.5, 25, 15, 7.8], [405, -70.5, 13, 15, 8]];
    add('ram', plast(rv.map(([x, y, z, a, b], i) => { const p = rv[Math.max(0, i - 1)], n = rv[Math.min(rv.length - 1, i + 1)], d = V(n[0] - p[0], n[1] - p[1], (n[2] - p[2]) * s).normalize(); const up = Y.clone().addScaledVector(d, -d.y).normalize(); return { c: V(x, y, z * s), u: up, v: d.clone().cross(up), a, b }; }), 28, 6), 'ocel');
  }
  // mosazné přechody: trubka (osa o,d,r) do válce (bod m, osa n, R)
  const spoj = (o, d, r, m, n, R, f = 9, id = 'ram') => {
    d = d.clone().normalize(); n = n.clone().normalize(); const e1 = (Math.abs(d.z) < .9 ? Z : Y).clone().cross(d).normalize(), e2 = d.clone().cross(e1), P = [], I = [], S = 64, K = 8;
    for (let i = 0; i <= S; i++) { const a = i / S * 2 * PI, e = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a));
      const q = o.clone().addScaledVector(e, r).sub(m), q2 = q.clone().addScaledVector(n, -q.dot(n)), d2 = d.clone().addScaledVector(n, -d.dot(n));
      const A = d2.dot(d2), B = 2 * q2.dot(d2), C = q2.dot(q2) - R * R, D = Math.max(0, B * B - 4 * A * C), t = (-B + Math.sqrt(D)) / (2 * A);
      const c = o.clone().addScaledVector(e, r).addScaledVector(d, t), p1 = c.clone().addScaledVector(d, f).addScaledVector(e, .15);
      let p2 = c.clone().addScaledVector(e, f); const w = p2.clone().sub(m), ax = n.clone().multiplyScalar(w.dot(n)), rd = w.clone().sub(ax).setLength(R + .15); p2 = m.clone().add(ax).add(rd);
      for (let j = 0; j <= K; j++) { const k = j / K, g = c.clone().addScaledVector(e, .6).addScaledVector(d, .6); const x = p1.clone().multiplyScalar((1 - k) ** 2).addScaledVector(g, 2 * k * (1 - k)).addScaledVector(p2, k * k); P.push(x.x, x.y, x.z); } }
    for (let i = 0; i < S; i++) for (let j = 0; j < K; j++) { const a = i * (K + 1) + j, b = a + K + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); add(id, g, 'mosaz');
  };
  spoj(ttA, tt, 12.7, SH, st, 15.9); spoj(ttB, tt.clone().negate(), 12.7, HD, hs, 28.75); spoj(dtB, dt.clone().negate(), 17.5, HD, hs, 28.75, 10);
  spoj(STR, dt, 17.5, STR, Z, 25, 10); spoj(STR, st, 15.9, STR, Z, 25, 10);
  for (const s of [-1, 1]) { spoj(V(266, 416.5, 8.5 * s), V(52.4 - 266, 82 - 416.5, 67.4 * s), 6, SH, st, 15.9, 6);
    spoj(V(0, 0, 84 * s).setY(.8), V(44.2, 68.6, -8.1 * s), 6, V(1, 0, 77 * s), Z, 17.5, 5); spoj(V(0, 0, 85.6 * s), V(63, -10.5, -9.5 * s), 7.1, V(1, 0, 77 * s), Z, 17.5, 5); }
  // nálepky na trubkách
  const L = new T.TextureLoader(), tex = f => { const t = L.load(f, () => window.prekresli && window.prekresli()); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const nalepka = (f, o, d, r, u0, u1, v0, v1, stred, otoc) => { // stred = směr, kam míří v=0
    d = d.clone().normalize(); const e = stred.clone().addScaledVector(d, -stred.dot(d)).normalize(), q = d.clone().cross(e).multiplyScalar(otoc ? -1 : 1), P = [], U = [], I = [], S = 40, N = [], R = r + .25;
    for (let i = 0; i <= S; i++) for (let j = 0; j < 2; j++) { const a = (v0 + (v1 - v0) * i / S) / r, n = e.clone().multiplyScalar(Math.cos(a)).addScaledVector(q, -Math.sin(a)), p = o.clone().addScaledVector(d, j ? u1 : u0).addScaledVector(n, R); P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); U.push(j, i / S); }
    for (let i = 0; i < S; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I);
    const m = add('ram', g, 'nalepka'); m.material = m.material.clone(); m.material.map = tex(f); return m;
  };
  // v roste doleva od směru osy při pohledu od pohonu
  nalepka('n-dt.png', STR, dt, 17.5, 365, 632, -7, 47, Z, false);
  { const a = V(52.4, 82, 75.9), b = V(266, 416.5, 8.5), d = b.clone().sub(a).normalize(); nalepka('n-ss.png', b, d, 6, -205, -5, -9, 9, Z, false); }
  nalepka('n-st.png', STR, st, 15.9, 76, 388, -13, 13, X, false);
  nalepka('n-ht.png', HD, hs, 28.75, 0, 172, -27, 27, X, false);
  nalepka('n-tt.png', ttA, tt, 12.7, 26, 136, -9, 9, Y, false);

  /* ---------- hlavové složení, vidlice ---------- */
  const naHlave = t => HD.clone().addScaledVector(hs, t);
  add('hlavove', valec(naHlave(-1), naHlave(0), 28.95, 28.95, 64), 'nerez');
  // přední osa vychází z výkresu vidlice (385 mm podél osy řízení, předstih 51) a 1 mm nerezového kroužku
  const OX = -3.6, OY = 9.4, KOR = naHlave(-1), FO = V(1039 + OX, OY);
  { const mat4 = new T.Matrix4().makeRotationZ(Math.atan2(.3007, .9537)).setPosition(KOR.x, KOR.y, 0);
    for (const k in window.VIDLICE) { const [p, n, ix] = VIDLICE[k].map(bin), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(p), x => x / 50), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(new Int8Array(n), x => x / 127), 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(ix), 1)); g.applyMatrix4(mat4); add('vidlice', g, k === 'L' || k === 'K' ? 'matny' : k);
      if (k === 'L') { // nálepka promítnutá z boku
        const h = g.clone(), P = h.attributes.position, N = h.attributes.normal, U = [], I = [], q = g.index.array;
        for (let i = 0; i < P.count; i++) { U.push((P.getX(i) - FO.x + 84) / 80, (P.getY(i) - FO.y - 16) / 122); P.setXYZ(i, P.getX(i) + N.getX(i) * .2, P.getY(i) + N.getY(i) * .2, P.getZ(i) + N.getZ(i) * .2); }
        for (let i = 0; i < q.length; i += 3) { const t = [q[i], q[i + 1], q[i + 2]]; if (t.every(v => P.getZ(v) > 30 && N.getZ(v) > .05 && U[v * 2] > -.5 && U[v * 2] < 1.5 && U[v * 2 + 1] > -.2 && U[v * 2 + 1] < 1.3)) I.push(...t); }
        h.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); h.setIndex(I); const m = add('vidlice', h, 'nalepka'); m.material = m.material.clone(); m.material.map = tex('n-vi.png'); } } }

  /* ---------- kola ---------- */
  const kanvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
  const dezen = kanvas(64, 64, g => { g.fillStyle = '#666'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#fff'; g.lineWidth = 9; for (let i = -64; i < 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); g.beginPath(); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke(); } });
  for (const [x, zadni] of [[0, 1], [1039, 0]]) {
    [PX, PY] = zadni ? [0, 0] : [OX, OY];
    const rot = (pts, seg = 128) => { const g = new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg); g.rotateX(PI / 2); g.translate(x, 0, 0); return g; };
    add('kola', rot([[276, 0], [277, 4], [281, 8], [289, 11.4], [300, 13.8], [309, 15], [317, 15], [318, 13], [317, 0], [318, -13], [317, -15], [309, -15], [300, -13.8], [289, -11.4], [281, -8], [277, -4], [276, 0]]), 'karbon');
    const pl = []; for (let i = 0; i <= 28; i++) { const a = PI * (1.2 - i / 28 * 2.4) ; pl.push([329.5 + 18.3 * Math.cos(a) * (Math.cos(a) > 0 ? 1 : .95), 18.3 * Math.sin(a)]); }
    const bok = pl.filter(p => p[0] < 337), hor = pl.filter(p => p[0] >= 334);
    for (const s of [1, -1]) add('plaste', rot(bok.filter(p => p[1] * s > 0)), 'guma');
    { const g = rot(hor, 180), m = add('plaste', g, 'behoun'); m.material.bumpMap = dezen; dezen.repeat.set(230, 5); m.material.bumpScale = 1.6; }
    const hz = zadni ? [-64, 60] : [-49, 49], f = zadni ? [-34, 17] : [-29, 36];
    add('kola', rot([[6.5, hz[0]], [10, hz[0]], [13, hz[0] + 4], [13, f[0] - 5], [20, f[0] - 2], [20, f[0] + 2], [12.5, f[0] + 7], [12.5, f[1] - 7], [20, f[1] - 2], [20, f[1] + 2], [13, f[1] + 5], [13, hz[1] - 3], [9, hz[1]], [6.5, hz[1]]], 48), 'cerna');
    const mx = [], nip = []; const o = new T.Object3D();
    for (let i = 0; i < 24; i++) { const s = i % 2, a = i / 24 * 2 * PI + .13, k = (i >> 1) % 2 ? 1 : -1, b = a + k * 1.15;
      const p = V(x + 20 * Math.cos(b), 20 * Math.sin(b), f[s] + k * 1.6), q = V(x + 277 * Math.cos(a), 277 * Math.sin(a), s ? 2 : -2), d = q.clone().sub(p);
      o.position.copy(p).add(q).multiplyScalar(.5); o.quaternion.setFromUnitVectors(Y, d.clone().normalize()); o.scale.set(1, d.length(), 1); o.updateMatrix(); mx.push(o.matrix.clone()); o.position.copy(q).addScaledVector(d, -7 / d.length()); o.scale.set(1.9, 14, 1.9); o.updateMatrix(); nip.push(o.matrix.clone()); }
    const sg = new T.CylinderGeometry(1, 1, 1, 6); inst('kola', sg, 'drat', mx); inst('kola', sg, 'cerna', nip);
    const ven = -PI / 2 * (zadni ? -1 : 1); add('kola', valec(V(x + 276 * Math.cos(ven), 276 * Math.sin(ven)), V(x + 246 * Math.cos(ven), 246 * Math.sin(ven)), 2.6, 2), 'cerna');
  }

  /* ---------- kotouče a třmeny ---------- */
  const kotouc = (id, x, R, z) => { // model GPT: Z modelu míří ven z kola, na kole je to -Z
    for (const m in KOTOUCE[R > 75 ? 'P' : 'Z']) { const [p, n, ix] = KOTOUCE[R > 75 ? 'P' : 'Z'][m].map(bin), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(p), x => x / 200), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(new Int8Array(n), x => x / 127), 3)); const I = new Uint16Array(ix); for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } g.setIndex(new T.BufferAttribute(I, 1));
      add(id, g.applyMatrix4(new T.Matrix4().makeScale(1, 1, -1).setPosition(x, 0, z)), m === 'krnerez' ? 'brzdna' : m); }
  };
  kotouc('kotoucP', 1039, 80, -42); [PX, PY] = [0, 0]; kotouc('kotoucZ', 0, 70, -57);
  // třmeny: u = směr k hadici, v = od rámu ven, osa Z modelu míří ven z kola (proto -Z)
  const trmen = (co, c, u, v, had) => {
    const mt = new T.Matrix4().makeBasis(u.normalize().negate(), v.normalize(), V(0, 0, -1)).setPosition(c);
    for (const m in TRMENY[co]) { const [p, n, ix] = TRMENY[co][m].map(bin), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(p), x => x / 100), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(new Int8Array(n), x => x / 127), 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(ix), 1)); add('sada', g.applyMatrix4(mt), m, 'trmen' + co); }
    add('sada', new T.TubeGeometry(new T.CatmullRomCurve3(had.map(a => V(...a).applyMatrix4(mt))), 48, 2.5, 12), 'gumaH', 'trmen' + co);
  };
  trmen('P', V(1035.4 - .472 * 70 - .882 * 11.9, 9.4 + .882 * 70 - .472 * 11.9, -54), V(-.472, .882), V(-.882, -.472), [[-19, 14, -14], [-30, 14, -12], [-44, 11, -7], [-60, 3, -6], [-84, -16, -6]]);
  trmen('Z', V(58.5, 1.1, -69), V(.985, -.172), V(.172, .985), [[-19, 11, -16], [-30, 12, -15], [-48, 9, -13], [-74, 0, -11], [-100, -12, -10]]);
  for (const [a, b] of [[67.4, 74.8], [33.9, 41.3]]) { const m = (a + b) / 2; add('ram', valec(V(m - 1, -18, -64), V(m + 1.5, 2, -64), 7.2, 7.2, 24), 'ocel'); }

  /* ---------- pohon ---------- */
  const zub = n => n * 12.7 / (2 * PI), ozub = (n, vnitr, plne) => { const r = zub(n), sh = new T.Shape(), K = n * 6; for (let i = 0; i <= K; i++) { const a = i / K * 2 * PI, f = [-3.4, -2.6, 2.2, 3.1, 2.2, -2.6][i % 6]; sh[i ? 'lineTo' : 'moveTo']((r + f) * Math.cos(a), (r + f) * Math.sin(a)); }
    if (vnitr) { const h = new T.Path(); h.absarc(0, 0, vnitr, 0, 2 * PI, true); sh.holes.push(h); } return sh; };
  const kaz = [10, 11, 13, 15, 17, 19, 21, 24, 28, 32, 38, 44], kz = i => 61 - i * 3.35;
  for (const m in window.KAZETA) { const [p, n, ix] = KAZETA[m].map(bin), g = new T.BufferGeometry(), P = new Int16Array(p); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(P, x => x / 300), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(new Int8Array(n), x => x / 127), 3)); g.setIndex(new T.BufferAttribute(P.length / 3 > 65535 ? new Uint32Array(ix) : new Uint16Array(ix), 1)); add('kazeta', g, m); } // kazeta GPT: 10 z. v z = 65,5, 44 z. v z = 25,35
  // kliky: šedé lesklé ramena, matný převodník, černé logo na klice (podle fotky)
  for (const k in window.KLIKY) { const [p, n, ix] = KLIKY[k].map(bin), pos = Float32Array.from(new Int16Array(p), x => x / 100), I = new Uint16Array(ix);
    const stary = i => [0, 1, 2].every(j => { const v = I[i + j] * 3; return pos[v + 2] > 60 && Math.hypot(pos[v], pos[v + 1]) < 16.5; }), J = []; for (let i = 0; i < I.length; i += 3) if (!stary(i)) J.push(I[i], I[i + 1], I[i + 2]); const I2 = new Uint16Array(J);
    const dily = k === 'cerna' ? (() => { const a = [], b = []; for (let i = 0; i < I2.length; i += 3) (pos[I2[i] * 3 + 2] > 60 || pos[I2[i + 1] * 3 + 2] > 60 ? a : b).push(I2[i], I2[i + 1], I2[i + 2]); return [[a, 'cerna'], [b, 'prevodnik']]; })() : k === 'lesk' ? (() => { const A = [], B = [], C2 = []; for (let i = 0; i < I2.length; i += 3) { let x = 0, y = 0, z = 0; for (let j = 0; j < 3; j++) { const v = I2[i + j] * 3; x += pos[v] / 3; y += pos[v + 1] / 3; z += pos[v + 2] / 3; } const r = Math.hypot(x, y);
      (z < 30 ? A : r < 27 && z > 53 ? C2 : x > -28 && Math.abs(y) < 24 && z > 53 ? A : r < 92 ? B : A).push(I2[i], I2[i + 1], I2[i + 2]); } return [[A, 'klika'], [B, 'prevodnik'], [C2, 'lesk']]; })() : [[I2, k]];
    for (const [q, m] of dily) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos.slice(), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(new Int8Array(n), x => x / 127), 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(q), 1)); add('kliky', g.translate(418.68, -73, 0), m); } }
  { // potisk převodníku: SRAM a 42T X-SYNC kolem 10. hodiny, tenká linka u vnitřního okraje
    const R = 84, px = 12, c = kanvas(2 * R * px, 2 * R * px, g => { g.translate(R * px, R * px);
      g.strokeStyle = 'rgba(210,210,215,.4)'; g.lineWidth = .45 * px; g.beginPath(); g.arc(0, 0, 72 * px, 0, 2 * PI); g.stroke();
      const st = d => d * PI / 180, oblouk = (t, a0, r, vel, w) => { g.font = `${w} ${vel * px}px Arial, sans-serif`; let a = st(a0); for (const ch of t) { const s = g.measureText(ch).width; a += s / 2 / (r * px); g.save(); g.rotate(a); g.translate(0, -r * px); g.fillText(ch, -s / 2, 0); g.restore(); a += s / 2 / (r * px) + .012; } return a * 180 / PI; };
      g.fillStyle = '#efefef'; const e = oblouk('SRAM', 286, 74.3, 6.6, 900), s0 = e + 3, b1 = oblouk('42T', s0 + 1.3, 74.9, 3, 700), b2 = oblouk('X-SYNC', b1 + 2.4, 74.9, 3, 800);
      g.strokeStyle = '#efefef'; g.lineWidth = .32 * px; const r1 = 73.7 * px, r2 = 78.3 * px, k = d => st(d) - PI / 2, A = k(s0), B = k(b2 + 1.1), Mi = k(b1 + 1.2);
      g.beginPath(); g.arc(0, 0, r1, A, B); g.arc(0, 0, r2, B, A, true); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(r1 * Math.cos(Mi), r1 * Math.sin(Mi)); g.lineTo(r2 * Math.cos(Mi), r2 * Math.sin(Mi)); g.stroke(); });
    c.wrapS = c.wrapT = T.ClampToEdgeWrapping; const rg = new T.RingGeometry(70, 83.5, 160, 1), m = add('kliky', rg.translate(418.68, -73, 51.55), 'nalepka'); m.material = m.material.clone(); m.material.color.set(0xffffff); m.material.map = c; }
  { // krytka DUB: hliník, šestihran 8 mm, nápisy
    const C = V(418.68, -73), t = kanvas(512, 512, g => { const q = g.createRadialGradient(256, 256, 20, 256, 256, 256); q.addColorStop(0, '#d9d9db'); q.addColorStop(.85, '#c4c4c7'); q.addColorStop(1, '#9a9a9e'); g.fillStyle = q; g.fillRect(0, 0, 512, 512);
      g.fillStyle = '#3a3a3e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 78px Arial'; g.fillText('dub', 256, 128); g.save(); g.translate(256, 384); g.rotate(PI); g.fillText('dub', 0, 0); g.restore();
      g.font = '600 30px Arial'; g.save(); g.translate(120, 280); g.rotate(-PI / 2); g.fillText('54N·m', 0, 0); g.restore(); g.save(); g.translate(392, 256); g.rotate(PI / 2); g.fillText('8mm HEX', 0, 0); g.restore();
      g.strokeStyle = '#3a3a3e'; g.lineWidth = 4; g.beginPath(); g.moveTo(118, 220); g.lineTo(118, 175); g.stroke(); g.beginPath(); g.moveTo(108, 188); g.lineTo(118, 170); g.lineTo(128, 188); g.stroke(); });
    t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
    add('kliky', valec(V(C.x, C.y, 66), V(C.x, C.y, 72.9), 17, 17, 64), 'alu');
    const kr = new T.Shape(); kr.absarc(0, 0, 16.2, 0, 2 * PI); const h = new T.Path(); for (let i = 0; i <= 6; i++) { const a = i / 6 * 2 * PI + PI / 6; h[i ? 'lineTo' : 'moveTo'](4.62 * Math.cos(a), 4.62 * Math.sin(a)); } kr.holes.push(h);
    const f = new T.ShapeGeometry(kr, 48), P = f.attributes.position, U = []; for (let i = 0; i < P.count; i++) U.push(P.getX(i) / 34 + .5, P.getY(i) / 34 + .5); f.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    const m = add('kliky', f.translate(C.x, C.y, 73.6), 'alu'); m.material = m.material.clone(); m.material.map = t; m.material.color.set(0xffffff);
    add('kliky', new T.TorusGeometry(16.4, .75, 10, 64).translate(C.x, C.y, 72.9), 'alu');
    add('kliky', new T.CylinderGeometry(4.62, 4.62, 6, 6).rotateX(PI / 2).rotateZ(PI / 6).translate(C.x, C.y, 70.4), 'hex'); }
  for (const s of [-1, 1]) {
    const pd = PEDALY[s > 0 ? 'R' : 'L']; for (const c in pd) { const [p, n, ix] = pd[c].map(bin), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(p), x => x / 100), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(new Int8Array(n), x => x / 127), 3)); const I = new Uint16Array(ix); if (s < 0) for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } g.setIndex(new T.BufferAttribute(I, 1)); add('pedaly', g.applyMatrix4(new T.Matrix4().makeScale(1, 1, s).setPosition(418.68 + 170 * s, -73, 75 * s)), c); }
    add('stred', valec(V(418.68, -73, 34 * s), V(418.68, -73, 42 * s), 25.5, 24.5, 48), 'cerna');
  }
  // řetěz: pás přes čtyři kružnice
  const PU = V(-.4, -80.8), PL = V(-22.6, -152.9); // kladky přehazovačky v2
  { const K = [{ c: STR, r: zub(42), s: 1 }, { c: OS, r: zub(19), s: 1 }, { c: PU, r: zub(12), s: -1 }, { c: PL, r: zub(15), s: 1 }], Q = [];
    const tg = K.map((a, i) => { const b = K[(i + 1) % 4], d = b.c.clone().sub(a.c), l = Math.hypot(d.x, d.y), th = Math.atan2(d.y, d.x) - Math.asin((b.s * b.r - a.s * a.r) / l), n = V(-Math.sin(th), Math.cos(th)); return { p: a.c.clone().addScaledVector(n, -a.s * a.r), q: b.c.clone().addScaledVector(n, -b.s * b.r) }; });
    K.forEach((k, i) => { const a = tg[(i + 3) % 4].q, b = tg[i].p; let a0 = Math.atan2(a.y - k.c.y, a.x - k.c.x), a1 = Math.atan2(b.y - k.c.y, b.x - k.c.x); if (k.s > 0) while (a1 < a0) a1 += 2 * PI; else while (a1 > a0) a1 -= 2 * PI;
      const N = Math.ceil(Math.abs(a1 - a0) * k.r / 3); for (let j = 0; j <= N; j++) { const f = a0 + (a1 - a0) * j / N; Q.push(V(k.c.x + k.r * Math.cos(f), k.c.y + k.r * Math.sin(f), 47.5)); }
      const m = Math.ceil(tg[i].p.distanceTo(tg[i].q) / 4); for (let j = 1; j < m; j++) { const v = tg[i].p.clone().lerp(tg[i].q, j / m); v.z = 47.5; Q.push(v); } });
    Q.push(Q[0].clone()); const len = [0]; for (let i = 1; i < Q.length; i++) len.push(len[i - 1] + Q[i].distanceTo(Q[i - 1])); const tot = len[len.length - 1], N = 2 * Math.round(tot / 25.4), bod = s => { s = (s % tot + tot) % tot; let i = 1; while (len[i] < s) i++; return Q[i - 1].clone().lerp(Q[i], (s - len[i - 1]) / (len[i] - len[i - 1])); };
    // články GPT: vnitřní a vnější se střídají, jeden vnější je spojka PowerLock
    const G = {}; for (const c in RETEZ) { const [p, n, ix] = RETEZ[c].map(bin), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(p), x => x / 1000), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(new Int8Array(n), x => x / 127), 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(ix), 1)); G[c] = g; }
    const S = { I: [], O: [], S: [] }, o = new T.Object3D();
    for (let i = 0; i < N; i++) { const a = bod(i * tot / N), b = bod((i + 1) * tot / N); o.position.copy(a); o.rotation.set(0, 0, Math.atan2(b.y - a.y, b.x - a.x)); o.scale.set(a.distanceTo(b) / 12.7, 1, 1); o.updateMatrix(); S[i % 2 ? (i === N - 7 ? 'S' : 'O') : 'I'].push(o.matrix.clone()); }
    for (const c in G) inst('retez', G[c], c[1] === 'd' ? 'retez' : 'nerez', S[c[0]]);
    const P = []; for (let i = 0; i < 160; i++) P.push(bod(i * tot / 160)); const g = new T.TubeGeometry(new T.CatmullRomCurve3(P, true), 320, 8, 6, true); const m = new T.Mesh(g, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true })); m.userData = { id: 'retez', slepy: 1 }; m.renderOrder = -1; dil('retez').add(m);
  }
  // přehazovačka
  add('ram', plast([[V(0, 4), 13, 4], [V(-5, -12), 11, 4], [V(-11, -29), 10, 5], [V(-12, -38), 6, 4]].map(([c, a, b]) => ({ c: c.setZ(80), u: X, v: Z, a, b, n: 2.6 })), 24, 6), 'cerna');
  { // přehazovačka GPT v2, napasovaná na fotku (posun +22 / +6 mm, natočení −4,5°); počátek = osa kola, +1 mm k řetězu
    for (const m in window.PREHAZKA) { const [p, n, ix] = PREHAZKA[m].map(bin), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(p), x => x / 100), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(new Int8Array(n), x => x / 127), 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(ix), 1)); add('sada', g.translate(0, 0, .5), m, 'prehazka'); }
    // kabel z konektoru na přehazovačce do rámu (baterie je v sedlové trubce)
    add('sada', drat([[-54.7, -25, 80], [-55.5, -15, 82], [-52, 2, 86], [-42, 20, 90], [-24, 34, 92], [2, 28, 93], [14, 10, 93], [20, 1, 92], [26, -4, 88], [31, -6, 82]].map(p => V(...p)), 1.5, 80, 8), 'cerna', 'prehazka');
  }
  add('osa', valec(V(0, 0, -85), V(0, 0, 85), 6), 'cerna'); add('osa', valec(V(0, 0, 82), V(0, 0, 86.5), 9, 8.4, 28), 'cerna'); add('osa', valec(V(0, 0, -86), V(0, 0, -82), 8.4, 9, 28), 'cerna');

  /* ---------- kokpit ---------- */
  // závity omotávky: plynulý náběh a ostrá hrana překryvu
  const zavit = kanvas(256, 8, g => { const q = g.createLinearGradient(0, 0, 256, 0); q.addColorStop(0, '#222'); q.addColorStop(.05, '#bbb'); q.addColorStop(.2, '#ddd'); q.addColorStop(.985, '#888'); q.addColorStop(1, '#222'); g.fillStyle = q; g.fillRect(0, 0, 256, 8); });
  const zavitB = kanvas(256, 8, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 8); g.fillStyle = '#333'; g.fillRect(251, 0, 5, 8); });
  const zrnko = kanvas(64, 64, g => { g.fillStyle = '#333'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff'; for (const [x, y] of [[16, 16], [48, 48]]) { g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); } });
  for (const k in window.KOKPIT) { // karbon a omotávka z kokpit.js
    const [p, n, ix] = KOKPIT[k].map(bin), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(p), x => x / 50), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(new Int16Array(n), x => x / 32767), 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(ix), 1)); 
    const uv = KOKPIT[k][3] && new Float32Array(bin(KOKPIT[k][3])); if (uv) g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    const m = add({ paska: 'omotavka', lepenka: 'omotavka', podlozky: 'hlavove', vicko: 'jezek' }[k] || 'riditka', g.translate(900, 550, 0), { predstavec: 'matkarbon', podlozky: 'matkarbon', vicko: 'matkarbon', zrno: 'matkarbon', kresba: 'nalepka' }[k] || k);
    if (k === 'paska') { // struktura BUCKLOS (GPT) natažená podél pásky; u = podél (25,2 mm), v = jeden závit s přesahem
      const t = (f, srgb) => { const x = L.load(f, () => window.prekresli && window.prekresli()); x.wrapS = x.wrapT = T.RepeatWrapping; x.anisotropy = 8; if (srgb) x.colorSpace = T.SRGBColorSpace; return x; };
      m.material = m.material.clone(); m.material.normalMap = t('omot-n.png'); m.material.normalScale.set(1, 1); m.material.roughnessMap = t('omot-r.png'); m.material.roughness = 1; m.material.map = t('omot-c.png', 1); m.material.color.set(0x8c8c8c); }
    if (k === 'zrno') { m.material = m.material.clone(); m.material.bumpMap = zrnko; m.material.bumpScale = 2.5; }
    if (k === 'kresba') { m.material = m.material.clone(); m.material.map = tex('n-ri.png'); } }
  for (const s of [-1, 1]) {
    { const e = V(845.7, 469.0, 210 * s); add('spuntiky', valec(e.clone().add(V(1, .1)), e.clone().add(V(-3, -.26)), 14.6, 13.2, 32), 'cerna'); }
    // páka: počátek modelu = střed objímky, na řidítkách natočená o 13,3° a 1,14× (podle fotky)
    for (const k in window.PAKY) { const text = k[0] === 'T'; if (text && s < 0) continue; // nápisy by vlevo byly zrcadlově
      const [p, n, ix] = PAKY[k].map(bin), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(p), x => x / 100), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(new Int8Array(n), x => x / 127), 3)); const I = new Uint16Array(ix); if (s < 0) for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } g.setIndex(new T.BufferAttribute(I, 1));
      g.applyMatrix4(new T.Matrix4().makeRotationZ(.232).scale(V(1.14, 1.14, 1.08 * s)).setPosition(958, 565.5, 210 * s)); add('sada', g, text ? k.slice(1) : k, 'paky'); }
  }
  for (const t of [45.5, 62.5]) for (const s of [-1, 1]) { // šrouby objímky, zapuštěné z obou stran
    const q = naHlave(170.5 + t).add(V(-.9537 * 19.9, -.3007 * 19.9)), v = (z0, z1, r0, r1, n, m) => { const a = q.clone(), b = q.clone(); a.z = z0 * s; b.z = z1 * s; add('riditka', valec(a, b, r0, r1, n), m); };
    v(8, 14, 3.6, 3.4, 32, 'cerna'); v(14, 14.08, 2, 2, 6, 'guma'); }
  { const a = t => naHlave(170.5 + t); add('jezek', valec(a(74), a(77.7), 6.3, 6.1, 40), 'cerna'); add('jezek', valec(a(77.7), a(77.78), 2.9, 2.9, 6), 'guma'); }

  /* ---------- sezení ---------- */
  const naSed = t => SH.clone().addScaledVector(st, t);
  add('redukce', valec(naSed(0), naSed(2.5), 16.6, 16.2, 40), 'ocel'); 
  { const mt = new T.Matrix4().makeBasis(V(st.y, -st.x, 0), st.clone(), V(0, 0, 1)).setPosition(SH); // objímka a sedlovka GPT: Y podél osy trubky, X dopředu
    for (const m in SEDLOVKA) { const [p, n, ix] = SEDLOVKA[m].map(bin), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(p), x => x / 100), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(new Int8Array(n), x => x / 127), 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(ix), 1)); add('sedlovka', g.applyMatrix4(mt), m === 'karbon' ? 'matny' : m); }
    for (const m in OBJIMKA) { const [p, n, ix] = OBJIMKA[m].map(bin), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(p), x => x / 1000), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(new Int8Array(n), x => x / 127), 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(ix), 1)); add('objimka', g.applyMatrix4(mt), m); } }
  { // sedlo: sklon 3,5° špičkou dolů podle fotky
    const top = naSed(186), mat4 = new T.Matrix4().makeRotationZ(-.061).setPosition(top.x + 2, top.y + 3, 0);
    for (const k in window.SEDLO) { const [p, n, ix, uv] = SEDLO[k].map(bin), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(p), x => x / 100), 3)); g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(new Int8Array(n), x => x / 127), 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(ix), 1)); if (uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2));
      const m = add('sedlo', g.applyMatrix4(mat4), k); if (uv) { const t = f => { const x = L.load(f, () => window.prekresli && window.prekresli()); x.flipY = false; x.wrapS = x.wrapT = T.RepeatWrapping; x.anisotropy = 8; return x; }; m.material.map = t('sedlo-c.png'); m.material.map.colorSpace = T.SRGBColorSpace; m.material.normalMap = t('sedlo-n.png'); m.material.normalScale.set(.9, .9); } }
    // zámek sedlovky je teď součástí modelu sedlovky
  }

  /* ---------- klece ---------- */
  const klec = (o, d, r) => { d = d.clone().normalize(); const n = d.clone().cross(Z); if (d.x > 0) n.negate(); const P = (u, v, w) => o.clone().addScaledVector(d, u).addScaledVector(n, r + v).addScaledVector(Z, w);
    // profil podle fotky kola; spodní šroub je 30 mm od spodku košíku (údaj King Cage)
    const H = [[118, 13, 0], [117, 12, 6], [109, 8, 9.5], [92, 5, 9.5], [45, 5, 9.5], [0, 5, 9.5], [-21, 5, 9.5], [-28.5, 9, 11.5], [-30, 18, 17], [-30, 40, 31], [-28, 49, 37], [-20, 52, 38.5], [10, 52, 38.5], [38, 52.5, 38], [50, 58, 34.5], [60, 67, 24], [66, 73, 10]], cel = H.concat([[67, 74, 0]], H.slice(1).reverse().map(([u, v, w]) => [u, v, -w]));
    add('klece', drat(cel.map(p => P(...p)), 2.6, 320, 12, true), 'nerez');
    for (const u of [0, 64]) { add('klece', plast([[-8, 10], [-7, 12], [7, 12], [8, 10]].map(([t, b]) => ({ c: P(u + t, 4, 0), u: n, v: Z, a: 1.2, b, n: 5 })), 20, 2), 'nerez'); add('srouby', valec(P(u, 0, 0), P(u, 8.5, 0), 4.4, 4.2, 20), 'cerna'); } };
  klec(STR.clone().addScaledVector(dt, 215), dt, 17.5); klec(STR.clone().addScaledVector(st, 115), st, 15.9);
  add('srouby', valec(STR.clone().addScaledVector(st, 243).add(V(15, 4.4)), STR.clone().addScaledVector(st, 243).add(V(18, 5.3)), 4.4, 4.2, 20), 'stribro');
  { const p = STR.clone().addScaledVector(dt, 343), n = V(-.7435, .6687); add('srouby', valec(p.clone().addScaledVector(n, 17), p.clone().addScaledVector(n, 21), 4.4, 4.2, 20), 'cerna'); }
};
