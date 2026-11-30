// Silhouette animée, vue de profil. Angles en degrés, repère SVG : 0 = droite, 90 = bas.
// Une pose : hip [x,y], tl (bas du dos), tu (haut du dos), nk (cou + tête),
// aN/aF [bras, avant-bras] bras proche / lointain, lN/lF [cuisse, jambe, pied],
// options : cw (largeur poitrine), sN/sF [échelle bras, échelle avant-bras] pour un raccourci.
(function () {
  const L = { tl: 36, tu: 38, nk: 11, hr: 13.5, ua: 33, fa: 30, th: 46, sh: 44, ft: 15 };
  const C = {
    top: '#1F6F6B', topFar: '#174F4C', leg: '#2D3436', legFar: '#1E2324',
    skin: '#E6B793', skinFar: '#C9997A', hair: '#2A2420',
  };
  const NS = 'http://www.w3.org/2000/svg';
  const rad = (d) => (d * Math.PI) / 180;
  const pt = (p, a, l) => [p[0] + Math.cos(rad(a)) * l, p[1] + Math.sin(rad(a)) * l];
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  // interpolation d'angle par le plus court chemin
  const lerpA = (a, b, t) => { let d = ((b - a + 540) % 360) - 180; return a + d * t; };

  function mix(p, q, t) {
    const o = {};
    for (const k of Object.keys(p)) {
      const a = p[k], b = q[k] === undefined ? a : q[k];
      if (Array.isArray(a)) o[k] = a.map((v, i) => (k === 'hip' || k[0] === 's' ? lerp : lerpA)(v, b[i], t));
      else if (typeof a === 'number') o[k] = k === 'cw' ? lerp(a, b, t) : lerpA(a, b, t);
      else o[k] = a;
    }
    return o;
  }

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // Pose complète : les valeurs absentes prennent celles de la pose debout.
  const BASE = {
    hip: [200, 141], tl: -90, tu: -90, nk: -90,
    aN: [95, 92], aF: [88, 90], lN: [90, 90, 0], lF: [90, 90, 0],
    cw: 31, sN: [1, 1], sF: [1, 1],
  };
  const full = (p) => Object.assign({}, BASE, JSON.parse(JSON.stringify(p)));

  function joints(p) {
    const hip = p.hip;
    const mid = pt(hip, p.tl, L.tl);
    const sho = pt(mid, p.tu, L.tu);
    const neck = pt(sho, p.nk, L.nk);
    const head = pt(neck, p.nk, L.hr);
    const arm = (a, s) => { const e = pt(sho, a[0], L.ua * s[0]); return [e, pt(e, a[1], L.fa * s[1])]; };
    const leg = (l) => { const k = pt(hip, l[0], L.th); const an = pt(k, l[1], L.sh); return [k, an, pt(an, l[2], L.ft)]; };
    return { hip, mid, sho, neck, head, aN: arm(p.aN, p.sN), aF: arm(p.aF, p.sF), lN: leg(p.lN), lF: leg(p.lF) };
  }

  function line(g, a, b, w, c) {
    return el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, g);
  }

  // Dessine la figure dans le groupe g (vidé à chaque image).
  function draw(g, p) {
    while (g.firstChild) g.removeChild(g.firstChild);
    const j = joints(p);
    const leg = (l, far) => {
      const c = far ? C.legFar : C.leg, sk = far ? C.skinFar : C.skin;
      line(g, j.hip, l[0], 21, c); line(g, l[0], l[1], 16.5, c);
      line(g, l[1], l[2], 7.5, sk);
    };
    const arm = (a, far) => {
      const c = far ? C.topFar : C.top, sk = far ? C.skinFar : C.skin;
      line(g, j.sho, a[0], 13.5, c); line(g, a[0], a[1], 11, sk);
      el('circle', { cx: a[1][0], cy: a[1][1], r: 6, fill: sk }, g);
    };
    arm(j.aF, true);
    leg(j.lF, true);
    // bassin et tronc
    line(g, j.hip, j.mid, 28, C.leg);
    line(g, j.mid, j.sho, p.cw, C.top);
    el('circle', { cx: j.hip[0], cy: j.hip[1], r: 13.5, fill: C.leg }, g);
    leg(j.lN, false);
    // cou et tête
    line(g, j.sho, j.neck, 10, C.skin);
    el('circle', { cx: j.head[0], cy: j.head[1], r: L.hr, fill: C.skin }, g);
    // visage : regarde vers face = nk + 90 + hd ; cheveux sur l'arrière et le haut du crâne
    const face = p.nk + 90 + (p.hd || 0), back = face + 180;
    const a1 = rad(back - 60), a2 = rad(back + 100), r = L.hr + 0.6;
    const [cx, cy] = j.head;
    el('path', {
      d: `M${cx + Math.cos(a1) * r} ${cy + Math.sin(a1) * r} A${r} ${r} 0 0 1 ${cx + Math.cos(a2) * r} ${cy + Math.sin(a2) * r} Z`,
      fill: C.hair,
    }, g);
    const fa = rad(face);
    el('circle', { cx: cx + Math.cos(fa) * (L.hr - 0.5), cy: cy + Math.sin(fa) * (L.hr - 0.5), r: 2.6, fill: '#D4A07E' }, g);
    arm(j.aN, false);
    return j;
  }

  // Accessoires du décor, dessinés derrière la figure (ou devant si front: true).
  function prop(g, pr) {
    const f = pr.fill || '#D9D2C5';
    switch (pr.t) {
      case 'floor': el('rect', { x: -40, y: pr.y, width: 480, height: 60, fill: '#ECE6DB' }, g); break;
      case 'mat': el('rect', { x: pr.x, y: pr.y, width: pr.w, height: 6, rx: 3, fill: '#A9C2A8' }, g); break;
      case 'wall': el('rect', { x: pr.x, y: -20, width: pr.w || 14, height: pr.h || 300, fill: '#DCD4C6' }, g); break;
      case 'roller': el('circle', { cx: pr.x, cy: pr.y, r: pr.r || 12, fill: '#E8875B' }, g);
        el('circle', { cx: pr.x, cy: pr.y, r: (pr.r || 12) * 0.45, fill: '#F2B08F' }, g); break;
      case 'bar': el('line', { x1: pr.x1, y1: pr.y, x2: pr.x2, y2: pr.y, stroke: '#5B6466', 'stroke-width': 7, 'stroke-linecap': 'round' }, g); break;
      case 'post': el('rect', { x: pr.x - 6, y: pr.y, width: 12, height: pr.h, rx: 4, fill: pr.fill || '#C9BFAE', opacity: pr.o || 1 }, g); break;
      case 'frame': el('rect', { x: pr.x, y: pr.y, width: pr.w || 12, height: pr.h, rx: 3, fill: '#B9A98F' }, g); break;
    }
  }

  // Scène animée : keyframes [{p, t (s pour y arriver), h (s de tenue)}], en boucle.
  function scene(svg, def, opts) {
    opts = opts || {};
    svg.setAttribute('viewBox', def.vb || '0 0 400 260');
    svg.innerHTML = '';
    const back = el('g', {}, svg);
    (def.props || []).filter((p) => !p.front).forEach((p) => prop(back, p));
    const bandG = el('g', {}, svg);
    const fig = el('g', {}, svg);
    const front = el('g', {}, svg);
    (def.props || []).filter((p) => p.front).forEach((p) => prop(front, p));
    const fx = el('g', {}, svg);
    const ks = def.k.map((k) => ({ p: full(k.p), t: k.t == null ? 1 : k.t, h: k.h || 0 }));
    let segs = [], total = 0;
    for (let i = 0; i < ks.length; i++) {
      const from = ks[i], to = ks[(i + 1) % ks.length];
      segs.push({ a: from.p, b: from.p, d: from.h, s: total, hold: true, lab: def.lab ? def.lab[i] : null });
      total += from.h;
      segs.push({ a: from.p, b: to.p, d: to.t, s: total, hold: false, lab: def.lab ? def.lab[(i + 1) % ks.length] : null });
      total += to.t;
    }
    segs = segs.filter((s) => s.d > 0);
    let raf = 0, t0 = performance.now(), stopped = false;
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function frame(now) {
      if (stopped) return;
      const t = opts.at != null ? opts.at % total : opts.still ? (def.still || 0) : ((now - t0) / 1000) % total;
      let sg = segs[0];
      for (const s of segs) if (t >= s.s && t < s.s + s.d) { sg = s; break; }
      const u = sg.hold ? 0 : ease(Math.min(1, (t - sg.s) / sg.d));
      const p = mix(sg.a, sg.b, u);
      const j = draw(fig, p);
      while (bandG.firstChild) bandG.removeChild(bandG.firstChild);
      if (def.band) {
        const h = j.aN[1], a = def.band;
        el('line', { x1: a[0], y1: a[1], x2: h[0], y2: h[1], stroke: '#E8875B', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, bandG);
        el('circle', { cx: a[0], cy: a[1], r: 4.5, fill: '#5B6466' }, bandG);
      }
      while (fx.firstChild) fx.removeChild(fx.firstChild);
      if (def.breath) {
        // anneau de respiration autour des côtes : grandit à l'inspiration
        const c = [(j.mid[0] + j.sho[0]) / 2, (j.mid[1] + j.sho[1]) / 2];
        const k = (p.cw - 31) / 7; // 0 → 1
        el('circle', { cx: c[0], cy: c[1], r: 24 + k * 14, fill: 'none', stroke: '#E8875B', 'stroke-width': 2.5, opacity: 0.25 + k * 0.55 }, fx);
      }
      if (opts.onLabel && sg.lab !== undefined) opts.onLabel(sg.lab);
      if (opts.at == null && !opts.still && !reduce) raf = requestAnimationFrame(frame);
    }
    if (opts.at != null || opts.still || reduce) frame(performance.now()); else raf = requestAnimationFrame(frame);
    return { stop() { stopped = true; cancelAnimationFrame(raf); } };
  }

  window.Rig = { scene, full, joints };
})();
