// Tryb gry: KuponeŻy — teleturniej w stylu „milionerów”. Wszyscy odpowiadają w tym samym momencie:
// pytanie i odpowiedzi są tylko na ekranie hosta, a gracze mają na telefonach przyciski A, B, C, D.
// adminOnly = na liście trybów widzi go tylko administrator (dołączyć z PIN-em może każdy).
(function () {
  'use strict';
  const h = Q.h, fx = Q.fx;
  const MAX = 12, OPEN = 20000, LOCK = 1500, SHOW = 7500, LET = ['A', 'B', 'C', 'D'];
  const POINTS = 10000, SPEED = 800;       // 12 × 800 < 10 000, więc zawsze wygrywa więcej dobrych odpowiedzi, a przy remisie szybszy
  const wait = q => Math.min(6500, 2600 + q.q.length * 22);
  const title = () => h('span', { class: 'kz-name' }, 'Kupone', h('u', {}, 'Ż'), 'y');

  // każde pytanie zamieniamy na „kliknij jedną z 2–4 odpowiedzi”: { q, a: [teksty], ok: [numery dobrych] }
  function prepare(quiz) {
    const S = v => String(v == null ? '' : v).trim(), same = (a, b) => Q.qtypes.norm(a) === Q.qtypes.norm(b);
    const typed = quiz.questions.filter(q => q.type === 'input').map(q => S(q.accept[0]));
    // zestaw z podstępnymi pytaniami: 10 pytań, w tym zawsze 3 podstępne
    const tricks = quiz.questions.filter(q => q.trick), list = tricks.length < 3 ? quiz.questions
      : Q.shuffle(tricks).slice(0, 3).concat(Q.shuffle(quiz.questions.filter(q => !q.trick)).slice(0, 7));
    return Q.shuffle(list.map(q => {
      let text = S(q.q), opts;
      if (q.type === 'tf') return { q: text, a: ['Prawda', 'Fałsz'], ok: [q.c === 1 ? 1 : 0] };
      if (q.type === 'order') { text += ' Co jest pierwsze?'; opts = q.items.map((t, i) => [S(t), i === 0]); opts = [opts[0]].concat(Q.shuffle(opts.slice(1)).slice(0, 3)); }
      else if (q.type === 'input') opts = [[S(q.accept[0]), true]].concat(Q.shuffle([...new Set(typed)]).filter(t => !q.accept.some(x => same(x, t))).slice(0, 3).map(t => [t, false]));
      else opts = q.a.map((t, i) => [S(t), q.type === 'multi' ? q.cs.includes(i) : i === q.c]);
      opts = Q.shuffle(opts.filter(o => o[0]));
      const ok = opts.map((o, i) => (o[1] ? i : -1)).filter(i => i >= 0);
      return opts.length > 1 && ok.length ? { q: text, a: opts.map(o => o[0]), ok, trick: q.trick } : null;
    }).filter(Boolean)).slice(0, MAX);
  }

  // ---------- host: liczy grę i rysuje duży ekran ----------
  function world(o) {
    const qs = prepare(o.quiz), P = new Map();
    let n = -1, ph = 'wait', timer = 0, openAt = 0, until = 0, dead = false, draw = () => {};
    const cur = () => qs[n];
    const place = p => 1 + [...P.values()].filter(x => x.score > p.score).length;
    const tell = (id, p) => o.send(id, { ph, n, total: qs.length, m: n < 0 ? 0 : cur().a.length, pick: p.pick, left: Math.max(0, until - Date.now()), ...(ph === 'show' ? { ok: p.good, plus: p.plus, right: cur().ok, place: place(p), of: P.size } : {}), sc: p.score });
    function go(phase, ms, next) {
      if (dead) return;
      ph = phase; until = Date.now() + ms;
      clearTimeout(timer); timer = setTimeout(next, ms);
      P.forEach((p, id) => tell(id, p));
      draw(true);
    }
    function ask() {
      if (dead) return;
      if (n + 1 >= qs.length) { o.finish(); return; }
      n++;
      P.forEach(p => { p.pick = -1; p.good = false; p.plus = 0; });
      go('read', wait(cur()), () => { openAt = Date.now(); go('open', OPEN, lock); });
    }
    const lock = () => go('lock', LOCK, () => {
      P.forEach((p, id) => {
        p.good = cur().ok.includes(p.pick);
        p.plus = p.good ? POINTS + Math.round(SPEED * Math.max(0, 1 - p.ms / OPEN)) : 0;
        if (p.good) { p.score += p.plus; o.setScore(id, p.score); }
      });
      go('show', SHOW, ask);
    });
    const allIn = () => { if (ph === 'open' && P.size && [...P.values()].every(p => p.pick >= 0)) lock(); };
    timer = setTimeout(ask, fx.INTRO + 400);

    function view(stage) {
      const box = h('div', { class: 'kz-stage' });
      stage.append(box);
      const steps = h('div', { class: 'kz-steps' }, qs.map((_, i) => h('i', {}, i + 1)));
      const main = h('div', { class: 'kz-main' }), info = h('div', { class: 'kz-info' });
      box.append(h('div', { class: 'kz-lights', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i')), steps, main, info);
      let shown = -1, ans = [];
      draw = changed => {
        const q = cur();
        [...steps.children].forEach((s, i) => { s.className = i < n ? 'done' : i === n ? 'now' : ''; });
        if (!q) { main.replaceChildren(h('div', { class: 'kz-wait' }, title())); return; }
        if (shown !== n) {
          shown = n;
          ans = q.a.map((t, i) => {
            const who = h('div', { class: 'kz-who' }), num = h('b', { class: 'kz-num' }), bar = h('span', { class: 'kz-bar' });
            return { el: h('div', { class: 'kz-ans c' + i, style: { animationDelay: 900 + i * 350 + 'ms' } }, bar, h('span', { class: 'kz-let' }, LET[i]), h('span', { class: 'kz-txt' }, t), num, who), who, num, bar };
          });
          main.replaceChildren(h('div', { class: 'kz-q' }, fx.words(q.q)), h('div', { class: 'kz-time' }, h('i')), h('div', { class: 'kz-grid' }, ans.map(a => a.el)));
        }
        box.dataset.ph = ph;
        const got = [...P.values()].filter(p => p.pick >= 0).length;
        if (changed && ph === 'open') { const b = main.querySelector('.kz-time i'); b.style.animationDuration = OPEN + 'ms'; b.classList.add('run'); fx.quake(main.firstChild, 5); }
        if (changed && ph === 'show') {
          if (q.trick) main.append(h('div', { class: 'kz-trick' }, '🎣 Haczyk! ' + q.trick));
          const list = [...P.values()], most = Math.max(1, ...ans.map((_, i) => list.filter(p => p.pick === i).length));
          ans.forEach((a, i) => {
            const ps = list.filter(p => p.pick === i), good = q.ok.includes(i);
            a.el.classList.add(good ? 'right' : 'wrong');
            a.bar.style.width = ps.length / most * 100 + '%';
            a.num.textContent = ps.length + '×';
            a.who.replaceChildren(...ps.slice(0, 14).map((p, k) => h('span', { class: 'kz-chip', style: { animationDelay: 300 + k * 70 + 'ms' } }, Q.skins.el(p.avatar), ' ' + p.name)), ps.length > 14 ? h('span', { class: 'kz-chip' }, '+' + (ps.length - 14)) : '');
            if (good) { fx.burstEl(a.el, { n: 50, power: 620, colors: ['#ffd93d', '#fff', '#5fb0ff'] }); }
          });
        }
        const none = [...P.values()].filter(p => p.pick < 0).length;
        info.replaceChildren(h('span', {}, 'Pytanie ', h('b', {}, (n + 1) + ' / ' + qs.length)),
          h('span', {}, ph === 'read' ? 'Czytaj pytanie…' : ph === 'lock' ? 'Ostatecznie? Definitywnie?' : ph === 'open' ? 'Odpowiedzi: ' + got + ' / ' + P.size : none ? 'Bez odpowiedzi: ' + none : 'Wszyscy odpowiedzieli!'),
          ph === 'show' ? h('button', { class: 'btn', onclick: ask }, n + 1 < qs.length ? 'Dalej ▶' : 'Wyniki ▶') : ph === 'open' ? h('button', { class: 'btn ghost', onclick: lock }, 'Koniec czasu') : null);
      };
      draw(true);
      return () => { draw = () => {}; };
    }
    return {
      view,
      join(id, who) { P.set(id, { name: who.name, avatar: who.avatar, score: 0, pick: -1, ms: 0, good: false, plus: 0 }); draw(); },
      leave(id) { P.delete(id); draw(); allIn(); },
      msg(id, m) {
        const p = P.get(id);
        if (!p) return;
        if (m.k === 'hi') tell(id, p);
        else if (m.k === 'pick' && ph === 'open' && m.n === n && p.pick < 0 && Number.isInteger(m.i) && m.i >= 0 && m.i < cur().a.length) { p.pick = m.i; p.ms = Date.now() - openAt; tell(id, p); draw(); allIn(); }
      },
      stop() { dead = true; clearTimeout(timer); }
    };
  }

  // ---------- gracz: telefon jako pilot ----------
  function start(ctx) {
    const box = h('div', { class: 'kz-pad' });
    ctx.root.classList.add('kz-root'); ctx.root.append(box);
    let key = '', picked = -1, S = null;
    const say = (icon, big, small, cls) => box.replaceChildren(h('div', { class: 'kz-say ' + (cls || '') }, h('div', { class: 'big-emoji' }, icon), h('h2', {}, big), small ? h('p', {}, small) : null));
    function tap(i, el) {
      if (picked >= 0 || !S || S.ph !== 'open') return;
      picked = i;
      ctx.net.send({ k: 'pick', n: S.n, i });
      fx.burstEl(el, { n: 26, power: 460, colors: ['#ffd93d', '#fff', '#5fb0ff'] });
      box.firstChild.classList.add('sent'); el.classList.add('mine');
    }
    ctx.net.onMsg(s => {
      S = s;
      const k = s.ph + s.n;
      if (k === key) return;                 // to samo pytanie i ten sam etap — nic nowego do pokazania
      key = k;
      if (s.ph === 'wait') return say('🎟️', 'Zaraz zaczynamy!', 'Pytania i odpowiedzi zobaczysz na dużym ekranie.');
      if (s.ph === 'read') { picked = -1; return say('👀', 'Pytanie ' + (s.n + 1) + ' z ' + s.total, 'Patrz na duży ekran…'); }
      if (s.ph === 'open') {
        picked = s.pick;
        const pad = h('div', { class: 'kz-btns' + (picked >= 0 ? ' sent' : '') }, LET.slice(0, s.m).map((l, i) => {
          const b = h('button', { class: 'kz-btn c' + i + (picked === i ? ' mine' : ''), 'aria-label': 'Odpowiedź ' + l, style: { animationDelay: i * 60 + 'ms' }, onclick: () => tap(i, b) }, l);
          return b;
        }));
        const bar = h('i', { class: 'run', style: { animationDuration: Math.max(1, s.left) + 'ms' } });
        box.replaceChildren(pad, h('div', { class: 'kz-time' }, bar));
        return;
      }
      if (s.ph === 'lock') return say('🥁', 'Ostatecznie?', s.pick >= 0 ? 'Twoja odpowiedź: ' + LET[s.pick] : 'Brak odpowiedzi.');
      if (s.ph === 'show') {
        ctx.setScore(s.sc);
        const good = 'Dobra odpowiedź: ' + s.right.map(i => LET[i]).join(', ');
        say(s.ok ? '✔️' : s.pick < 0 ? '⏰' : '✖️', s.ok ? '+' + Q.fmt(s.plus) + ' kuponów!' : s.pick < 0 ? 'Koniec czasu!' : 'Niestety, źle!', (s.ok ? '' : good + ' · ') + 'Miejsce ' + s.place + ' z ' + s.of, s.ok ? 'ok' : 'bad');
        fx.flash(s.ok ? 'good' : 'bad');
        if (s.ok) fx.burstEl(box, { n: 60, power: 720, colors: ['#ffd93d', '#fff', '#5fb0ff'] }); else fx.quake(box, 14);
      }
    });
    const onKey = e => { const i = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase()); const b = i >= 0 && e.key.length === 1 && box.querySelectorAll('.kz-btn')[i]; if (b) b.click(); };
    document.addEventListener('keydown', onKey);
    say('🎟️', 'Zaraz zaczynamy!', 'Pytania i odpowiedzi zobaczysz na dużym ekranie.');
    ctx.net.send({ k: 'hi' });
    return () => document.removeEventListener('keydown', onKey);
  }

  Q.registerMode({
    id: 'kuponezy', name: 'KuponeŻy', title, icon: '🎟️', color: '#1f6fff', unit: 'kuponów', theme: 'kupon',
    adminOnly: true, hostOnly: true, prepare, world, start,
    lobbyInfo: quiz => 'Pytań: ' + Math.min(MAX, prepare(quiz).length),
    duration: quiz => prepare(quiz).length * (6500 + OPEN + LOCK + SHOW + 1000) + 30000,   // tylko zabezpieczenie: grę kończy ostatnie pytanie
    desc: 'Teleturniej na żywo! Pytania są na dużym ekranie, a na telefonie klikasz A, B, C albo D. Wszyscy odpowiadają jednocześnie.'
  });

  // ---------- wejście: reflektory, lecące kupony i podkreślone Ż ----------
  const coupon = (x, y, r, i) => `<g transform="translate(${x} ${y}) rotate(${r})"><g class="kz-coupon" style="animation-delay:${0.15 + i * 0.12}s"><path d="M-95-48H95v32a16 16 0 0 0 0 32v32H-95V16a16 16 0 0 0 0-32z" fill="#ffd93d"/><path d="M42-40V40" stroke="#b98200" stroke-width="5" stroke-dasharray="9 8"/><path d="M-72-14H22M-72 12H-8" stroke="#b98200" stroke-width="10" stroke-linecap="round"/></g></g>`;
  fx.scenes.kuponezy = {
    art: () => `<div class="kz-beam b1"></div><div class="kz-beam b2"></div><div class="kz-beam b3"></div><svg viewBox="0 0 800 460">${[230, 180, 130].map((r, i) => `<circle class="kz-ring" style="animation-delay:${i * 0.15}s" cx="400" cy="230" r="${r}" fill="none" stroke="#5fb0ff" stroke-width="${10 - i * 2}" opacity="${0.35 + i * 0.2}"/>`).join('')}${[[230, 130, -24], [575, 120, 18], [210, 330, 16], [590, 335, -14], [400, 230, 0]].map((c, i) => coupon(c[0], c[1], c[2], i)).join('')}</svg>`,
    beats: [[800, 24, 480], [1500, 34, 620], [2000, 60, 900]].map(([t, n, power]) => [t, sc => { const c = fx.center(sc.querySelector('svg')); fx.burst(c.x, c.y, { n, power, colors: ['#ffd93d', '#fff', '#5fb0ff'] }); fx.quake(sc, 9); }])
  };
})();
