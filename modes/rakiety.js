// Tryb gry: Wyścig rakiet — im szybciej odpowiadasz, tym dalej lecisz. Meteory, czarne dziury i zamiana miejsc.
(function () {
  const { h, randInt, pick } = Q, clamp = Q.arena.clamp;
  const CFG = { base: 100, speed: 100, turbo: 220, meteor: 0.12, meteorMin: 80, hole: 0.08, holeMin: 50, holeMax: 4, ufo: 140, swapMax: 700, maxShield: 2 };
  const ITEMS = {
    turbo: { icon: '🚀', name: 'Turbo', text: '+' + CFG.turbo + ' km' },
    shield: { icon: '🛡️', name: 'Tarcza', text: 'Odbije następny atak' },
    meteor: { icon: '☄️', name: 'Meteor', text: 'Trafiasz wybraną rakietę' },
    hole: { icon: '🌀', name: 'Czarna dziura', text: 'Cofa 4 rakiety tuż przed Tobą' },
    ufo: { icon: '🛸', name: 'UFO', text: 'Kradnie ' + CFG.ufo + ' km liderowi' },
    swap: { icon: '🔀', name: 'Zamiana', text: 'Zamieniasz się z rakietą przed Tobą' }
  };
  const FIRE = ['#ffd93d', '#ff9a3d', '#ff5a1f'];

  function drawItem(w, p) {                        // im dalej z tyłu, tym mocniejsze przedmioty
    const r = w.rank(), i = r.indexOf(p), back = r.length > 1 ? i / (r.length - 1) : 0;
    if (i === 0) return pick(['turbo', 'shield', 'shield', 'meteor', 'meteor']);
    return pick(back > 0.6 ? ['turbo', 'hole', 'hole', 'ufo', 'ufo', 'swap', 'swap', 'meteor'] : ['turbo', 'turbo', 'shield', 'meteor', 'meteor', 'hole', 'ufo', 'swap']);
  }

  const rocket = (g, s, flame) => {               // rakieta leci w prawo, środek w (0, 0)
    g.fillStyle = '#ff9a1f'; g.beginPath(); g.moveTo(-s * 0.62, -s * 0.2); g.quadraticCurveTo(-s * (0.8 + flame), 0, -s * 0.62, s * 0.2); g.fill();
    g.fillStyle = '#ffe98a'; g.beginPath(); g.moveTo(-s * 0.62, -s * 0.1); g.quadraticCurveTo(-s * (0.7 + flame * 0.6), 0, -s * 0.62, s * 0.1); g.fill();
    g.fillStyle = '#ff7a00'; g.beginPath(); g.moveTo(-s * 0.6, -s * 0.55); g.lineTo(-s * 0.2, -s * 0.3); g.lineTo(-s * 0.2, s * 0.3); g.lineTo(-s * 0.6, s * 0.55); g.lineTo(-s * 0.5, 0); g.fill();
    g.fillStyle = '#f4f1ff'; g.beginPath(); g.moveTo(s * 1.05, 0); g.quadraticCurveTo(s * 0.6, -s * 0.5, -s * 0.6, -s * 0.34); g.lineTo(-s * 0.6, s * 0.34); g.quadraticCurveTo(s * 0.6, s * 0.5, s * 1.05, 0); g.fill();
    g.fillStyle = '#ff7a00'; g.beginPath(); g.moveTo(s * 1.05, 0); g.quadraticCurveTo(s * 0.84, -s * 0.25, s * 0.62, -s * 0.31); g.lineTo(s * 0.62, s * 0.31); g.quadraticCurveTo(s * 0.84, s * 0.25, s * 1.05, 0); g.fill();
  };
  Q.arena.art.rocket = rocket;                // rysunek używany też w samouczku

  Q.arena({
    id: 'rakiety', name: 'Wyścig rakiet', icon: '🚀', color: '#5b3fd6', unit: 'km', size: [1200, 720], alone: 150,
    desc: 'Szybka odpowiedź = dalszy lot. Każda daje też niespodziankę: meteor, UFO, czarną dziurę…',
    turn(w, p, ms) {
      const km = Math.round(CFG.base + CFG.speed * clamp(1 - ms / 15000, 0, 1));
      w.add(p, km); w.ev('go', { a: p, km });
      let item = drawItem(w, p);
      if (item === 'shield' && p.shield >= CFG.maxShield) item = 'turbo';
      return { km, item };
    },
    act(w, p, a) {
      const item = p.turn.item, r = w.rank().filter(x => x === p || !w.busy(x)), i = r.indexOf(p);
      if (item === 'turbo') { w.add(p, CFG.turbo); w.ev('go', { a: p, km: CFG.turbo, turbo: 1 }); return { ok: '+' + CFG.turbo + ' km' }; }
      if (item === 'shield') { p.shield++; w.ev('shield', { a: p }); return { ok: 'Tarcza włączona' }; }
      if (item === 'meteor') {
        const t = w.rival(p, a.n); if (!t) return {};
        if (w.block(t)) { w.ev('meteor', { a: p, b: t, blocked: 1 }); w.say(t, '🛡️ Tarcza odbija meteor: ' + p.name, 'good'); return { bad: t.name + ' ma tarczę!' }; }
        const was = t.score; w.add(t, -Math.max(CFG.meteorMin, t.score * CFG.meteor));
        const n = was - t.score;
        w.ev('meteor', { a: p, b: t, n }); w.hit(t, { type: 'meteor', from: p.name, n }); if (n) w.news('☄️ ' + p.name + ' → ' + t.name + '  (-' + n + ' km)');
        return { ok: t.name + ': -' + n + ' km' };
      }
      if (item === 'hole') {
        let c = 0;
        r.slice(Math.max(0, i - CFG.holeMax), i).forEach(t => {
          if (w.block(t)) return w.ev('hole', { b: t, blocked: 1 });
          const was = t.score; w.add(t, -Math.max(CFG.holeMin, t.score * CFG.hole)); c++;
          w.ev('hole', { b: t, n: was - t.score }); w.hit(t, { type: 'hole', from: p.name, n: was - t.score });
        });
        w.news('🌀 Czarna dziura! Wysyła: ' + p.name);
        return c ? { ok: 'Cofnięte rakiety: ' + c } : { bad: 'Nikogo nie wciągnęła' };
      }
      if (i < 1) { w.add(p, CFG.turbo); w.ev('go', { a: p, km: CFG.turbo, turbo: 1 }); return { ok: 'Prowadzisz, więc masz turbo! +' + CFG.turbo + ' km' }; }
      if (item === 'ufo') {
        const t = r[0];
        if (w.block(t)) { w.ev('ufo', { a: p, b: t, blocked: 1 }); w.say(t, '🛡️ Tarcza przegoniła UFO!', 'good'); return { bad: t.name + ' ma tarczę!' }; }
        const n = w.move(t, p, CFG.ufo);
        w.ev('ufo', { a: p, b: t, n }); w.hit(t, { type: 'ufo', from: p.name, n }); w.news('🛸 ' + p.name + ' kradnie paliwo → ' + t.name);
        return { ok: '+' + n + ' km' };
      }
      const t = r[i - 1];
      if (w.block(t)) { w.ev('swap', { a: p, b: t, blocked: 1 }); w.say(t, '🛡️ Tarcza zatrzymała zamianę!', 'good'); return { bad: t.name + ' ma tarczę!' }; }
      const d = Math.min(CFG.swapMax, t.score - p.score) || 1;
      w.add(p, d); w.add(t, -d); w.ev('swap', { a: p, b: t }); w.hit(t, { type: 'swap', from: p.name, n: d }); w.news('🔀 ' + p.name + ' ⇄ ' + t.name);
      return { ok: 'Przeskakujesz: ' + t.name + '!' };
    },
    bot: (w, p) => ({ n: (Math.random() < 0.5 ? w.rank().find(x => x !== p) : pick(w.others(p))).n }),
    async choose(ui, t) {
      // automat losuje przedmiot
      const keys = Object.keys(ITEMS), reel = h('div', { class: 'rk-reel' }), it = ITEMS[t.item];
      const o = ui.over('', h('p', { class: 'rk-km' }, '🚀 +' + t.km + ' km!'), h('div', { class: 'rk-slot' }, reel), h('h2', { class: 'rk-name' }, ' '), h('p', { class: 'rk-text' }, ' '));
      const seq = Array.from({ length: 16 }, (_, i) => ITEMS[keys[i % keys.length]]).concat(it);
      reel.append(...seq.map(x => h('span', {}, x.icon)));
      Q.fx.anim(reel, [{ transform: 'translateY(0)' }, { transform: 'translateY(calc(var(--rh) * -16))' }], { duration: 1150, easing: 'cubic-bezier(.15,.7,.2,1)' });
      reel.style.transform = 'translateY(calc(var(--rh) * -16))';
      await ui.ctx.sleep(Q.fx.calm ? 100 : 1150);
      if (ui.dead) return {};
      o.querySelector('.rk-name').replaceChildren(it.name); o.querySelector('.rk-text').replaceChildren(it.text);
      Q.fx.burstEl(o.querySelector('.rk-slot'), { n: 40, power: 560 });
      await ui.ctx.sleep(1000); o.remove();
      if (t.item !== 'meteor' || ui.dead) return {};
      return { n: (await ui.target('☄️ W kogo ma trafić meteor?', t.list))[0] };
    },
    async result(ui, r, a, t) { if (r.ok || r.bad) { if (r.ok && t.item === 'turbo') Q.fx.burst(innerWidth / 2, innerHeight, { n: 70, power: 1100, up: 700, colors: FIRE }); ui.ctx.toast(ITEMS[t.item].icon + ' ' + (r.ok || r.bad), r.ok ? 'good' : 'bad'); await ui.ctx.sleep(500); } },
    hit(ui, m) {
      const root = ui.root, T = { meteor: '☄️ Meteor! Wysyła: ', hole: '🌀 Czarna dziura! Wysyła: ', ufo: '🛸 UFO kradnie paliwo! Wysyła: ', swap: '🔀 Zamiana miejsc! Robi ją: ' };
      const e = h('div', { class: 'rk-hit ' + m.type }, m.type === 'ufo' ? '🛸' : m.type === 'hole' ? '🌀' : m.type === 'swap' ? '🔀' : '☄️'); root.append(e); setTimeout(() => e.remove(), 1300);
      if (m.type === 'hole') Q.fx.anim(root, [{ transform: 'none' }, { transform: 'rotate(7deg) scale(.8)' }, { transform: 'rotate(-4deg) scale(.95)' }, { transform: 'none' }], { duration: 1100, easing: 'ease-in-out' });
      else setTimeout(() => { Q.fx.quake(root, m.type === 'meteor' ? 26 : 10); if (m.type === 'meteor') Q.fx.burstEl(root, { n: 70, power: 800, colors: FIRE }); }, 420);
      ui.ctx.toast(T[m.type] + m.from + ' (-' + m.n + ' km)', 'bad');
    },
    view(st, w) {
      const stars = Array.from({ length: 130 }, () => [Math.random() * 1200, Math.random() * 720, 0.5 + Math.random() * 2.4]);
      let top = 1200;
      return {
        draw(g) {
          const bg = g.createLinearGradient(0, 0, 1200, 720); bg.addColorStop(0, '#1b1147'); bg.addColorStop(1, '#40218c'); g.fillStyle = bg; g.fillRect(-40, -40, 1280, 800);
          g.fillStyle = '#ffb04d'; g.beginPath(); g.arc(1110, 110, 62, 0, 7); g.fill(); g.strokeStyle = '#ffe2c4'; g.lineWidth = 9; g.beginPath(); g.ellipse(1110, 110, 106, 22, -0.35, 0, 7); g.stroke();
          g.fillStyle = '#fff'; stars.forEach(s => { s[0] -= s[2] * 70 * st.dt; if (s[0] < -5) { s[0] = 1205; s[1] = Math.random() * 720; } g.globalAlpha = 0.3 + s[2] * 0.25; g.fillRect(s[0], s[1], s[2] * 5, s[2]); }); g.globalAlpha = 1;
          const all = w.all().sort((a, b) => a.n - b.n), lane = Math.min(108, 680 / Math.max(1, all.length)), y0 = 360 - lane * (all.length - 1) / 2, best = Math.max(1000, ...all.map(p => p.score * 1.12));
          top += (best - top) * Math.min(1, st.dt * 2);
          const sz = clamp(lane * 0.36, 11, 38), lead = w.rank()[0];
          g.font = '900 16px Nunito, sans-serif';
          const step = top > 8000 ? 2000 : top > 4000 ? 1000 : top > 1800 ? 500 : 250;
          for (let k = step; k < top; k += step) { const x = 120 + k / top * 960; g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 2; g.setLineDash([8, 12]); g.beginPath(); g.moveTo(x, 10); g.lineTo(x, 700); g.stroke(); g.setLineDash([]); st.text(g, Q.fmt(k) + ' km', x, 706, 15, 'rgba(255,255,255,.6)'); }
          all.forEach((p, i) => {
            const m = st.put(p, 120 + p.score / top * 960, y0 + i * lane, sz), v = m.v; v.f = Math.max(0.25, (v.f || 0.25) - st.dt * 0.9);
            g.save(); g.translate(m.x, m.y + (Q.fx.calm ? 0 : Math.sin(st.t * 4 + p.n) * 2.5)); if (v.spin > 0) { v.spin -= st.dt * 1.4; g.rotate(v.spin * 12.5); }
            rocket(g, sz, v.f + Math.random() * 0.14);
            const img = st.skin(p.avatar), z = sz * 0.92; g.fillStyle = '#9edcf7'; g.beginPath(); g.arc(sz * 0.12, 0, z * 0.56, 0, 7); g.fill();
            if (img) g.drawImage(img, sz * 0.12 - z / 2, -z / 2, z, z);
            g.restore();
            if (p.shield) { g.strokeStyle = '#9edcf7'; g.fillStyle = 'rgba(158,220,247,.2)'; g.lineWidth = 4; g.beginPath(); g.ellipse(m.x + sz * 0.1, m.y, sz * 1.3, sz * 0.82 + Math.sin(st.t * 6) * 2, 0, 0, 7); g.fill(); g.stroke(); }
            const left = m.x > 900; g.textBaseline = 'middle';
            st.text(g, p.name + (p === lead && p.score ? ' 1.' : ''), m.x + (left ? -1 : 1) * (sz * 1.7 + p.name.length * 5 + 14), m.y, clamp(lane * 0.26, 14, 22), p === lead && p.score ? '#ffd93d' : '#fff', '#1b1147');
          });
        },
        on(type, d) {
          if (type === 'go') { const m = st.at(d.a); m.v.f = d.turbo ? 1.8 : 1; st.pop(m.x, m.y - 34, '+' + d.km, d.turbo ? '#ffd93d' : '#b9ffcf'); if (d.turbo) st.boom(m.x - 40, m.y, 30, FIRE, 340); return; }
          if (type === 'shield') { const m = st.at(d.a); return st.boom(m.x, m.y, 18, ['#9edcf7', '#fff'], 260); }
          const b = st.at(d.b), lost = () => { if (d.blocked) st.pop(b.x, b.y - 34, 'Tarcza!', '#9edcf7'); else if (d.n) st.pop(b.x, b.y - 34, '-' + d.n, '#ff8a8a'); };
          if (type === 'meteor') st.fly({ x: b.x + 420, y: -80 }, b, 750, (g, e, a) => { g.rotate(a); const l = g.createLinearGradient(-130, 0, 0, 0); l.addColorStop(0, 'rgba(255,90,31,0)'); l.addColorStop(1, '#ffd93d'); g.fillStyle = l; g.beginPath(); g.moveTo(-140, 0); g.lineTo(0, -22); g.lineTo(0, 22); g.fill(); g.fillStyle = '#8a6a5a'; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.fill(); g.fillStyle = '#6a4f43'; g.beginPath(); g.arc(-6, -6, 7, 0, 7); g.arc(8, 5, 5, 0, 7); g.fill(); }, () => { st.boom(b.x, b.y, 50, FIRE, 520); st.shake(14); if (!d.blocked) b.v.spin = 1; lost(); }, 0);
          else if (type === 'hole') { if (!d.blocked) b.v.spin = 1; st.boom(b.x, b.y, 26, ['#b99bff', '#7a4fff', '#1b1147'], 360); lost(); }
          else if (type === 'ufo') { const a = st.at(d.a); st.fly({ x: b.x, y: -80 }, () => ({ x: b.x, y: b.y - 60 }), 650, ufo, () => { lost(); if (!d.blocked) st.fly({ x: b.x, y: b.y - 60 }, () => ({ x: a.x, y: a.y - 50 }), 800, ufo, () => { if (d.n) st.pop(a.x, a.y - 34, '+' + d.n, '#b9ffcf'); }, 60); }, 0); }
          else if (type === 'swap') { if (!d.blocked) { const a = st.at(d.a); a.v.spin = b.v.spin = 0.5; st.boom(a.x, a.y, 24, ['#fff', '#b99bff'], 360); } st.boom(b.x, b.y, 24, ['#fff', '#b99bff'], 360); if (d.blocked) lost(); }
        }
      };
      function ufo(g) { g.fillStyle = 'rgba(185,255,207,.35)'; g.beginPath(); g.moveTo(-14, 6); g.lineTo(-34, 62); g.lineTo(34, 62); g.lineTo(14, 6); g.fill(); g.fillStyle = '#9edcf7'; g.beginPath(); g.arc(0, -4, 18, Math.PI, 0); g.fill(); g.fillStyle = '#8f7fd0'; g.beginPath(); g.ellipse(0, 0, 40, 13, 0, 0, 7); g.fill(); g.fillStyle = '#ffd93d'; [-24, 0, 24].forEach(x => { g.beginPath(); g.arc(x, 2, 4, 0, 7); g.fill(); }); }
    },
    scene: {                                        // trzy rakiety startują z planety
      art: me => `<div class="rk-stars"></div><div class="rk-planet"></div>${[['lis', 1], [me, 2], ['robot', 3]].map(([a, i]) => `<div class="rk-fly f${i}"><svg viewBox="0 0 120 220"><path class="rk-flame" d="M36 158q24 78 48 0z" fill="#ffd93d"/><path d="M22 120L0 176l32-14zM98 120l22 56-32-14z" fill="#ff7a00"/><path d="M60 0q44 50 34 162H26Q16 50 60 0z" fill="#f4f1ff"/><path d="M60 0q21 24 30 58H30Q39 24 60 0z" fill="#ff7a00"/><circle cx="60" cy="96" r="30" fill="#9edcf7"/></svg><img alt="" src="${Q.skins.src(a, true)}"></div>`).join('')}`,
      beats: [[700, sc => [0.25, 0.5, 0.75].forEach(x => Q.fx.smoke(innerWidth * x, innerHeight * 0.8, 10, '#fff'))], [1100, sc => { Q.fx.quake(sc, 16); [0.25, 0.5, 0.75].forEach(x => { Q.fx.smoke(innerWidth * x, innerHeight * 0.8, 14, '#ffd9a8'); Q.fx.burst(innerWidth * x, innerHeight * 0.78, { n: 26, power: 480, colors: FIRE, ring: false }); }); }]]
    }
  });
})();
