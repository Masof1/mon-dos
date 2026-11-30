(function () {
  'use strict';
  const { EX, PROG, STOP, JAMAIS } = window.DATA;
  let VID = {};
  const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app');
  const KEY = 'mondos.v1';
  const JOURS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- Données ----------
  function load() {
    try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.v === 1) return d; } catch (e) { console.warn('Lecture impossible', e); }
    return { v: 1, sessions: [], draft: null };
  }
  let db = load();
  // Séance oubliée (rien touché depuis 3 h) : on garde ce qui est fait, à l'heure de la dernière action.
  function closeStale() {
    if (!db.draft || Date.now() - new Date(db.draft.maj || db.draft.debut) <= 3 * 3600e3) return '';
    const d = db.draft, done = Object.values(d.ex).some((x) => x.sets.some((t) => t.ok));
    let msg = '';
    if (done) { d.fin = d.maj || d.debut; delete d.i; db.sessions.push(d); msg = 'Séance laissée ouverte : enregistrée avec ce qui était fait.'; }
    db.draft = null;
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* relu au prochain lancement */ }
    return msg;
  }
  const closedMsg = closeStale();
  function save() {
    if (db.draft) db.draft.maj = new Date().toISOString();
    try { localStorage.setItem(KEY, JSON.stringify(db)); }
    catch (e) { toast('Impossible d’enregistrer : mémoire du téléphone pleine ?'); }
  }
  const dayKey = (d) => { d = new Date(d); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const todayProg = () => (PROG.maison.jours.includes(new Date().getDay()) ? 'maison' : 'socle');

  // Liste à plat des exercices d'un programme, avec la dose.
  function plan(pid) {
    const out = [];
    PROG[pid].blocs.forEach((b) => b.ex.forEach(([id, series, min, max, repos]) => out.push({ id, series, min, max, repos, bloc: b.nom })));
    return out;
  }
  // Séries attendues : une par côté si l'exercice a des côtés.
  function setLabels(item) {
    const e = EX[item.id], out = [];
    for (let i = 1; i <= item.series; i++) {
      if (e.cote) e.cote.forEach((c, k) => out.push({ nm: item.series > 1 ? 'Série ' + i : (k ? 'Côté 2' : 'Côté 1'), sub: c }));
      else out.push({ nm: item.series > 1 ? 'Série ' + i : (e.type === 'cycles' ? 'Cycles' : 'Série'), sub: '' });
    }
    return out;
  }
  // Ce qui a été fait la dernière fois pour cet exercice (hors séance en cours).
  function history(id) {
    const out = [];
    for (let i = db.sessions.length - 1; i >= 0; i--) {
      const s = db.sessions[i], x = s.ex[id];
      if (x && !x.sorti && x.sets.some((t) => t.ok)) out.push({ s, x });
    }
    return out;
  }
  function readyToGoUp(item) {
    const e = EX[item.id];
    if (!e.monte) return false;
    const h = history(item.id).slice(0, 2);
    if (h.length < 2) return false;
    return h.every(({ x }) => { const ok = x.sets.filter((t) => t.ok); return ok.length >= setLabels(item).length && ok.every((t) => t.v >= item.max); });
  }
  function defaultValue(item, idx) {
    const e = EX[item.id];
    const h = history(item.id)[0];
    if (h && h.x.sets[idx] && h.x.sets[idx].ok) return h.x.sets[idx].v;
    return e.type === 'secs' ? item.min : item.max;
  }
  const fmtSecs = (s) => (s >= 60 ? Math.floor(s / 60) + ' min ' + (s % 60 ? String(s % 60).padStart(2, '0') : '') : s + ' s').trim();
  const fmtVal = (e, v) => (e.type === 'secs' ? fmtSecs(v) : v + (e.type === 'cycles' ? ' cycles' : ''));
  function dose(item) {
    const e = EX[item.id];
    const r = item.min === item.max ? fmtVal(e, item.max) : (e.type === 'secs' ? (item.max >= 60 ? fmtSecs(item.min) + ' à ' + fmtSecs(item.max) : item.min + '-' + item.max + ' s') : item.min + '-' + item.max + (e.type === 'cycles' ? ' cycles' : ''));
    return (item.series > 1 ? item.series + ' × ' : '') + r + (e.cote ? ' par côté' : '');
  }

  // ---------- Son, écran allumé, toast ----------
  let ac = null;
  function beep(n = 1, f = 880) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      for (let i = 0; i < n; i++) {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.22;
        o.frequency.value = f; o.type = 'sine';
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.2);
      }
    } catch (e) { /* son indisponible : le visuel suffit */ }
    if (navigator.vibrate) navigator.vibrate(n > 1 ? [120, 80, 120] : 120);
  }
  let lock = null;
  async function keepAwake(on) {
    try {
      if (on && 'wakeLock' in navigator && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => (lock = null)); }
      if (!on && lock) { await lock.release(); lock = null; }
    } catch (e) { lock = null; }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    const m = closeStale();
    if (m) { keepAwake(false); view = null; tab = 'home'; render(); toast(m); return; }
    if (db.draft) keepAwake(true);
  });
  let tt = 0;
  function toast(msg) {
    let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; requestAnimationFrame(() => t.classList.add('on'));
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600);
  }

  // ---------- Icônes ----------
  const I = {
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
    yt: '<svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="4" fill="#E62117"/><path d="M10 9v6l5-3z" fill="#fff"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5v.5"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3.5 10.5L12 3.5l8.5 7V20a1 1 0 01-1 1H15v-6H9v6H4.5a1 1 0 01-1-1z"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  };

  // ---------- Animations montées dans la page ----------
  let scenes = [];
  function mountScenes(root = app) {
    root.querySelectorAll('svg[data-scene]').forEach((svg) => {
      const id = svg.dataset.scene, lab = svg.parentElement.querySelector('.lab');
      scenes.push(Rig.scene(svg, EX[id].scene, {
        still: svg.dataset.still === '1',
        onLabel: lab ? (l) => { if (lab._l !== l) { lab._l = l; lab.textContent = l || ''; lab.classList.toggle('on', !!l); } } : null,
      }));
    });
  }
  function clearScenes() { scenes.forEach((s) => s.stop()); scenes = []; }

  // ---------- Navigation ----------
  let tab = 'home', view = null; // view : {k:'ex', id} | {k:'fin', s} | {k:'sess', i}
  function go(t) { tab = t; view = null; render(); scrollTo(0, 0); }
  function tabs() {
    const b = (k, ic, l) => `<button class="press" data-act="tab" data-k="${k}" ${tab === k ? 'aria-current="page"' : ''}>${I[ic]}<span>${l}</span></button>`;
    return `<nav class="tabs" aria-label="Navigation"><div>${b('home', 'home', 'Aujourd’hui')}${b('lib', 'grid', 'Exercices')}${b('hist', 'chart', 'Progrès')}</div></nav>`;
  }

  function render() {
    clearScenes();
    closeSheet(true);
    if (db.draft && !view) return renderSession();
    if (view && view.k === 'ex') return renderLibEx(view.id);
    if (view && view.k === 'fin') return renderEnd(view.s);
    if (tab === 'lib') return renderLib();
    if (tab === 'hist') return renderHist();
    return renderHome();
  }

  // ---------- Accueil ----------
  function weekStrip() {
    const now = new Date(), dow = (now.getDay() + 6) % 7, mon = new Date(now); mon.setDate(now.getDate() - dow);
    const done = {};
    db.sessions.forEach((s) => { const k = dayKey(s.fin); done[k] = done[k] === 'maison' ? 'maison' : s.prog; });
    let h = '';
    for (let i = 0; i < 7; i++) {
      const d = new Date(mon); d.setDate(mon.getDate() + i);
      const p = done[dayKey(d)], cls = p === 'maison' ? 'm' : p === 'socle' ? 's' : p === 'express' ? 'x' : '';
      h += `<div class="day ${cls} ${i === dow ? 'now' : ''}"><span>${'LMMJVSD'[i]}</span><i>${p ? '✓' : d.getDate()}</i></div>`;
    }
    // série de jours d'affilée avec au moins une séance
    let streak = 0; const c = new Date(now);
    if (!done[dayKey(c)]) c.setDate(c.getDate() - 1);
    while (done[dayKey(c)]) { streak++; c.setDate(c.getDate() - 1); }
    const n7 = db.sessions.filter((s) => Date.now() - new Date(s.fin) < 7 * 864e5).length;
    return `<div class="week">${h}</div><div class="streak"><span>${streak ? `<b>${streak} jour${streak > 1 ? 's' : ''}</b> d’affilée` : 'Une séance aujourd’hui lance ta série'}</span><span><b>${n7}</b> séance${n7 > 1 ? 's' : ''} sur 7 jours</span></div>`;
  }
  function renderHome() {
    const pid = todayProg(), P = PROG[pid], items = plan(pid);
    const doneToday = db.sessions.some((s) => dayKey(s.fin) === dayKey(new Date()) && s.prog === pid);
    const d = new Date();
    const date = d.toLocaleDateString('fr-BE', { weekday: 'long', day: 'numeric', month: 'long' });
    const hour = d.getHours();
    const others = Object.keys(PROG).filter((k) => k !== pid);
    const showFeature = pid === 'maison' ? 'bird-dog' : 'suspension';
    app.innerHTML = `<main class="wrap">
      <header class="hello"><small>${esc(cap(date))}</small><h1>${hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir'}</h1></header>
      <section class="today ${doneToday ? 'done' : ''}" aria-label="Séance du jour">
        <div class="stage"><svg data-scene="${showFeature}" role="img" aria-label="Animation : ${esc(EX[showFeature].nom)}"></svg></div>
        <div class="txt">
          <div class="k">${pid === 'maison' ? 'Jour de séance maison' : 'Aujourd’hui'}</div>
          <h3>${esc(P.nom)} · ${P.duree}</h3>
          <p>${items.length} exercices · ${esc(P.quand)}</p>
          ${doneToday ? `<div class="donebadge">${I.check.replace('<svg', '<svg width="14" height="14"')} Fait aujourd’hui</div>` : ''}
          <button class="go press" data-act="start" data-k="${pid}">${doneToday ? 'Refaire' : 'Commencer'} ${I.play.replace('<svg', '<svg width="16" height="16"')}</button>
        </div>
      </section>
      <h2 class="sec">Cette semaine</h2>
      ${weekStrip()}
      <h2 class="sec">Autres séances</h2>
      <div class="list">${others.map((k) => `<button class="row press" data-act="start" data-k="${k}">
          <span class="prog-ic p-${k}">${PROG[k].duree.replace(' min', '′')}</span>
          <span class="t"><b>${esc(PROG[k].nom)}</b><span>${plan(k).length} exercices · ${esc(PROG[k].quand)}</span></span><span class="chev">›</span></button>`).join('')}</div>
      <h2 class="sec">À ne pas faire avant le kiné</h2>
      <details class="rules"><summary>${JAMAIS.length} interdits · le signal d’arrêt</summary><ul>
        ${JAMAIS.map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}
        <li><b>Signal d’arrêt</b><span>${esc(STOP)}</span></li></ul></details>
      ${!matchMedia('(display-mode: standalone)').matches && /iPhone|iPad/.test(navigator.userAgent) ? '<div class="install"><b>Sur l’écran d’accueil :</b> bouton Partager de Safari, puis « Sur l’écran d’accueil ». L’app s’ouvre alors en plein écran et marche sans réseau.</div>' : ''}
    </main>${tabs()}`;
    mountScenes();
  }

  // ---------- Séance ----------
  function startSession(pid) {
    if (db.draft && db.draft.prog !== pid && !confirm('Une séance est en cours. La remplacer ?')) return;
    if (!db.draft || db.draft.prog !== pid) {
      const items = plan(pid), ex = {};
      items.forEach((it) => { ex[it.id] = { sets: setLabels(it).map((_, i) => ({ v: defaultValue(it, i), ok: false })), sorti: false }; });
      db.draft = { prog: pid, debut: new Date().toISOString(), i: 0, ex };
      save();
    }
    beep(0); keepAwake(true);
    view = null; render(); scrollTo(0, 0);
  }
  const curItems = () => plan(db.draft.prog);
  function exState(it) {
    const x = db.draft.ex[it.id];
    if (x.sorti) return 'out';
    return x.sets.every((t) => t.ok) ? 'ok' : '';
  }
  let clock = 0;
  function renderSession() {
    const items = curItems(), i = Math.min(db.draft.i, items.length - 1), it = items[i], e = EX[it.id], x = db.draft.ex[it.id];
    const labels = setLabels(it), up = readyToGoUp(it), h = history(it.id)[0];
    const allOk = x.sets.every((t) => t.ok) || x.sorti;
    const isLast = i === items.length - 1;
    app.innerHTML = `
    <div class="top"><div class="bar">
      <button class="iconbtn press" data-act="quit" aria-label="Quitter la séance">${I.x}</button>
      <div class="mid"><b>${esc(PROG[db.draft.prog].nom)} · ${i + 1} / ${items.length}</b><span id="elapsed">0:00</span></div>
      <button class="iconbtn press" data-act="overview" aria-label="Voir tous les exercices">${I.list}</button>
    </div><div class="segs">${items.map((t, k) => `<i class="${k === i ? 'cur' : exState(t)}"></i>`).join('')}</div></div>
    <main class="exwrap">
      <div class="anim"><svg data-scene="${it.id}" role="img" aria-label="Animation du mouvement : ${esc(e.nom)}"></svg><span class="lab" aria-hidden="true"></span>
        ${VID[it.id] ? `<button class="vid press" data-act="video" data-k="${it.id}">${I.yt} Vidéo</button>` : ''}</div>
      <div class="blk">${esc(it.bloc)}</div>
      <h1>${esc(e.nom)}</h1>
      <div class="chips"><span class="chip k">${esc(dose(it))}</span>${e.tenue ? `<span class="chip">tenue ${e.tenue} s</span>` : ''}${it.repos ? `<span class="chip">repos ${it.repos} s</span>` : ''}<span class="chip">${esc(e.mat)}</span></div>
      <p class="cue">${esc(e.consigne)}</p>
      ${up ? `<div class="up">▲ Haut de la fourchette deux séances de suite : monte (${esc(e.monte)}).</div>` : ''}
      ${h ? `<p class="last">La dernière fois (${JOURS[new Date(h.s.fin).getDay()]}) : <b>${h.x.sets.filter((t) => t.ok).map((t) => fmtVal(e, t.v)).join(' · ')}</b></p>` : ''}
      <div class="sets" role="list">${x.sorti ? `<div class="warn">${I.warn}<span>Exercice arrêté aujourd’hui. ${esc(STOP)}</span></div>` : labels.map((l, k) => setRow(it, e, l, x.sets[k], k)).join('')}</div>
      <details class="how" ${history(it.id).length < 2 ? 'open' : ''}><summary>Comment faire</summary><ol>${e.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ol><p class="why">${esc(e.pourquoi)}</p></details>
      <div class="warn">${I.warn}<span>${esc(e.attention)}</span></div>
      ${x.sorti ? '' : `<button class="stopx" data-act="sortir">Douleur ou gêne : arrêter cet exercice</button>`}
    </main>
    <div class="foot"><div>
      ${i > 0 ? `<button class="btn sec press" data-act="prev" aria-label="Exercice précédent">${I.back}</button>` : ''}
      <button class="btn pri press" data-act="${isLast ? 'finish' : 'next'}">${isLast ? 'Terminer la séance' : allOk ? 'Exercice suivant' : 'Passer à la suite'}</button>
    </div></div>`;
    mountScenes();
    tickClock();
  }
  function setRow(it, e, l, st, k) {
    const unit = e.type === 'secs' ? '<small>s</small>' : '';
    const timer = e.type === 'secs' || e.type === 'cycles';
    return `<div class="set ${st.ok ? 'done' : ''}" role="listitem" data-k="${k}">
      <div class="nm"><b>${esc(l.nm)}</b>${l.sub ? `<span>${esc(l.sub)}</span>` : ''}</div>
      ${timer && !st.ok ? `<button class="play press" data-act="timer" data-k="${k}" aria-label="${e.type === 'cycles' ? 'Lancer le guide de respiration' : 'Lancer le chrono'}">${I.play}</button>` : ''}
      <div class="step"><button data-act="dec" data-k="${k}" aria-label="Moins">−</button><output aria-live="polite">${st.v}${unit}</output><button data-act="inc" data-k="${k}" aria-label="Plus">+</button></div>
      <button class="ok press" data-act="ok" data-k="${k}" aria-label="${st.ok ? 'Série faite, annuler' : 'Valider la série'}" aria-pressed="${st.ok}">${I.check}</button>
    </div>`;
  }
  function tickClock() {
    clearInterval(clock);
    const f = () => {
      const el = $('#elapsed'); if (!el || !db.draft) return clearInterval(clock);
      const s = Math.floor((Date.now() - new Date(db.draft.debut)) / 1000);
      el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    };
    f(); clock = setInterval(f, 1000);
  }
  function curIt() { const items = curItems(); return items[Math.min(db.draft.i, items.length - 1)]; }
  function stepVal(k, d) {
    const it = curIt(), e = EX[it.id], st = db.draft.ex[it.id].sets[k];
    const inc = e.type === 'secs' ? 5 : 1;
    st.v = Math.max(0, Math.min(e.type === 'secs' ? 900 : 99, st.v + d * inc));
    save();
    const row = app.querySelector(`.set[data-k="${k}"] output`);
    if (row) row.innerHTML = st.v + (e.type === 'secs' ? '<small>s</small>' : '');
  }
  function toggleSet(k, fromTimer) {
    const it = curIt(), x = db.draft.ex[it.id], st = x.sets[k];
    st.ok = fromTimer ? true : !st.ok;
    save();
    const allOk = x.sets.every((t) => t.ok);
    renderSessionKeepScroll();
    if (st.ok) {
      beep(1, 660);
      if (allOk) { toast('Exercice fait'); }
      else if (it.repos) openRest(it.repos);
    }
  }
  function renderSessionKeepScroll() { const y = scrollY; const open = $('.how') && $('.how').open; render(); scrollTo(0, y); if ($('.how')) $('.how').open = open; }
  function move(d) {
    const items = curItems();
    db.draft.i = Math.max(0, Math.min(items.length - 1, db.draft.i + d)); save();
    render(); scrollTo({ top: 0, behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
  }
  function finish() {
    const s = db.draft, done = Object.values(s.ex).filter((x) => x.sets.some((t) => t.ok)).length;
    if (!done) { if (confirm('Aucune série validée. Abandonner la séance ?')) { db.draft = null; save(); keepAwake(false); go('home'); } return; }
    s.fin = new Date().toISOString(); delete s.i;
    db.sessions.push(s); db.draft = null; save(); keepAwake(false);
    view = { k: 'fin', s }; render(); scrollTo(0, 0); beep(2, 880);
  }

  // ---------- Feuilles : repos, chrono, guide de respiration, vidéo, sommaire ----------
  let sheetTimer = 0, onClose = null;
  function openSheet(html) {
    closeSheet(true);
    const scrim = document.createElement('div'); scrim.className = 'scrim'; scrim.dataset.act = 'closesheet';
    const sh = document.createElement('div'); sh.className = 'sheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
    sh.innerHTML = '<div class="grab"></div>' + html;
    document.body.append(scrim, sh);
    requestAnimationFrame(() => { scrim.classList.add('on'); sh.classList.add('on'); });
    return sh;
  }
  function closeSheet(now) {
    clearInterval(sheetTimer); sheetTimer = 0;
    const cb = onClose; onClose = null;
    const sh = $('.sheet'), sc = $('.scrim');
    if (sh) { if (now) { sh.remove(); sc && sc.remove(); } else { sh.classList.remove('on'); sc && sc.classList.remove('on'); setTimeout(() => { sh.remove(); sc && sc.remove(); }, 380); } }
    if (cb) cb();
  }
  function ring(frac, color) {
    const C = 2 * Math.PI * 96;
    return `<svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="96" fill="none" stroke="var(--line)" stroke-width="14"/><circle id="arc" cx="110" cy="110" r="96" fill="none" stroke="${color}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}" style="transition:stroke-dashoffset .3s linear"/></svg>`;
  }
  function setRing(frac) { const a = $('#arc'); if (a) a.setAttribute('stroke-dashoffset', 2 * Math.PI * 96 * (1 - Math.max(0, Math.min(1, frac)))); }
  function openRest(sec) {
    let end = Date.now() + sec * 1000, total = sec;
    openSheet(`<h2>Repos</h2><p class="sub">Respire, la série suivante arrive.</p>
      <div class="ring">${ring(1, 'var(--coral)')}<div class="n"><b id="cnt">${sec}</b><span>secondes</span></div></div>
      <div class="acts"><button class="btn sec press" data-act="more">+15 s</button><button class="btn pri press" data-act="closesheet">Passer</button></div>`);
    const f = () => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      const c = $('#cnt'); if (c) c.textContent = left;
      setRing(left / total);
      if (left <= 0) { beep(2, 880); closeSheet(); }
    };
    sheetTimer = setInterval(f, 250);
    restMore = () => { end += 15000; total += 15; f(); };
  }
  let restMore = null;
  function openChrono(k) {
    const it = curIt(), e = EX[it.id], lab = setLabels(it)[k];
    const t0 = Date.now(); let beeped = 0;
    openSheet(`<h2>${esc(e.court)} · ${esc(lab.nm)}</h2><p class="sub">${lab.sub ? esc(lab.sub) + ' · ' : ''}Objectif ${it.min === it.max ? it.max : it.min + ' à ' + it.max} s</p>
      <div class="ring">${ring(0, 'var(--teal)')}<div class="n"><b id="cnt">0</b><span id="hint">Tiens…</span></div></div>
      <div class="acts"><button class="btn sec press" data-act="closesheet">Annuler</button><button class="btn pri press" data-act="chronostop">Terminé</button></div>`);
    const f = () => {
      const s = Math.floor((Date.now() - t0) / 1000);
      const c = $('#cnt'); if (c) c.textContent = s >= 60 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : s;
      setRing(s / it.max);
      const hint = $('#hint');
      if (s >= it.min && beeped < 1) { beeped = 1; beep(1, 740); if (hint) hint.textContent = it.min === it.max ? 'Objectif atteint' : 'Minimum atteint'; }
      if (s >= it.max && beeped < 2 && it.max > it.min) { beeped = 2; beep(2, 880); if (hint) hint.textContent = 'Haut de la fourchette'; }
      if (s >= it.max && it.min === it.max && beeped < 3) { beeped = 3; stopChrono(); }
    };
    sheetTimer = setInterval(f, 200);
    stopChrono = () => {
      const s = Math.floor((Date.now() - t0) / 1000);
      validateOrNote(it, k, s);
    };
  }
  let stopChrono = null;
  function validateOrNote(it, k, v) {
    closeSheet();
    if (v >= it.min) { db.draft.ex[it.id].sets[k].v = v; save(); toggleSet(k, true); return; }
    if (v > 0) { db.draft.ex[it.id].sets[k].v = v; save(); }
    renderSessionKeepScroll();
    toast(v > 0 ? 'Noté ' + fmtVal(EX[it.id], v) + ', sous le minimum : coche si tu t’arrêtes là.' : 'Rien de noté.');
  }
  function openBreath(k) {
    const it = curIt(), [ex, inh] = EX[it.id].scene.tempo || [6, 4];
    let n = 0, phase = 'in', t = 0, alive = true;
    openSheet(`<h2>Respiration 90/90</h2><p class="sub">Inspire ${inh} s par le nez · souffle ${ex} s à fond</p>
      <div class="breathe" id="bb"><b id="bl">Prêt</b></div>
      <p class="sub" style="font-size:16px"><b id="bn" style="color:var(--ink)">0</b> cycle(s) sur ${it.min}-${it.max}</p>
      <div class="acts"><button class="btn sec press" data-act="closesheet">Annuler</button><button class="btn pri press" data-act="breathstop">Terminé</button></div>`);
    const bb = $('#bb'), bl = $('#bl'), bn = $('#bn');
    const step = () => {
      if (phase === 'in') { bb.style.transitionDuration = inh + 's'; bb.style.transform = 'scale(1.22)'; bl.textContent = 'Inspire'; t = inh; phase = 'out'; }
      else { bb.style.transitionDuration = ex + 's'; bb.style.transform = 'scale(.82)'; bl.textContent = 'Souffle'; t = ex; phase = 'in'; setTimeout(() => { if (!alive) return; n++; if (bn) bn.textContent = n; if (n === it.min) beep(1, 740); if (n >= it.max) { beep(2, 880); stopBreath(); } }, ex * 1000 - 50); }
      sheetTimer = setTimeout(step, t * 1000);
    };
    sheetTimer = setTimeout(step, 600);
    stopBreath = () => { if (!alive) return; alive = false; clearTimeout(sheetTimer); validateOrNote(it, k, n); };
    onClose = () => { alive = false; clearTimeout(sheetTimer); };
  }
  let stopBreath = null;
  function openVideo(id) {
    const v = VID[id]; if (!v) return;
    openSheet(`<h2>${esc(EX[id].nom)}</h2>
      <div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?playsinline=1&rel=0&modestbranding=1" title="${esc(v.titre)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>
      <p class="vmeta">${esc(v.chaine)}${v.langue === 'en' ? ' · en anglais' : ''} · <a href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}" target="_blank" rel="noopener">Ouvrir dans YouTube</a></p>
      <div class="acts"><button class="btn sec press" data-act="closesheet">Fermer</button></div>`);
  }
  function openOverview() {
    const items = curItems();
    openSheet(`<h2>${esc(PROG[db.draft.prog].nom)}</h2><p class="sub">Touche un exercice pour y aller</p>
      <div class="list" style="margin-top:14px;max-height:60vh;overflow:auto">${items.map((it, k) => {
        const s = exState(it), x = db.draft.ex[it.id], n = x.sets.filter((t) => t.ok).length;
        return `<button class="row press" data-act="jump" data-k="${k}"><span class="prog-ic ${s === 'ok' ? 'p-maison' : s === 'out' ? 'p-express' : 'p-socle'}">${s === 'ok' ? '✓' : s === 'out' ? '!' : k + 1}</span><span class="t"><b>${esc(EX[it.id].nom)}</b><span>${esc(dose(it))} · ${n}/${x.sets.length}</span></span></button>`;
      }).join('')}</div>`);
  }

  // ---------- Fin de séance ----------
  function renderEnd(s) {
    const mins = Math.max(1, Math.round((new Date(s.fin) - new Date(s.debut)) / 60000));
    const exDone = Object.values(s.ex).filter((x) => x.sets.some((t) => t.ok)).length;
    const sets = Object.values(s.ex).reduce((a, x) => a + x.sets.filter((t) => t.ok).length, 0);
    const n7 = db.sessions.filter((z) => Date.now() - new Date(z.fin) < 7 * 864e5).length;
    app.innerHTML = `<main class="wrap"><div class="big"><div class="medal">${I.check}</div><h1>Séance terminée</h1><p>${esc(PROG[s.prog].nom)} · ${n7} séance${n7 > 1 ? 's' : ''} cette semaine</p></div>
      <div class="stats"><div class="stat"><b>${mins}′</b><span>durée</span></div><div class="stat"><b>${exDone}/${Object.keys(s.ex).length}</b><span>exercices</span></div><div class="stat"><b>${sets}</b><span>séries</span></div></div>
      ${sessionCard(s)}
      <div class="tools"><button class="btn pri press" data-act="tab" data-k="home">Retour à l’accueil</button></div></main>`;
  }
  function sessionCard(s, del) {
    const d = new Date(s.fin);
    const lis = Object.entries(s.ex).map(([id, x]) => {
      const e = EX[id]; const ok = x.sets.filter((t) => t.ok);
      return `<li class="${x.sorti ? 'out' : ''}"><span>${esc(e.court)}</span><b>${x.sorti ? 'arrêté' : ok.length ? ok.map((t) => fmtVal(e, t.v)).join(' · ') : '—'}</b></li>`;
    }).join('');
    return `<div class="hist"><div class="h"><span class="prog-ic p-${s.prog}">${PROG[s.prog].duree.replace(' min', '′')}</span><span class="t"><b>${esc(PROG[s.prog].nom)}</b><span>${esc(cap(d.toLocaleDateString('fr-BE', { weekday: 'long', day: 'numeric', month: 'long' })))} · ${d.toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' })}</span></span>${del ? `<button class="iconbtn press" data-act="del" data-k="${esc(s.fin)}" aria-label="Supprimer cette séance">${I.x}</button>` : ''}</div><ul>${lis}</ul></div>`;
  }

  // ---------- Progrès ----------
  function renderHist() {
    const charts = ['suspension', 'planche', 'bird-dog', 'face-pull'].map((id) => {
      const e = EX[id];
      const pts = db.sessions.filter((s) => s.ex[id] && !s.ex[id].sorti && s.ex[id].sets.some((t) => t.ok))
        .map((s) => Math.max(...s.ex[id].sets.filter((t) => t.ok).map((t) => t.v))).slice(-14);
      if (!pts.length) return '';
      const mx = Math.max(...pts);
      return `<div class="chart"><div class="h"><span><b>${esc(e.court)}</b><br><span>meilleure série, ${pts.length} séance${pts.length > 1 ? 's' : ''}</span></span><strong>${fmtVal(e, pts[pts.length - 1])}</strong></div>
        <div class="bars" aria-hidden="true">${pts.map((v, k) => `<i class="${k === pts.length - 1 ? 'last' : ''}" style="height:${Math.max(5, (v / mx) * 100)}%"></i>`).join('')}</div></div>`;
    }).join('');
    const list = db.sessions.slice().reverse().slice(0, 30).map((s) => sessionCard(s, true)).join('');
    app.innerHTML = `<main class="wrap"><header class="hello"><small>${db.sessions.length} séance${db.sessions.length > 1 ? 's' : ''} enregistrée${db.sessions.length > 1 ? 's' : ''}</small><h1>Progrès</h1></header>
      ${db.sessions.length ? `${weekStrip()}${charts ? `<h2 class="sec">Ce qui monte</h2>${charts}` : ''}<h2 class="sec">Séances</h2>${list}` : `<div class="empty"><b>Rien encore</b>Ta première séance apparaîtra ici, avec ce qui monte d’une fois à l’autre.</div>`}
      <h2 class="sec">Sauvegarde</h2>
      <div class="install">Tout reste sur ce téléphone. Exporte de temps en temps pour garder une copie.</div>
      <div class="tools"><button class="btn sec press" data-act="export">Exporter</button><button class="btn sec press" data-act="import">Importer</button></div>
      <input type="file" id="imp" accept="application/json,.json" hidden>
    </main>${tabs()}`;
  }

  // ---------- Bibliothèque ----------
  function renderLib() {
    app.innerHTML = `<main class="wrap"><header class="hello"><small>${Object.keys(EX).length} exercices, validés pour ton dos</small><h1>Exercices</h1></header>
      <div class="list">${Object.entries(EX).map(([id, e]) => `<button class="row press" data-act="libex" data-k="${id}"><span class="ic"><svg data-scene="${id}" data-still="1" aria-hidden="true"></svg></span><span class="t"><b>${esc(e.nom)}</b><span>${esc(e.mat)}</span></span><span class="chev">›</span></button>`).join('')}</div>
    </main>${tabs()}`;
    // vignettes : pose de fin, plus parlante
    app.querySelectorAll('svg[data-scene]').forEach((svg) => {
      const sc = EX[svg.dataset.scene].scene; let tt = 0;
      sc.k.forEach((k, i) => { if (i === 1) tt += (k.t == null ? 1 : k.t) + 0.01; else if (i === 0) tt += k.h || 0; });
      scenes.push(Rig.scene(svg, sc, { at: tt }));
    });
  }
  function renderLibEx(id) {
    const e = EX[id], h = history(id);
    app.innerHTML = `<div class="top"><div class="bar"><button class="iconbtn press" data-act="tab" data-k="lib" aria-label="Retour">${I.back}</button><div class="mid"><b>${esc(e.court)}</b></div><span style="width:44px"></span></div></div>
    <main class="exwrap">
      <div class="anim"><svg data-scene="${id}" role="img" aria-label="Animation du mouvement : ${esc(e.nom)}"></svg><span class="lab" aria-hidden="true"></span>${VID[id] ? `<button class="vid press" data-act="video" data-k="${id}">${I.yt} Vidéo</button>` : ''}</div>
      <h1 style="margin-top:16px">${esc(e.nom)}</h1>
      <div class="chips">${Object.keys(PROG).filter((p) => plan(p).some((x) => x.id === id)).map((p) => `<span class="chip">${esc(PROG[p].nom)} : ${esc(dose(plan(p).find((x) => x.id === id)))}</span>`).join('')}</div>
      <p class="cue">${esc(e.consigne)}</p>
      <details class="how" open><summary>Comment faire</summary><ol>${e.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ol><p class="why">${esc(e.pourquoi)}</p></details>
      <div class="warn">${I.warn}<span>${esc(e.attention)}</span></div>
      ${h.length ? `<p class="last">Dernière fois : <b>${h[0].x.sets.filter((t) => t.ok).map((t) => fmtVal(e, t.v)).join(' · ')}</b> · ${h.length} séance${h.length > 1 ? 's' : ''} en tout</p>` : ''}
    </main>`;
    mountScenes();
  }

  // ---------- Événements ----------
  document.addEventListener('click', onClick);
  function onClick(ev) {
    const b = ev.target.closest('[data-act]'); if (!b) return;
    const k = b.dataset.k, act = b.dataset.act;
    switch (act) {
      case 'tab': go(k); break;
      case 'start': startSession(k); break;
      case 'inc': stepVal(+k, 1); break;
      case 'dec': stepVal(+k, -1); break;
      case 'ok': toggleSet(+k); break;
      case 'timer': EX[curIt().id].type === 'cycles' ? openBreath(+k) : openChrono(+k); break;
      case 'chronostop': stopChrono && stopChrono(); break;
      case 'breathstop': stopBreath && stopBreath(); break;
      case 'more': restMore && restMore(); break;
      case 'closesheet': closeSheet(); break;
      case 'next': move(1); break;
      case 'prev': move(-1); break;
      case 'jump': closeSheet(true); db.draft.i = +k; save(); render(); scrollTo(0, 0); break;
      case 'overview': openOverview(); break;
      case 'finish': finish(); break;
      case 'video': openVideo(k); break;
      case 'libex': view = { k: 'ex', id: k }; render(); scrollTo(0, 0); break;
      case 'sortir': {
        const it = curIt();
        if (!confirm('Arrêter « ' + EX[it.id].nom + ' » pour aujourd’hui ? Ce sera noté dans la séance.')) break;
        db.draft.ex[it.id].sorti = true; save(); renderSessionKeepScroll(); toast('Noté. À signaler au kiné si ça revient.');
        break;
      }
      case 'quit': {
        const done = Object.values(db.draft.ex).some((x) => x.sets.some((t) => t.ok));
        if (done) { if (confirm('Enregistrer ce qui est fait et terminer ?')) finish(); }
        else if (confirm('Quitter sans rien enregistrer ?')) { db.draft = null; save(); keepAwake(false); go('home'); }
        break;
      }
      case 'del': if (confirm('Supprimer cette séance de l’historique ?')) { db.sessions = db.sessions.filter((s) => s.fin !== k); save(); render(); } break;
      case 'export': {
        const blob = new Blob([JSON.stringify(db, null, 1)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'mon-dos-' + new Date().toISOString().slice(0, 10) + '.json';
        document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
        break;
      }
      case 'import': $('#imp').click(); break;
    }
  }
  document.addEventListener('change', async (ev) => {
    if (ev.target.id !== 'imp' || !ev.target.files[0]) return;
    try {
      const d = JSON.parse(await ev.target.files[0].text());
      if (d.v !== 1 || !Array.isArray(d.sessions)) throw new Error('format');
      if (!confirm('Remplacer l’historique de ce téléphone par celui du fichier (' + d.sessions.length + ' séances) ?')) return;
      db = d; save(); render(); toast('Historique importé');
    } catch (e) { toast('Fichier illisible : choisis un export de Mon dos.'); }
  });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') closeSheet(); });

  fetch('videos.json').then((r) => (r.ok ? r.json() : {})).then((v) => { VID = v || {}; render(); }).catch(() => render());
  render();
  if (closedMsg) setTimeout(() => toast(closedMsg), 400);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Hors ligne indisponible', e));
})();
