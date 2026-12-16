// Tryb gry: Złodzieje — schowaj skarb w jednej z trzech kryjówek, w drugiej ustaw pułapkę i okradaj innych.
(function () {
  const { h, randInt, pick } = Q;
  const CFG = { dig: 150, good: 50, steal: 0.3, stealMin: 80, trap: 0.2, trapMin: 60, cage: 5000, empty: 20 };
  const SPOTS = [{ icon: '🏺', name: 'Waza' }, { icon: '🗿', name: 'Posąg' }, { icon: '🌵', name: 'Kaktus' }];
  const spot = v => Math.max(0, Math.min(2, Math.floor(Number(v)) || 0));
  const shuffleHome = p => { p.gold = randInt(0, 2); p.trap = (p.gold + randInt(1, 2)) % 3; };

  const choices = (ui, title, note, opts) => new Promise(done => {
    let sent = false;
    const o = ui.over('wide zl', h('h2', {}, title), h('p', { class: 'muted' }, note), h('div', { class: 'zl-spots' }, SPOTS.map((s, i) => h('button', { class: 'zl-spot', disabled: opts.off === i || null, onclick: e => {
      if (sent) return; sent = true; const b = e.currentTarget; b.classList.add('go'); Q.fx.quake(b, 8); setTimeout(() => { o.remove(); done(i); }, 450);
    } }, h('span', { class: 'ar-ic' }, s.icon), h('b', {}, s.name)))));
  });

  const pot = (g, i, x, y, s) => {               // waza, posąg, kaktus
    if (i === 0) { g.fillStyle = '#d9773a'; g.beginPath(); g.ellipse(x, y, s * 0.36, s * 0.42, 0, 0, 7); g.fill(); g.fillRect(x - s * 0.17, y - s * 0.58, s * 0.34, s * 0.24); g.fillStyle = '#ffc56b'; g.fillRect(x - s * 0.34, y - s * 0.06, s * 0.68, s * 0.1); }
    else if (i === 1) { g.fillStyle = '#9a93b0'; g.beginPath(); g.roundRect(x - s * 0.28, y - s * 0.58, s * 0.56, s, 8); g.fill(); g.fillStyle = '#5c5577'; g.fillRect(x - s * 0.2, y - s * 0.32, s * 0.14, s * 0.08); g.fillRect(x + s * 0.06, y - s * 0.32, s * 0.14, s * 0.08); g.fillRect(x - s * 0.13, y + s * 0.06, s * 0.26, s * 0.07); }
    else { g.strokeStyle = '#4fa36b'; g.lineWidth = s * 0.24; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + s * 0.34); g.lineTo(x, y - s * 0.42); g.stroke(); g.lineWidth = s * 0.15; g.beginPath(); g.moveTo(x, y + s * 0.06); g.lineTo(x + s * 0.3, y); g.lineTo(x + s * 0.3, y - s * 0.22); g.moveTo(x, y - s * 0.06); g.lineTo(x - s * 0.28, y - s * 0.12); g.lineTo(x - s * 0.28, y - s * 0.3); g.stroke(); g.lineCap = 'butt'; }
  };
  Q.arena.art.pot = pot;                // rysunek używany też w samouczku

  Q.arena({
    id: 'zlodzieje', name: 'Złodzieje', icon: '🕵️', color: '#3a2f6b', unit: 'monet', secret: true, alone: 150,
    desc: 'Ukryj skarb, zastaw pułapkę i okradaj innych. Zgadniesz kryjówkę czy wpadniesz do klatki?',
    init(w, p) { shuffleHome(p); },
    me: (w, p) => ({ g: p.gold, t: p.trap }),
    turn(w, p) { w.add(p, CFG.good); return { rich: w.rivals(p).some(x => x.score > 0) ? 1 : 0 }; },
    act(w, p, a) {
      if (a.id === 'hide') { p.gold = spot(a.g); p.trap = spot(a.t) === p.gold ? (p.gold + 1) % 3 : spot(a.t); w.add(p, CFG.good); w.ev('hide', { a: p }); return { hide: 1 }; }
      if (a.id === 'rob') {
        const r = w.rival(p, a.n), i = spot(a.i); if (!r) return {};
        if (i === r.gold) {
          const n = w.move(r, p, Math.max(CFG.stealMin, r.score * CFG.steal));
          shuffleHome(r);                             // okradziony dostaje nową, losową kryjówkę
          w.ev('rob', { a: p, b: r, i, n, what: 'gold' }); w.hit(r, { type: 'robbed', from: p.name, n }); w.news('💰 ' + p.name + ' okrada: ' + r.name + '  (' + n + ')');
          return { what: 'gold', n, who: r.name, i };
        }
        if (i === r.trap) {
          const n = w.move(p, r, Math.max(CFG.trapMin, p.score * CFG.trap));
          w.stun(p, 'cage', CFG.cage, r);
          w.ev('rob', { a: p, b: r, i, n, what: 'trap' }); w.say(r, '🪤 ' + p.name + ' wpada w Twoją pułapkę! +' + n, 'good'); w.news('🪤 ' + p.name + ' wpada w pułapkę: ' + r.name);
          return { what: 'trap', n, who: r.name, i };
        }
        w.add(p, CFG.empty); w.ev('rob', { a: p, b: r, i, n: 0, what: 'empty' }); w.say(r, '👀 ' + p.name + ' szuka u Ciebie i nic nie znajduje!', '');
        return { what: 'empty', who: r.name, i };
      }
      w.add(p, CFG.dig); w.ev('dig', { a: p, n: CFG.dig });
      return { dig: CFG.dig };
    },
    bot(w, p) {
      const rich = w.rank().filter(x => x !== p && x.score > 0);
      if (rich.length && Math.random() < 0.55) return { id: 'rob', n: pick(rich.slice(0, 4)).n, i: randInt(0, 2) };
      return Math.random() < 0.2 ? { id: 'hide', g: randInt(0, 2), t: randInt(0, 2) } : { id: 'dig' };
    },
    strip: (ui, m) => (m.g == null ? [] : [h('span', { class: 'ar-tag' }, '💰 Skarb: ', h('b', {}, SPOTS[m.g].icon)), h('span', { class: 'ar-tag' }, '🪤 Pułapka: ', h('b', {}, SPOTS[m.t].icon))]),
    async choose(ui, t) {
      const id = await ui.cards('+' + CFG.good + ' monet! Co robisz?', [
        { id: 'dig', icon: '⛏️', name: 'Kop', desc: 'Pewne +' + CFG.dig + ' monet' },
        { id: 'rob', icon: '🕵️', name: 'Okradnij', desc: t.rich ? 'Zgadnij kryjówkę i zabierz 30%!' : 'Nikt nie ma jeszcze monet', off: !t.rich },
        { id: 'hide', icon: '🙈', name: 'Schowaj skarb', desc: 'Wybierz kryjówkę i pułapkę, +' + CFG.good }]);
      if (id === 'dig') return { id };
      if (id === 'hide') { const g = await choices(ui, '💰 Gdzie chowasz skarb?', 'Tylko Ty to widzisz.', {}); return { id, g, t: await choices(ui, '🪤 Gdzie stawiasz pułapkę?', 'Złodziej, który tu zajrzy, odda Ci monety.', { off: g }) }; }
      const who = await ui.target('🕵️ Kogo okradasz?', t.list.filter(x => x[3] > 0));
      return { id, n: who[0], i: await choices(ui, 'Gdzie ' + who[1] + ' trzyma skarb?', 'W jednej kryjówce jest skarb, w drugiej pułapka, trzecia jest pusta.', {}) };
    },
    async result(ui, r) {
      if (r.dig) { Q.fx.burst(innerWidth / 2, innerHeight * 0.6, { n: 40, power: 620, up: 360, kinds: ['coin'], colors: Q.fx.GOLD, size: [12, 24] }); ui.ctx.toast('⛏️ +' + r.dig, 'good'); return ui.ctx.sleep(400); }
      if (r.hide) return ui.ctx.toast('🙈 Skarb schowany!', 'good');
      if (!r.what) return;
      // napięcie: kryjówka trzęsie się, a potem pokazuje, co w niej było
      const ic = h('span', { class: 'zl-open' }, SPOTS[r.i].icon), txt = h('h2', {}, 'Zaglądasz do środka…');
      const o = ui.over('', ic, txt, h('p', {}, ' '));
      await ui.ctx.sleep(1100); if (ui.dead) return;
      ic.classList.add('done'); ic.replaceChildren(r.what === 'gold' ? '💰' : r.what === 'trap' ? '🪤' : '🕸️');
      const line = { gold: ['SKARB! +' + r.n, r.who + ' traci monety'], trap: ['To pułapka! -' + r.n, 'Monety dostaje ' + r.who], empty: ['Pusto!', 'Tylko +' + CFG.empty + ' monet'] }[r.what];
      txt.replaceChildren(line[0]); o.querySelector('p').replaceChildren(line[1]);
      if (r.what === 'gold') { Q.fx.burstEl(ic, { n: 80, power: 820, up: 420, kinds: ['coin', 'coin', 'star'], colors: Q.fx.GOLD, size: [14, 26] }); Q.fx.flash('good'); } else if (r.what === 'trap') { Q.fx.flash('bad'); Q.fx.quake(ui.root, 26); } else { const c = Q.fx.center(ic); Q.fx.smoke(c.x, c.y, 14, '#b9a98f'); }
      await ui.ctx.sleep(1500); o.remove();
    },
    hit(ui, m) {
      const e = h('div', { class: 'zl-thief', 'aria-hidden': 'true' }, '🕵️'); ui.root.append(e); setTimeout(() => e.remove(), 1500);
      Q.fx.flash('bad'); ui.ctx.toast('🕵️ ' + m.from + ' kradnie Ci ' + m.n + ' monet! Masz nową kryjówkę.', 'bad');
    },
    view(st, w) {
      const stars = Array.from({ length: 80 }, () => [Math.random() * 1200, Math.random() * 300, Math.random() * 6]);
      const away = new Set();
      const place = (m, i) => ({ x: m.x + (i - 1) * m.size * 0.62, y: m.y + m.size * 0.95 });
      return {
        draw(g) {
          const sky = g.createLinearGradient(0, 0, 0, 700); sky.addColorStop(0, '#1d1640'); sky.addColorStop(0.45, '#4a3a86'); sky.addColorStop(1, '#8a5f8f'); g.fillStyle = sky; g.fillRect(-40, -40, 1280, 780);
          g.fillStyle = '#fff'; stars.forEach(s => { g.globalAlpha = 0.5 + Math.sin(st.t * 2 + s[2]) * 0.4; g.beginPath(); g.arc(s[0], s[1], 2, 0, 7); g.fill(); }); g.globalAlpha = 1;
          g.fillStyle = '#fff0bd'; g.beginPath(); g.arc(600, 92, 46, 0, 7); g.fill(); g.fillStyle = '#251c50'; g.beginPath(); g.arc(622, 80, 42, 0, 7); g.fill();
          g.fillStyle = '#6a4d80'; g.beginPath(); g.moveTo(40, 330); g.lineTo(230, 120); g.lineTo(420, 330); g.moveTo(820, 330); g.lineTo(1000, 150); g.lineTo(1180, 330); g.fill();
          g.fillStyle = '#c99a6b'; g.beginPath(); g.moveTo(-40, 270); g.quadraticCurveTo(300, 190, 640, 260); g.quadraticCurveTo(980, 190, 1240, 270); g.lineTo(1240, 740); g.lineTo(-40, 740); g.fill();
          if (!Q.fx.calm) for (let i = 0; i < 2; i++) { const x = 600 + Math.sin(st.t * 0.6 + i * 2.4) * 460, y = 440 + Math.cos(st.t * 0.8 + i * 1.7) * 150; g.fillStyle = 'rgba(255,240,180,.2)'; g.beginPath(); g.ellipse(x, y, 130, 64, 0, 0, 7); g.fill(); }
          const all = w.all().sort((a, b) => a.n - b.n), n = all.length, cols = Math.min(8, Math.max(2, Math.ceil(Math.sqrt(n * 2.1)))), rows = Math.ceil(n / cols), sz = Math.min(84, 520 / rows * 0.4, 1150 / cols * 0.42), max = Math.max(300, ...all.map(p => p.score)), t = w.now();
          all.forEach((p, i) => {
            const r = Math.floor(i / cols), inRow = r === rows - 1 ? n - r * cols : cols, m = st.put(p, 600 + (i % cols - (inRow - 1) / 2) * Math.min(250, 1150 / cols), 225 + (r + 0.35) * Math.min(250, 490 / rows), sz);
            const pile = Math.ceil(p.score / max * 9);
            for (let k = 0; k < pile; k++) { g.fillStyle = k % 2 ? '#ffd24d' : '#e69a12'; g.beginPath(); g.ellipse(m.x + sz * 0.72 + (k % 3 - 1) * sz * 0.13, m.y + sz * 0.36 - Math.floor(k / 3) * sz * 0.13, sz * 0.15, sz * 0.075, 0, 0, 7); g.fill(); }
            if (!away.has(p.n)) st.man(g, p, m, { noName: true });
            SPOTS.forEach((_, k) => { const q = place(m, k), v = m.v['s' + k] || 0; if (v > 0) m.v['s' + k] = v - st.dt; pot(g, k, q.x + (v > 0 ? Math.sin(st.t * 50) * 4 : 0), q.y, sz * 0.5); });
            st.text(g, p.name, m.x, m.y - sz * 0.66, Math.max(14, sz * 0.23), '#fff', '#2b2118'); st.text(g, Q.fmt(p.score), m.x + sz * 0.95, m.y - sz * 0.22, Math.max(13, sz * 0.2), '#ffd24d', '#2b2118');
            if (p.stun > t && !away.has(p.n)) { g.strokeStyle = '#2b2118'; g.lineWidth = 5; for (let k = -2; k < 3; k++) { g.beginPath(); g.moveTo(m.x + k * sz * 0.24, m.y - sz * 0.55); g.lineTo(m.x + k * sz * 0.24, m.y + sz * 0.45); g.stroke(); } g.beginPath(); g.moveTo(m.x - sz * 0.52, m.y - sz * 0.55); g.lineTo(m.x + sz * 0.52, m.y - sz * 0.55); g.moveTo(m.x - sz * 0.52, m.y + sz * 0.45); g.lineTo(m.x + sz * 0.52, m.y + sz * 0.45); g.stroke(); }
          });
        },
        on(type, d) {
          const a = st.at(d.a);
          if (type === 'dig') { a.hop = 1; st.pop(a.x, a.y - 60, '+' + d.n, '#ffd24d'); return st.boom(a.x, a.y, 14, Q.fx.GOLD, 280); }
          if (type === 'hide') return st.boom(a.x, a.y + 40, 16, ['#c99a6b', '#fff3dc'], 240);
          if (type !== 'rob' || away.has(d.a.n)) return;
          const b = st.at(d.b), q = () => place(b, d.i), img = st.skin(d.a.avatar), s = a.size * 0.86;
          const run = (g, e) => { const k = Math.sin(e * 30); g.rotate(k * 0.14); if (img) g.drawImage(img, -s / 2, -s * 0.8 - Math.abs(k) * 9, s, s); g.fillStyle = '#2b2118'; g.fillRect(-s * 0.42, -s * 0.42 - Math.abs(k) * 9, s * 0.84, s * 0.15); };
          away.add(d.a.n);
          st.fly(a, q, 900, run, () => {
            const p = q(); b.v['s' + d.i] = 0.6;
            if (d.what === 'gold') { st.boom(p.x, p.y, 44, Q.fx.GOLD, 480); st.pop(p.x, p.y - 30, '+' + d.n, '#ffd24d'); st.shake(6); } else if (d.what === 'trap') { st.boom(p.x, p.y, 34, ['#d81e2c', '#ff9a3d', '#2b2118'], 480); st.pop(p.x, p.y - 30, 'PUŁAPKA!', '#ff8a8a'); st.shake(12); } else st.pop(p.x, p.y - 30, 'Pusto', '#fff');
            st.fly(p, () => ({ x: a.x, y: a.y }), 800, (g, e) => { run(g, e); if (d.what === 'gold') { g.fillStyle = '#b9793d'; g.beginPath(); g.arc(s * 0.35, -s * 0.55, s * 0.28, 0, 7); g.fill(); } }, () => away.delete(d.a.n), 20);
          }, 20);
        }
      };
    },
    scene: {                                        // złodziej skrada się w nocy, reflektor go łapie, spada klatka
      art: me => `<div class="zl-moon"></div><div class="zl-dunes"></div><div class="zl-light"></div><div class="zl-run"><img alt="" src="${Q.skins.src(me, true)}"><b></b><i></i></div><div class="zl-cage">${'<i></i>'.repeat(6)}</div>`,
      beats: [[2050, (sc, root) => { Q.fx.flash('bad'); Q.fx.quake(sc, 26); Q.fx.burstEl(root.querySelector('.zl-cage'), { n: 70, power: 780, up: 420, kinds: ['coin', 'coin', 'star'], colors: Q.fx.GOLD, size: [14, 26] }); }]]
    }
  });
})();
