// Tryb gry: Gorąca bomba — kto ma bombę, musi dobrze odpowiedzieć i podać ją dalej, zanim wybuchnie.
(function () {
  const { h, randInt, pick } = Q;
  const CFG = { good: 100, calm: 60, fuse: [16, 26], minAfterPass: 5000, lose: 0.3, loseMin: 60, bonus: 40, cut: 4000, perBomb: 6, maxShield: 1 };
  const BOOM = ['#ffd93d', '#ff9a3d', '#ff5a1f', '#2b2118'];
  const fuseMs = () => randInt(CFG.fuse[0], CFG.fuse[1]) * 1000;

  function give(w, b, p, from) {
    b.p = p; b.until = Math.max(b.until, w.now() + CFG.minAfterPass);
    w.hit(p, { type: 'bomb', from: from ? from.name : '' });
  }
  const held = (w, p) => w.bombs.find(b => b.p === p);

  const bomb = (g, s, hot, t) => {
    g.fillStyle = hot ? (Math.sin(t * 22) > 0 ? '#d81e2c' : '#2b2118') : '#2b2118'; g.beginPath(); g.arc(0, 0, s, 0, 7); g.fill(); g.fillRect(-s * 0.28, -s * 1.22, s * 0.56, s * 0.4);
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(-s * 0.36, -s * 0.36, s * 0.2, 0, 7); g.fill();
    g.strokeStyle = '#b9793d'; g.lineWidth = s * 0.14; g.beginPath(); g.moveTo(0, -s * 1.2); g.quadraticCurveTo(s * 0.3, -s * 1.8, s * 0.75, -s * 1.6); g.stroke();
    g.fillStyle = pick(['#ffd93d', '#ff9a1f', '#fff']); g.save(); g.translate(s * 0.75, -s * 1.6); g.rotate(t * 9); g.beginPath(); for (let i = 0; i < 12; i++) { const q = i % 2 ? s * 0.18 : s * (0.38 + Math.random() * 0.2); g.lineTo(Math.cos(i * 0.5236) * q, Math.sin(i * 0.5236) * q); } g.fill(); g.restore();
  };
  Q.arena.art.bomb = bomb;                // rysunek używany też w samouczku

  Q.arena({
    id: 'bomba', name: 'Gorąca bomba', icon: '💣', color: '#d81e2c', unit: 'pkt', alone: 100,
    desc: 'Masz bombę? Odpowiedz dobrze i podaj ją rywalowi, zanim wybuchnie. Nikt nie wie, ile zostało czasu!',
    setup(w) { w.bombs = []; w.nextBomb = w.now() + 9000; w.lastBoom = null; },
    leave(w, p) { const b = held(w, p); if (b) { const r = pick(w.all().filter(x => !held(w, x))); if (r) give(w, b, r); else w.bombs = w.bombs.filter(x => x !== b); } },
    tick(w) {
      const t = w.now(), n = w.all().length;
      w.bombs.filter(b => b.until <= t).forEach(b => {
        w.bombs = w.bombs.filter(x => x !== b); w.nextBomb = t + 4000; w.lastBoom = b.p;
        const was = b.p.score; w.add(b.p, -Math.max(CFG.loseMin, was * CFG.lose));
        const lost = was - b.p.score;
        w.others(b.p).forEach(x => w.add(x, CFG.bonus));
        w.ev('boom', { a: b.p, n: lost }); w.hit(b.p, { type: 'boom', n: lost }); w.news('💥 BUM! ' + b.p.name + '  (-' + lost + ' pkt)');
      });
      if (n > 1 && w.bombs.length < Math.ceil(n / CFG.perBomb) && t >= w.nextBomb) {
        const can = w.all().filter(x => !held(w, x) && !w.busy(x)), free = can.filter(x => x !== w.lastBoom), p = pick(free.length ? free : can);
        if (p) { const b = { p: null, until: t + fuseMs() }; w.bombs.push(b); give(w, b, p); w.ev('drop', { a: p }); w.news('💣 Nowa bomba: ' + p.name); w.nextBomb = t + 2500; }
      }
    },
    me(w, p) { const b = held(w, p); return { b: b ? (b.until - w.now() < 6000 ? 2 : 1) : 0 }; },
    turn(w, p) { const hot = held(w, p); w.add(p, hot ? CFG.good : CFG.calm); return { bomb: hot ? 1 : 0, any: w.bombs.length ? 1 : 0, full: p.shield >= CFG.maxShield ? 1 : 0 }; },
    act(w, p, a) {
      const b = held(w, p);
      if (p.turn.bomb) {
        if (!b) return { late: 1 };                   // wybuchła w trakcie wybierania
        const r = w.rival(p, a.n); if (!r) return {};
        if (w.block(r)) { w.ev('pass', { a: p, b: r, back: 1 }); w.say(r, '🧤 Rękawice odbijają bombę: ' + p.name, 'good'); b.until = Math.max(b.until, w.now() + CFG.minAfterPass); return { back: 1, who: r.name }; }
        if (held(w, r)) { w.say(r, '💣 Druga bomba odbija się od Ciebie!', ''); return { back: 1, who: r.name }; }
        give(w, b, r, p); w.ev('pass', { a: p, b: r }); w.news('💣 ' + p.name + ' → ' + r.name);
        return { passed: 1, who: r.name };
      }
      if (a.id === 'glove') { p.shield = CFG.maxShield; return { glove: 1 }; }
      if (a.id === 'cut') {
        const t = w.now(); w.bombs.forEach(x => { if (x.p !== p) { x.until = Math.max(t + 2500, x.until - CFG.cut); w.say(x.p, '✂️ ' + p.name + ' skraca Ci lont!', 'bad'); } });
        w.ev('cut', { a: p }); w.news('✂️ ' + p.name + ' skraca lont'); return { cut: w.bombs.length };
      }
      w.add(p, CFG.good); return { coins: CFG.good };
    },
    bot: (w, p) => (p.turn.bomb ? { n: (Math.random() < 0.5 ? w.rank().find(x => x !== p) : pick(w.others(p))).n } : { id: pick(['coins', 'coins', 'cut', p.shield ? 'coins' : 'glove']) }),
    strip: (ui, m) => [m.b ? h('span', { class: 'ar-tag bomb' }, '💣 MASZ BOMBĘ! Odpowiedz i podaj dalej!') : h('span', { class: 'ar-tag' }, '😌 Nie masz bomby')],
    onMe(ui, m) {                                     // bomba tyka na ekranie
      ui.root.classList.toggle('alarm', !!m.b);
      let e = ui.root.querySelector('.bo-hold');
      if (!m.b) { if (e) e.remove(); return; }
      if (!e) { e = h('div', { class: 'bo-hold', 'aria-hidden': 'true' }, '💣'); ui.root.append(e); }
      e.classList.toggle('hot', m.b === 2);
    },
    async choose(ui, t) {
      if (t.bomb) return { n: (await ui.target('💣 Komu podajesz bombę?', t.list))[0] };
      return { id: await ui.cards('+' + CFG.calm + ' pkt! Co robisz?', [
        { id: 'coins', icon: '💰', name: 'Punkty', desc: 'Dodatkowe +' + CFG.good + ' pkt' },
        { id: 'glove', icon: '🧤', name: 'Rękawice', desc: t.full ? 'Już je masz' : 'Odbiją bombę, gdy ktoś Ci ją poda', off: t.full },
        { id: 'cut', icon: '✂️', name: 'Skróć lont', desc: t.any ? 'Cudze bomby wybuchną szybciej' : 'Teraz nikt nie ma bomby', off: !t.any }]) };
    },
    async result(ui, r) {
      if (r.passed) { Q.fx.burstEl(ui.root, { n: 36, power: 600 }); await ui.show(1000, '', h('div', { class: 'bo-pass' }, '💣'), h('h2', {}, 'Uff! Bombę ma teraz ' + r.who)); }
      else if (r.back) { Q.fx.quake(ui.root, 18); await ui.show(1300, '', h('div', { class: 'big-emoji' }, '🧤'), h('h2', {}, r.who + ' odbija bombę!'), h('p', {}, 'Wraca do Ciebie. Odpowiadaj szybko!')); }
      else if (r.coins) ui.ctx.toast('💰 +' + r.coins, 'good');
      else if (r.glove) ui.ctx.toast('🧤 Rękawice gotowe', 'good');
      else if (r.cut != null) ui.ctx.toast('✂️ Lont skrócony!', 'good');
    },
    hit(ui, m) {
      if (m.type === 'bomb') { Q.fx.flash('bad'); Q.fx.quake(ui.root, 16); ui.ctx.toast(m.from ? '💣 ' + m.from + ' podaje Ci bombę!' : '💣 Bomba spada na Ciebie!', 'bad'); }
      else if (m.type === 'boom') {
        Q.fx.flash('boom'); Q.fx.quake(ui.root, 34); const c = Q.fx.center(ui.root); Q.fx.smoke(c.x, c.y, 34); Q.fx.burst(c.x, c.y, { n: 110, power: 1100, colors: BOOM, size: [8, 22] });
        const e = h('div', { class: 'bo-boom' }, h('b', {}, 'BUM!'), h('span', {}, '-' + m.n + ' pkt')); ui.root.append(e); setTimeout(() => e.remove(), 1700);
      }
    },
    view(st, w) {
      const fly = new Set();                         // bomba w locie nie jest rysowana nad graczem
      return {
        draw(g) {
          g.fillStyle = '#ffe9d2'; g.fillRect(-40, -40, 1280, 780);
          g.save(); g.translate(600, 360); g.rotate(st.t * 0.05); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#ffdcb8' : '#ffe9d2'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 900, i * 0.3927, (i + 1) * 0.3927); g.fill(); } g.restore();
          g.fillStyle = '#ffc98f'; g.beginPath(); g.ellipse(600, 380, 210, 100, 0, 0, 7); g.fill(); st.text(g, w.bombs.length ? 'TIK… TAK…' : '…', 600, 380, 50 + Math.sin(st.t * 6) * 3, '#e85d00');
          const all = w.all().sort((a, b) => a.n - b.n), ms = st.ring(all), t = w.now();
          all.map((p, i) => [p, ms[i]]).sort((a, b) => a[1].y - b[1].y).forEach(([p, m]) => {
            const b = held(w, p), hot = b && b.until - t < 6000;
            if (b) { g.fillStyle = 'rgba(216,30,44,' + (0.22 + Math.sin(st.t * (hot ? 20 : 8)) * 0.12) + ')'; g.beginPath(); g.arc(m.x, m.y, m.size * 0.85, 0, 7); g.fill(); }
            g.save(); if (b) g.translate(Math.sin(st.t * 40) * (hot ? 4 : 1.5), 0); st.man(g, p, m, { color: b ? '#d81e2c' : '#fff', edge: b ? '#fff' : '#2b2118' }); g.restore();
            if (p.shield) { g.fillStyle = '#ff7a00'; [-1, 1].forEach(s => { g.beginPath(); g.arc(m.x + s * m.size * 0.55, m.y + m.size * 0.16, m.size * 0.17, 0, 7); g.fill(); g.stroke(); }); }
            if (m.v.soot > 0) { m.v.soot -= st.dt; g.globalAlpha = Math.min(0.7, m.v.soot); g.fillStyle = '#2b2118'; g.beginPath(); g.arc(m.x, m.y, m.size * 0.55, 0, 7); g.fill(); g.globalAlpha = 1; }
            if (b && !fly.has(b)) { g.save(); g.translate(m.x, m.y - m.size * 0.72); const z = 1 + Math.abs(Math.sin(st.t * (hot ? 12 : 5))) * (hot ? 0.3 : 0.12); g.scale(z, z); bomb(g, m.size * 0.27, hot, st.t); g.restore(); }
          });
        },
        on(type, d) {
          const a = st.at(d.a), up = m => ({ x: m.x, y: m.y - m.size * 0.72 });
          if (type === 'boom') { st.boom(a.x, a.y, 110, BOOM, 760); st.shake(26); a.v.soot = 3; a.hop = 1; st.pop(a.x, a.y - 70, '-' + d.n, '#ff8a8a'); }
          else if (type === 'drop') { const b = held(w, d.a); fly.add(b); st.fly({ x: a.x, y: -90 }, () => up(a), 600, g => bomb(g, 24, false, st.t), () => { fly.delete(b); st.shake(8); }, 0); }
          else if (type === 'pass') {
            const b = st.at(d.b), x = held(w, d.back ? d.a : d.b); fly.add(x); a.hop = 1;
            st.fly(up(a), () => up(b), 480, (g, e) => { g.rotate(e * 9); bomb(g, 22, false, st.t); }, () => { if (!d.back) { fly.delete(x); b.hop = 1; return; } st.boom(b.x, b.y, 14, ['#ff7a00', '#fff'], 240); st.pop(b.x, b.y - 60, 'Odbita!', '#ffd93d'); st.fly(up(b), () => up(a), 420, (g, e) => { g.rotate(-e * 9); bomb(g, 22, false, st.t); }, () => fly.delete(x), 170); }, 190);
          } else if (type === 'cut') { w.bombs.forEach(b => { if (b.p !== d.a) { const m = st.at(b.p); st.pop(m.x, m.y - 80, 'Lont!', '#ffd93d'); st.boom(m.x, m.y - 60, 12, ['#ffd93d', '#fff'], 240); } }); }
        }
      };
    },
    scene: {                                        // bomba tyka, rośnie i wybucha
      art: me => `<div class="bo-ring"></div><svg viewBox="0 0 800 460"><g class="bo-big"><circle cx="400" cy="262" r="136" fill="#2b2118"/><rect x="362" y="104" width="76" height="44" rx="8" fill="#2b2118"/><path d="M400 106q34-62 94-40" stroke="#b9793d" stroke-width="13" fill="none"/><circle cx="350" cy="210" r="26" fill="#fff" opacity=".35"/><circle cx="356" cy="262" r="17" fill="#fff"/><circle cx="444" cy="262" r="17" fill="#fff"/><circle cx="359" cy="264" r="8" fill="#2b2118"/><circle cx="441" cy="264" r="8" fill="#2b2118"/><path d="M356 316q44 30 88 0" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/></g><g class="bo-spark"><path d="M498 22l10 30 31-9-17 27 26 18-32 4 3 32-24-22-24 22 3-32-32-4 26-18-17-27 31 9z" fill="#ffd93d"/></g></svg>`,
      beats: [[2050, sc => { Q.fx.flash('boom'); Q.fx.quake(sc, 36); const c = Q.fx.center(sc.lastChild); Q.fx.smoke(c.x, c.y, 34); Q.fx.burst(c.x, c.y, { n: 150, power: 1300, colors: BOOM, size: [10, 28] }); }]]
    }
  });
})();
