// Tryb gry: Bitwa na śnieżki — celuj w rywali, zamrażaj ich i zabieraj punkty.
(function () {
  const { h, randInt, pick } = Q, clamp = Q.arena.clamp;
  const CFG = { good: 100, steal: 0.12, stealMin: 40, freeze: 5000, freezeWeak: 3000, avalanche: 3, maxShield: 2 };
  const SNOW = ['#ffffff', '#dff5ff', '#9edcf7'];

  function throwAt(w, p, r, acc, quiet) {
    if (acc < 0.2) { w.ev('throw', { a: p, b: r, miss: true }); w.say(r, '😅 ' + p.name + ' pudłuje obok Ciebie!', 'good'); return { miss: 1, who: r.name }; }
    if (w.block(r)) { w.ev('throw', { a: p, b: r, blocked: true }); w.say(r, '🛡️ Igloo zatrzymało śnieżkę: ' + p.name, 'good'); return { blocked: 1, who: r.name }; }
    const n = w.move(r, p, Math.max(CFG.stealMin, r.score * CFG.steal) * acc);
    const ms = acc > 0.7 ? CFG.freeze : CFG.freezeWeak, cold = w.stun(r, 'ice', ms, p);
    w.ev('throw', { a: p, b: r, n, ms: cold ? ms : 0 });
    if (!cold) w.say(r, '❄️ ' + p.name + ' trafia Cię śnieżką! -' + n, 'bad');
    if (!quiet) w.news('❄️ ' + p.name + ' → ' + r.name + (n ? '  (' + n + ' pkt)' : ''));
    return { n, who: r.name, cold: cold ? 1 : 0 };
  }

  // celowanie: rywal jeździ w lewo i w prawo, trzeba rzucić, gdy jest na celowniku
  function aim(ui, t) {
    return new Promise(done => {
      const foe = h('div', { class: 'sn-foe' }, Q.skins.el(t[2], '', true), h('b', {}, t[1])), ball = h('div', { class: 'sn-ball' });
      const field = h('div', { class: 'sn-field' }, h('div', { class: 'sn-cross' }), foe, ball), b = h('button', { class: 'btn big' }, 'Rzuć! ❄️');
      const o = ui.over('wide', h('h2', {}, 'Rzuć, gdy rywal jest na celowniku!'), field, b);
      const t0 = performance.now(), sp = 1.9 + Math.random() * 1.1, sh = Math.random() * 6;
      let pos = 0, shot = false, raf = 0;
      const where = () => { const t = (performance.now() - t0) / 1000; return Math.sin(t * sp + sh) * 0.75 + Math.sin(t * sp * 1.7 + sh * 2) * 0.25; };
      (function loop() { if (shot || ui.dead) return; pos = where(); foe.style.left = 50 + pos * 40 + '%'; raf = requestAnimationFrame(loop); })();
      const fire = () => {
        if (shot || ui.dead) return; shot = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', key);
        pos = where(); foe.style.left = 50 + pos * 40 + '%';
        const off = Math.abs(pos), acc = off < 0.14 ? 1 : off < 0.34 ? 0.6 : 0;
        ball.classList.add('go'); b.disabled = true;
        setTimeout(() => {
          ball.remove();
          if (acc) { foe.classList.add('hit'); Q.fx.burstEl(foe, { n: acc === 1 ? 60 : 26, power: acc === 1 ? 640 : 380, colors: SNOW, kinds: ['dot', 'star'] }); Q.fx.quake(field, acc * 14); }
          field.append(h('div', { class: 'ar-verdict ' + (acc ? 'ok' : 'bad') }, acc === 1 ? 'IDEALNIE!' : acc ? 'Trafiony!' : 'Pudło!'));
          setTimeout(() => { o.remove(); done(acc); }, 850);
        }, 330);
      };
      const key = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); fire(); } };
      b.onclick = fire; document.addEventListener('keydown', key);
    });
  }

  Q.arena({
    id: 'sniezki', name: 'Bitwa na śnieżki', icon: '❄️', color: '#3d9bdc', unit: 'pkt', alone: 100,
    desc: 'Za dobrą odpowiedź rzucasz śnieżką w rywala. Trafisz: zamarza, a Ty zabierasz mu punkty!',
    init(w, p) { p.streak = 0; },
    turn(w, p) { p.streak++; w.add(p, CFG.good); return { big: p.streak % CFG.avalanche === 0 ? 1 : 0, left: CFG.avalanche - p.streak % CFG.avalanche, full: p.shield >= CFG.maxShield ? 1 : 0 }; },
    act(w, p, a) {
      if (a.id === 'igloo') { p.shield = Math.min(CFG.maxShield, p.shield + 1); w.ev('igloo', { a: p }); return { igloo: 1 }; }
      if (a.id === 'big' && p.turn.big) {
        const hit = Q.shuffle(w.rivals(p)).slice(0, 3).map(r => throwAt(w, p, r, 0.75, true));
        w.news('🏔️ LAWINA! Rzuca: ' + p.name);
        return { big: 1, n: hit.reduce((s, x) => s + (x.n || 0), 0), who: hit.filter(x => x.n != null).map(x => x.who).join(', ') };
      }
      const r = w.rival(p, a.n);
      return r ? throwAt(w, p, r, clamp(Number(a.acc) || 0, 0, 1)) : {};
    },
    bot: (w, p) => (p.turn.big ? { id: 'big' } : Math.random() < 0.22 && p.shield < 1 ? { id: 'igloo' } : { n: (Math.random() < 0.35 ? w.rank().find(x => x !== p) : pick(w.others(p))).n, acc: pick([0, 0.6, 0.6, 1]) }),
    async choose(ui, t) {
      const id = await ui.cards('+' + CFG.good + ' pkt! Co robisz?', [
        { id: 'throw', icon: '❄️', name: 'Śnieżka', desc: 'Zamroź rywala i zabierz mu punkty' },
        { id: 'igloo', icon: '🛡️', name: 'Igloo', desc: t.full ? 'Masz już 2 osłony' : 'Zatrzyma następną śnieżkę', off: t.full },
        { id: 'big', icon: '🏔️', name: 'Lawina', desc: t.big ? 'Trafia 3 rywali naraz!' : 'Za ' + t.left + ' ' + (t.left === 1 ? 'dobrą odpowiedź' : 'dobre odpowiedzi'), off: !t.big }]);
      if (id !== 'throw') return { id };
      const who = await ui.target('W kogo rzucasz?', t.list);
      return { id, n: who[0], acc: await aim(ui, who) };
    },
    async result(ui, r) {
      if (r.big) { Q.fx.flash('boom'); Q.fx.quake(ui.root, 24); Q.fx.burstEl(ui.root, { n: 120, power: 900, colors: SNOW, kinds: ['dot'], size: [8, 26] }); await ui.show(1600, '', h('div', { class: 'big-emoji' }, '🏔️'), h('h2', {}, 'LAWINA! +' + r.n), h('p', {}, r.who ? 'Zasypani: ' + r.who : 'Wszyscy mieli igloo!')); }
      else if (r.igloo) { Q.fx.burstEl(ui.root, { n: 30, power: 500, colors: SNOW }); await ui.show(900, '', h('div', { class: 'big-emoji' }, '🛡️'), h('h2', {}, 'Igloo gotowe!')); }
      else if (r.blocked) await ui.show(1300, '', h('div', { class: 'big-emoji' }, '🛡️'), h('h2', {}, r.who + ' ma igloo!'), h('p', {}, 'Osłona właśnie się rozpadła.'));
      else if (!r.miss) ui.ctx.toast('❄️ ' + r.who + ': +' + r.n, 'good');
    },
    view(st, w) {
      const flakes = Array.from({ length: 90 }, () => [Math.random() * 1200, Math.random() * 700, 2 + Math.random() * 5, 30 + Math.random() * 60]);
      const pine = (g, x, y, s) => { g.fillStyle = '#7a5636'; g.fillRect(x - s * 0.08, y, s * 0.16, s * 0.2); [[1, 0], [0.78, 0.3], [0.52, 0.58]].forEach(([k, u]) => { const b = y - u * s; g.fillStyle = '#3f8f76'; g.beginPath(); g.moveTo(x - s * 0.5 * k, b); g.lineTo(x, b - s * 0.6); g.lineTo(x + s * 0.5 * k, b); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - s * 0.2 * k, b - s * 0.36); g.lineTo(x, b - s * 0.6); g.lineTo(x + s * 0.2 * k, b - s * 0.36); g.fill(); }); };
      return {
        draw(g) {
          const sky = g.createLinearGradient(0, 0, 0, 700); sky.addColorStop(0, '#8ccdf2'); sky.addColorStop(0.35, '#d8f1ff'); sky.addColorStop(1, '#ffffff'); g.fillStyle = sky; g.fillRect(-40, -40, 1280, 780);
          g.fillStyle = '#eaf8ff'; g.beginPath(); g.moveTo(-40, 240); g.quadraticCurveTo(250, 90, 600, 210); g.quadraticCurveTo(920, 80, 1240, 230); g.lineTo(1240, 740); g.lineTo(-40, 740); g.fill();
          [[70, 235, 110], [170, 215, 80], [1120, 225, 120], [1010, 200, 85], [600, 215, 70], [480, 205, 60]].forEach(a => pine(g, ...a));
          g.fillStyle = 'rgba(158,220,247,.35)'; g.beginPath(); g.ellipse(600, 390, 400, 170, 0, 0, 7); g.fill();
          const all = w.all().sort((a, b) => a.n - b.n), ms = st.ring(all), t = w.now();
          all.map((p, i) => [p, ms[i]]).sort((a, b) => a[1].y - b[1].y).forEach(([p, m]) => {
            const s = m.size, cold = p.stun > t;
            if (p.shield) { g.fillStyle = '#f4fcff'; g.strokeStyle = '#9edcf7'; g.lineWidth = 4; g.beginPath(); g.arc(m.x, m.y + s * 0.3, s * 0.72, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(m.x - s * 0.72 + i * s * 0.36, m.y + s * 0.3); g.lineTo(m.x - s * 0.5 + i * s * 0.25, m.y - s * 0.2); g.stroke(); } }
            st.man(g, p, m, { still: cold });
            if (cold) { const z = s * 1.16; g.fillStyle = 'rgba(143,214,245,.55)'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.roundRect(m.x - z / 2, m.y - z * 0.5, z, z, 12); g.fill(); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(m.x - z * 0.32, m.y - z * 0.1); g.lineTo(m.x - z * 0.08, m.y - z * 0.36); g.stroke(); }
          });
          g.fillStyle = '#fff'; flakes.forEach(f => { f[1] += f[3] * st.dt; if (f[1] > 710) { f[1] = -10; f[0] = Math.random() * 1200; } g.beginPath(); g.arc(f[0] + Math.sin(st.t + f[1] / 60) * 14, f[1], f[2], 0, 7); g.fill(); });
        },
        on(type, d) {
          const a = st.at(d.a); a.hop = 1;
          if (type === 'igloo') return st.boom(a.x, a.y, 24, SNOW, 300);
          if (type !== 'throw') return;
          const b = st.at(d.b), to = d.miss ? { x: b.x + 90, y: b.y + 40 } : b;
          st.fly(a, to, 520, (g, e) => { g.fillStyle = '#fff'; g.strokeStyle = '#9edcf7'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 12 + e * 7, 0, 7); g.fill(); g.stroke(); }, () => {
            st.boom(to.x, to.y, d.miss ? 10 : 34, SNOW, d.miss ? 180 : 420);
            if (d.blocked) st.pop(b.x, b.y - 50, 'Igloo!', '#9edcf7'); else if (d.miss) st.pop(to.x, to.y - 40, 'Pudło', '#fff'); else { if (d.n) st.pop(b.x, b.y - 50, '-' + d.n, '#ff8a8a'); st.shake(5); }
          }, 160);
        }
      };
    },
    scene: {                                        // dwie postacie w śniegu i wielka kula, która rozbija się o ekran
      art: me => `<div class="sn-hill a"></div><div class="sn-hill b"></div><div class="sn-fall"></div><img alt="" class="sn-p l" src="${Q.skins.src(me, true)}"><img alt="" class="sn-p r" src="${Q.skins.src('pingwin', true)}"><div class="sn-mini m1"></div><div class="sn-mini m2"></div><div class="sn-giant"></div>`,
      beats: [[900, (sc, root) => Q.fx.burstEl(root.querySelector('.sn-p.r'), { n: 24, power: 360, colors: SNOW, kinds: ['dot'] })], [1350, (sc, root) => Q.fx.burstEl(root.querySelector('.sn-p.l'), { n: 24, power: 360, colors: SNOW, kinds: ['dot'] })],
        [2250, sc => { Q.fx.quake(sc, 30); Q.fx.burst(innerWidth / 2, innerHeight * 0.42, { n: 130, power: 1200, colors: SNOW, kinds: ['dot'], size: [10, 34] }); }]]
    }
  });
})();
