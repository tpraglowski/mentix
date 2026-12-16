// Tryb gry: Wojna wież — buduj jak najwyżej i burz katapultą cudze wieże.
(function () {
  const { h, randInt, pick } = Q, clamp = Q.arena.clamp;
  const CFG = { maxShield: 2 };
  const STONE = ['#c9b79a', '#a8946e', '#8a7a5c', '#ffe2c4'];
  const hue = n => 'hsl(' + Math.round((n * 137.5 + 12) % 360) + ',62%,58%)', dark = n => 'hsl(' + Math.round((n * 137.5 + 12) % 360) + ',50%,42%)';

  // budowanie: klocek kołysze się nad wieżą, trzeba go upuścić równo
  const build = ui => new Promise(done => {
    const block = h('div', { class: 'wz-block' }, h('i'), h('i'), h('i')), base = h('div', { class: 'wz-base' }, h('div', { class: 'wz-block' }, h('i'), h('i'), h('i')), h('div', { class: 'wz-block' }, h('i'), h('i'), h('i')));
    const field = h('div', { class: 'wz-field' }, h('div', { class: 'wz-rope' }), block, base), b = h('button', { class: 'btn big' }, 'Upuść! 🧱');
    const o = ui.over('wide', h('h2', {}, 'Upuść klocek równo na wieżę!'), field, b);
    const t0 = performance.now(), sp = 2 + Math.random() * 1.2, sh = Math.random() * 6;
    let raf = 0, pos = 0, shot = false;
    const where = () => Math.sin((performance.now() - t0) / 1000 * sp + sh);
    (function loop() { if (shot || ui.dead) return; pos = where(); block.style.left = 50 + pos * 36 + '%'; raf = requestAnimationFrame(loop); })();
    const fire = () => {
      if (shot || ui.dead) return; shot = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', key); b.disabled = true;
      pos = where(); block.style.left = 50 + pos * 36 + '%';
      const off = Math.abs(pos), q = off < 0.12 ? 3 : off < 0.32 ? 2 : 1;
      field.classList.add('drop'); block.classList.add(q === 1 ? 'miss' : 'land');
      setTimeout(() => {
        Q.fx.quake(field, q * 5); Q.fx.burstEl(base, { n: q * 16, power: 220 + q * 130, colors: q === 3 ? Q.fx.GOLD : STONE });
        field.append(h('div', { class: 'ar-verdict ' + (q > 1 ? 'ok' : 'bad') }, q === 3 ? 'IDEALNIE! +3' : q === 2 ? 'Dobrze! +2' : 'Krzywo… +1'));
        setTimeout(() => { o.remove(); done(q); }, 900);
      }, 380);
    };
    const key = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); fire(); } };
    b.onclick = fire; document.addEventListener('keydown', key);
  });
  // katapulta: wskazówka siły, zielone pole = pełne trafienie
  const shoot = (ui, t) => new Promise(done => {
    const goal = 25 + Math.random() * 60, needle = h('div', { class: 'wz-needle' });
    const gauge = h('div', { class: 'wz-gauge' }, h('span', { class: 'mid', style: { left: goal - 13 + '%', width: '26%' } }), h('span', { class: 'top', style: { left: goal - 5 + '%', width: '10%' } }), needle);
    const arm = h('div', { class: 'wz-arm' }, h('i')), foe = h('div', { class: 'wz-foe' }, Q.skins.el(t[2], '', true), h('b', {}, t[1]), h('div', { class: 'wz-block' }, h('i'), h('i'), h('i')), h('div', { class: 'wz-block' }, h('i'), h('i'), h('i'))), stone = h('div', { class: 'wz-stone' });
    const field = h('div', { class: 'wz-war' }, arm, stone, foe), b = h('button', { class: 'btn big' }, 'Strzelaj! 💥');
    const o = ui.over('wide', h('h2', {}, 'Strzel, gdy wskazówka jest na zielonym!'), field, gauge, b);
    const t0 = performance.now(), sp = 2.3 + Math.random() * 1.2;
    let raf = 0, shot = false;
    const where = () => 50 - Math.cos((performance.now() - t0) / 1000 * sp) * 50;
    (function loop() { if (shot || ui.dead) return; needle.style.left = where() + '%'; raf = requestAnimationFrame(loop); })();
    const fire = () => {
      if (shot || ui.dead) return; shot = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', key); b.disabled = true;
      const x = where(), off = Math.abs(x - goal), q = off < 5.5 ? 3 : off < 13.5 ? 2 : off < 25 ? 1 : 0;
      needle.style.left = x + '%'; arm.classList.add('go'); stone.classList.add(q ? 'go' : 'short');
      setTimeout(() => {
        if (q) { foe.classList.add('hit'); Q.fx.quake(field, q * 8); Q.fx.burstEl(foe, { n: 20 + q * 18, power: 300 + q * 140, colors: STONE, kinds: ['rect'] }); }
        field.append(h('div', { class: 'ar-verdict ' + (q ? 'ok' : 'bad') }, ['Pudło!', 'Draśnięta!', 'Trafiona!', 'MIAZGA!'][q]));
        setTimeout(() => { o.remove(); done(q); }, 950);
      }, 620);
    };
    const key = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); fire(); } };
    b.onclick = fire; document.addEventListener('keydown', key);
  });

  Q.arena({
    id: 'wieze', name: 'Wojna wież', icon: '🏰', color: '#b9793d', unit: 'pięter', size: [1200, 720], alone: 2,
    desc: 'Dobra odpowiedź: dokładasz piętra, strzelasz katapultą w cudzą wieżę albo stawiasz mur.',
    turn: (w, p) => ({ full: p.shield >= CFG.maxShield ? 1 : 0, tall: w.rivals(p).some(x => x.score > 0) ? 1 : 0 }),
    act(w, p, a) {
      if (a.id === 'wall') { p.shield = Math.min(CFG.maxShield, p.shield + 1); w.ev('wall', { a: p }); return { wall: 1 }; }
      if (a.id === 'shoot') {
        const t = w.rival(p, a.n), q = clamp(Math.round(Number(a.q) || 0), 0, 3); if (!t) return {};
        if (!q) { w.ev('shot', { a: p, b: t, miss: 1 }); w.say(t, '😅 ' + p.name + ' strzela i pudłuje!', 'good'); return { miss: 1 }; }
        if (w.block(t)) { w.ev('shot', { a: p, b: t, blocked: 1 }); w.say(t, '🛡️ Mur zatrzymał kamień: ' + p.name, 'good'); return { blocked: 1, who: t.name }; }
        const was = t.score; w.add(t, -q);
        const n = was - t.score;
        if (n) w.add(p, 1);                            // łupy: jedno piętro z gruzu
        w.ev('shot', { a: p, b: t, n }); w.hit(t, { type: 'stone', from: p.name, n }); w.news('💥 ' + p.name + ' → ' + t.name + '  (-' + n + ')');
        return { hit: n, who: t.name };
      }
      const q = clamp(Math.round(Number(a.q) || 1), 1, 3);
      w.add(p, q); w.ev('build', { a: p, n: q });
      return { built: q };
    },
    bot: (w, p) => { const r = w.rank().find(x => x !== p); return Math.random() < 0.38 && r.score > 2 ? { id: 'shoot', n: r.n, q: randInt(0, 3) } : Math.random() < 0.14 ? { id: 'wall' } : { id: 'build', q: randInt(1, 3) }; },
    async choose(ui, t) {
      const id = await ui.cards('Dobrze! Co robisz?', [
        { id: 'build', icon: '🧱', name: 'Buduj', desc: 'Od 1 do 3 pięter' },
        { id: 'shoot', icon: '💥', name: 'Katapulta', desc: t.tall ? 'Zburz do 3 pięter rywala, +1 dla Ciebie' : 'Nikt nie ma jeszcze wieży', off: !t.tall },
        { id: 'wall', icon: '🛡️', name: 'Mur', desc: t.full ? 'Masz już 2 mury' : 'Zatrzyma następny kamień', off: t.full }]);
      if (id === 'wall') return { id };
      if (id === 'build') return { id, q: await build(ui) };
      const who = await ui.target('W czyją wieżę strzelasz?', t.list.filter(x => x[3] > 0));
      return { id, n: who[0], q: await shoot(ui, who) };
    },
    async result(ui, r) {
      if (r.wall) ui.ctx.toast('🛡️ Mur stoi!', 'good');
      else if (r.blocked) { ui.ctx.toast('🛡️ ' + r.who + ': mur zatrzymał kamień', 'bad'); }
      else if (r.hit != null) ui.ctx.toast('💥 ' + r.who + ': -' + r.hit, 'good');
      await ui.ctx.sleep(350);
    },
    hit(ui, m) {
      const e = h('div', { class: 'wz-fall', 'aria-hidden': 'true' }); ui.root.append(e); setTimeout(() => e.remove(), 900);
      setTimeout(() => { Q.fx.quake(ui.root, 24); Q.fx.burstEl(ui.root, { n: 60, power: 760, colors: STONE, kinds: ['rect'], size: [10, 24] }); }, 380);
      ui.ctx.toast('💥 ' + m.from + ' burzy Ci wieżę! -' + m.n, 'bad');
    },
    view(st, w) {
      let fh = 30;
      return {
        draw(g) {
          const sky = g.createLinearGradient(0, 0, 0, 720); sky.addColorStop(0, '#ffb861'); sky.addColorStop(1, '#fff0d6'); g.fillStyle = sky; g.fillRect(-40, -40, 1280, 800);
          g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(950, 170, 80, 0, 7); g.fill();
          g.fillStyle = 'rgba(255,255,255,.65)'; for (let i = 0; i < 4; i++) { const x = (st.t * (9 + i * 4) + i * 390) % 1500 - 150, y = 80 + i * 55; g.beginPath(); g.ellipse(x, y, 85, 19, 0, 0, 7); g.ellipse(x + 20, y - 18, 42, 24, 0, 0, 7); g.fill(); }
          g.fillStyle = '#f3c98e'; g.beginPath(); g.moveTo(-40, 520); g.quadraticCurveTo(300, 400, 640, 510); g.quadraticCurveTo(940, 420, 1240, 500); g.lineTo(1240, 760); g.lineTo(-40, 760); g.fill();
          g.fillStyle = '#8fae5d'; g.fillRect(-40, 640, 1280, 120); g.fillStyle = '#7b9a4b'; g.fillRect(-40, 640, 1280, 8);
          const all = w.all().sort((a, b) => a.n - b.n), n = all.length || 1, cw = Math.min(150, 1140 / n), x0 = 600 - cw * (n - 1) / 2, bw = cw * 0.68, sk = clamp(cw * 0.6, 26, 78);
          const hi = Math.max(8, ...all.map(p => p.score)); fh += (Math.min(34, (520 - sk) / hi) - fh) * Math.min(1, st.dt * 3);
          const lead = w.rank()[0];
          all.forEach((p, i) => {
            const m = st.at(p), v = m.v, x = x0 + i * cw; v.h = v.h == null ? 0 : v.h; v.sp = v.sp || 0;
            v.sp += (p.score - v.h) * 60 * st.dt - v.sp * 9 * st.dt; v.h += v.sp * st.dt * 4; if (Math.abs(p.score - v.h) < 0.01 && Math.abs(v.sp) < 0.02) v.h = p.score;
            v.sway = Math.max(0, (v.sway || 0) - st.dt * 0.8);
            const tall = Math.max(0, v.h), sway = Math.sin(st.t * 14) * v.sway * 0.05 + (Q.fx.calm ? 0 : Math.sin(st.t * 1.3 + p.n) * 0.004);
            g.save(); g.translate(x, 640); g.rotate(sway);
            g.fillStyle = 'rgba(60,40,10,.18)'; g.beginPath(); g.ellipse(0, 3, bw * 0.68, 9, 0, 0, 7); g.fill();
            for (let f = 0; f < Math.ceil(tall); f++) {
              const part = Math.min(1, tall - f), y = -(f + part) * fh;
              g.fillStyle = f % 2 ? hue(p.n) : dark(p.n); g.fillRect(-bw / 2, y, bw, fh * part + 0.6);
              if (fh > 9) { g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(-bw / 2, y, bw, 3); g.fillStyle = '#3b2a1c'; const ww = bw * 0.16, wh = fh * 0.46; if (part > 0.9) [-0.25, 0.25].forEach(k => g.fillRect(bw * k - ww / 2, y + fh * 0.28, ww, wh)); }
            }
            const ty = -tall * fh;
            if (tall > 0.5) { g.fillStyle = dark(p.n); for (let k = 0; k < 4; k++) g.fillRect(-bw * 0.56 + k * bw * 0.32, ty - 9, bw * 0.17, 10); g.fillRect(-bw * 0.56, ty - 1, bw * 1.12, 5); }
            const mm = st.put(p, 0, 0, sk); mm.x = 0; mm.y = ty - sk * 0.44; st.man(g, p, mm, { noName: true, noShadow: true });
            mm.x = x; mm.y = 640 + ty - sk * 0.44;
            if (p.shield) for (let s = 0; s < p.shield; s++) { const wy = -Math.min(64, 30 + cw * 0.2) + s * -6, wx = -bw * 0.75 - s * 5; g.fillStyle = '#a8946e'; g.fillRect(wx, wy, bw * 1.5 + s * 10, -wy); g.fillStyle = '#8a7a5c'; for (let k = 0; k < 5; k++) g.fillRect(wx + k * (bw * 1.5 + s * 10) / 4.6, wy - 9, bw * 0.16, 10); }
            g.restore();
            st.text(g, p.name, x, 668 + (n > 9 && i % 2 ? 24 : 0), clamp(cw * 0.16, 14, 20), '#fff', '#2b2118');
            st.text(g, String(p.score), x, 640 + ty - sk - 16, clamp(cw * 0.22, 17, 30), p === lead && p.score ? '#ff7a00' : '#2b2118', '#fff');
          });
        },
        on(type, d) {
          const a = st.at(d.a);
          if (type === 'build') { a.hop = 1; st.pop(a.x, a.y - 70, '+' + d.n, '#ffd93d'); return; }
          if (type === 'wall') return st.boom(a.x, 610, 18, STONE, 260);
          if (type !== 'shot') return;
          const b = st.at(d.b), y = d.blocked ? 610 : b.y + 60, to = { x: d.miss ? b.x + 70 : b.x, y: d.miss ? 650 : y };
          st.fly(a, to, 760, (g, e) => { g.rotate(e * 9); g.fillStyle = '#6f6250'; g.beginPath(); g.moveTo(-17, -8); g.lineTo(-3, -18); g.lineTo(16, -9); g.lineTo(17, 9); g.lineTo(0, 18); g.lineTo(-16, 10); g.fill(); g.fillStyle = '#958670'; g.beginPath(); g.arc(-4, -5, 6, 0, 7); g.fill(); }, () => {
            st.boom(to.x, to.y, d.miss ? 12 : 46, STONE, d.miss ? 200 : 480);
            if (d.blocked) st.pop(b.x, 570, 'Mur!', '#9edcf7'); else if (d.miss) st.pop(to.x, 600, 'Pudło', '#fff'); else { b.v.sway = 1.4; st.shake(12); st.pop(b.x, b.y - 60, '-' + d.n, '#ff6a6a'); }
          }, 230);
        }
      };
    },
    scene: {                                        // wieża rośnie klocek po klocku, a kamień zrzuca jej czubek
      art: me => `<div class="wz-sun"></div><div class="wz-ground"></div><div class="wz-tower">${[0, 1, 2, 3, 4].map(i => `<div class="wz-fl k${i}"><i></i><i></i></div>`).join('')}<img alt="" class="wz-me" src="${Q.skins.src(me, true)}"></div><div class="wz-rock"></div>`,
      beats: [...[300, 520, 740, 960, 1180].map(t => [t + 170, (sc, root) => Q.fx.quake(root.querySelector('.wz-tower'), 5)]), [2060, (sc, root) => { Q.fx.quake(sc, 26); const c = Q.fx.center(root.querySelector('.k4')); Q.fx.burst(c.x, c.y, { n: 90, power: 900, colors: STONE, kinds: ['rect'], size: [12, 30] }); }]]
    }
  });
})();
