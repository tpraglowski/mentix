// Tryb gry: Wojna kolorów — maluj pola na wspólnej mapie i przejmuj pola rywali.
(function () {
  const { h, randInt, pick } = Q;
  const GW = 24, GH = 15, CFG = { paint: 4, fastMs: 5000, bombChance: 0.22, stars: 4 };
  const idx = (x, y) => y * GW + x, inside = (x, y) => x >= 0 && y >= 0 && x < GW && y < GH;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const col = (n, l) => 'hsl(' + Math.round((n * 137.5 + 345) % 360) + ',' + (n % 3 === 2 ? 55 : 78) + '%,' + (l || (n % 2 ? 58 : 50)) + '%)';
  const near = (g, n, x, y) => N4.some(([a, b]) => inside(x + a, y + b) && g[idx(x + a, y + b)] === n);
  const zone = (x, y) => { const r = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (inside(x + a, y + b)) r.push([x + a, y + b]); return r; };

  function recount(w) { const c = {}; w.grid.forEach(n => { c[n] = (c[n] || 0) + 1; }); w.all().forEach(p => w.set(p, c[p.n] || 0)); }
  function paint(w, p, x, y, lost) {                // jedno pole; zamków nie da się zamalować
    const i = idx(x, y), was = w.grid[i];
    if (was === p.n || w.castle.has(i) || (was && w.others(p).some(o => o.n === was && w.busy(o)))) return false;
    if (was) lost[was] = (lost[was] || 0) + 1;
    w.grid[i] = p.n;
    if (w.stars.delete(i)) { w.ev('star', { x, y, a: p }); zone(x, y).forEach(([a, b]) => paint(w, p, a, b, lost)); }
    return true;
  }
  function stars(w) { for (let k = 0; w.stars.size < CFG.stars && k < 60; k++) { const i = randInt(0, GW * GH - 1); if (!w.castle.has(i)) w.stars.add(i); } }

  Q.arena.art.col = col;

  Q.arena({
    id: 'kolory', name: 'Wojna kolorów', icon: '🎨', color: '#22a35a', unit: 'pól', size: [1200, 750], needRival: false,
    desc: 'Dobra odpowiedź daje farbę. Zamalowuj pola, także cudze! Wygrywa największe królestwo.',
    setup(w) { w.grid = new Array(GW * GH).fill(0); w.castle = new Map(); w.stars = new Set(); },
    init(w, p) {                                     // zamek jak najdalej od innych
      let best = null, far = -1;
      for (let k = 0; k < 80; k++) {
        const x = randInt(1, GW - 2), y = randInt(1, GH - 2); if (w.castle.has(idx(x, y))) continue;
        let d = 99; w.castle.forEach((n, i) => { d = Math.min(d, Math.hypot(i % GW - x, Math.floor(i / GW) - y)); });
        if (d > far) { far = d; best = [x, y]; }
      }
      const [x, y] = best; p.home = idx(x, y); w.castle.set(p.home, p.n); w.stars.delete(p.home); w.grid[p.home] = p.n;
      N4.forEach(([a, b]) => { const i = idx(x + a, y + b); if (inside(x + a, y + b) && !w.castle.has(i) && !w.grid[i]) w.grid[i] = p.n; });
      recount(w); stars(w);
    },
    leave(w, p) { w.castle.delete(p.home); w.grid = w.grid.map(n => (n === p.n ? 0 : n)); recount(w); },
    turn(w, p, ms) {
      const bomb = Math.random() < CFG.bombChance, fast = !bomb && ms < CFG.fastMs;
      return { lk: w.others(p).filter(w.busy).map(o => o.n), g: w.grid.slice(), home: p.home, cs: [...w.castle].map(([i, n]) => { const o = w.byN(n); return [i, n, o ? o.avatar : 'lis']; }), st: [...w.stars], bomb: bomb ? 1 : 0, num: bomb ? 1 : CFG.paint + (fast ? 1 : 0), fast: fast ? 1 : 0 };
    },
    act(w, p, a) {
      const lost = {}; let done = 0;
      (Array.isArray(a.t) ? a.t : []).slice(0, p.turn.num).forEach(c => {
        const x = Math.floor(Number(c && c[0])), y = Math.floor(Number(c && c[1]));
        if (!inside(x, y) || !near(w.grid, p.n, x, y)) return;
        (p.turn.bomb ? zone(x, y) : [[x, y]]).forEach(([q, r]) => { if (paint(w, p, q, r, lost)) done++; });
        if (p.turn.bomb) w.ev('splash', { x, y, a: p });
      });
      const was = p.score; recount(w); stars(w);
      Object.keys(lost).forEach(n => { const r = w.byN(+n); if (r) w.hit(r, { type: 'paint', from: p.name, c: p.n, n: lost[n] }); });
      const big = Object.keys(lost).map(n => [w.byN(+n), lost[n]]).filter(x => x[0]).sort((x, y) => y[1] - x[1])[0];
      w.ev('paint', { a: p, n: p.score - was });
      if (big) w.news('🎨 ' + p.name + ' → ' + big[0].name + '  (-' + big[1] + ')');
      return { n: p.score - was };
    },
    bot(w, p) {                                      // bot maluje sąsiednie pola, chętnie cudze
      const g = w.grid.slice(), t = [];
      for (let k = 0; k < p.turn.num; k++) {
        const can = []; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = idx(x, y); if (g[i] !== p.n && !w.castle.has(i) && near(g, p.n, x, y)) can.push([x, y, (g[i] ? 2 : 1) + (w.stars.has(i) ? 9 : 0)]); }
        if (!can.length) break;
        const c = can.sort((a, b) => b[2] * Math.random() - a[2] * Math.random())[0]; g[idx(c[0], c[1])] = p.n; t.push(c.slice(0, 2));
      }
      return { t };
    },
    strip: ui => [ui.n ? h('span', { class: 'ar-tag' }, h('i', { class: 'ko-dot', style: { background: col(ui.n) } }), 'Twój kolor') : null],
    choose: (ui, t) => new Promise(done => {
      const n = ui.n, g = t.g.slice(), castle = new Map(t.cs.map(c => [c[0], c])), star = new Set(t.st), lock = new Set(t.lk), took = [], fresh = new Map();
      const cv = h('canvas', { class: 'ko-map' }), left = h('b', {}, t.num), ok = h('button', { class: 'btn big', onclick: () => end() }, 'Gotowe');
      const o = ui.over('wide ko', h('h2', {}, t.bomb ? '💥 Bomba farby! Maluje 3 na 3 pola' : '🎨 Maluj obok swoich pól!'),
        h('p', { class: 'ko-info' }, t.bomb ? 'Dotknij miejsca przy swoich polach.' : (t.fast ? 'Szybka odpowiedź, masz dodatkową farbę! ' : '') + 'Zostało farby: ', t.bomb ? null : left), cv, h('p', { class: 'muted small' }, 'Przeciągnij mapę, żeby ją przesunąć. Gwiazdka maluje pola dookoła.'), ok);
      const W = cv.clientWidth, H = cv.clientHeight, T = Q.arena.clamp(W / 12, 32, 50), d = Math.min(2, window.devicePixelRatio || 1);
      cv.width = W * d; cv.height = H * d;
      // środek widoku: środek mojego królestwa
      let sx = 0, sy = 0, c = 0; g.forEach((v, i) => { if (v === n) { sx += i % GW + 0.5; sy += Math.floor(i / GW) + 0.5; c++; } });
      const lim = (v, view, full) => (view >= full ? (full - view) / 2 : Q.arena.clamp(v, 0, full - view));
      let ox = lim(sx / c * T - W / 2, W, GW * T), oy = lim(sy / c * T - H / 2, H, GH * T), drag = null, raf = 0, over = false;
      const free = (x, y) => { const i = idx(x, y); return inside(x, y) && g[i] !== n && !castle.has(i) && !lock.has(g[i]) && near(g, n, x, y); };
      const end = () => { if (over) return; over = true; ok.disabled = true; cancelAnimationFrame(raf); draw(performance.now()); setTimeout(() => { o.remove(); done({ t: took }); }, 350); };
      function draw(now) {
        const q = cv.getContext('2d'); q.setTransform(d, 0, 0, d, 0, 0); q.fillStyle = '#fff6ea'; q.fillRect(0, 0, W, H); q.translate(-ox, -oy);
        for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
          const i = idx(x, y), X = x * T, Y = y * T, v = g[i], a = fresh.has(i) ? Math.min(1, (now - fresh.get(i)) / 280) : 1, z = (T - 3) * (a < 1 ? 0.2 + Math.sin(a * 2.2) : 1);
          if (X + T < ox || Y + T < oy || X > ox + W || Y > oy + H) continue;
          q.fillStyle = v ? col(v) : '#f1e2cd'; q.beginPath(); q.roundRect(X + T / 2 - z / 2, Y + T / 2 - z / 2, z, z, 8); q.fill();
          if (!over && took.length < t.num && free(x, y)) { q.strokeStyle = col(n, 38); q.lineWidth = 2.5 + Math.sin(now / 160) * 1.2; q.setLineDash([6, 5]); q.lineDashOffset = -now / 40; q.beginPath(); q.roundRect(X + 4, Y + 4, T - 8, T - 8, 7); q.stroke(); q.setLineDash([]); }
          if (star.has(i)) { q.fillStyle = '#ffb400'; q.save(); q.translate(X + T / 2, Y + T / 2); q.rotate(Math.sin(now / 400) * 0.3); q.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? T * 0.14 : T * 0.32, u = k * 0.6283 - 1.571; q.lineTo(Math.cos(u) * r, Math.sin(u) * r); } q.fill(); q.restore(); }
          if (castle.has(i)) { const img = Q.skins.image(castle.get(i)[2]); if (img.complete && img.naturalWidth) q.drawImage(img, X + 2, Y + 1, T - 5, T - 5); if (v === n) { q.strokeStyle = '#2b2118'; q.lineWidth = 3; q.beginPath(); q.roundRect(X + 2, Y + 2, T - 4, T - 4, 8); q.stroke(); } }
        }
      }
      (function loop(now) { if (over || ui.dead) return; raf = requestAnimationFrame(loop); draw(now || performance.now()); })(performance.now());
      const set = (x, y) => { const i = idx(x, y); if (g[i] === n || castle.has(i) || lock.has(g[i])) return; g[i] = n; fresh.set(i, performance.now()); if (star.delete(i)) zone(x, y).forEach(([a, b]) => set(a, b)); };
      cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch (x) {} drag = { x: e.clientX, y: e.clientY, ox, oy, far: 0 }; };
      cv.onpointermove = e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.far = Math.max(drag.far, Math.hypot(dx, dy)); if (drag.far > 9) { ox = lim(drag.ox - dx, W, GW * T); oy = lim(drag.oy - dy, H, GH * T); } };
      cv.onpointercancel = () => { drag = null; };
      cv.onpointerup = e => {
        const tap = drag && drag.far <= 9; drag = null;
        if (!tap || over || took.length >= t.num) return;
        const b = cv.getBoundingClientRect(), x = Math.floor((e.clientX - b.left + ox) / T), y = Math.floor((e.clientY - b.top + oy) / T);
        if (!free(x, y)) return Q.fx.quake(cv, 4);
        took.push([x, y]); (t.bomb ? zone(x, y) : [[x, y]]).forEach(([p, q]) => set(p, q));
        Q.fx.burst(e.clientX, e.clientY, { n: t.bomb ? 60 : 16, power: t.bomb ? 620 : 260, colors: [col(n), col(n, 70)], kinds: ['dot'], size: [6, 16], ring: !!t.bomb });
        left.textContent = t.num - took.length;
        if (took.length >= t.num) setTimeout(end, 350);
      };
    }),
    async result(ui, r) { ui.ctx.toast('🎨 +' + r.n + ' pól', 'good'); await ui.ctx.sleep(300); },
    hit(ui, m) {                                     // kleksy rywala zasłaniają ekran
      if (Date.now() - (ui.splatAt || 0) < 9000) return;   // przy całej klasie nie za często
      ui.splatAt = Date.now();
      const box = h('div', { class: 'ko-splat', 'aria-hidden': 'true' }, Array.from({ length: 4 + Math.min(5, m.n) }, (_, i) => { const s = randInt(90, 210); return h('i', { style: { left: randInt(-5, 85) + '%', top: randInt(-5, 80) + '%', width: s + 'px', height: s + 'px', background: col(m.c), animationDelay: i * 70 + 'ms' } }); }));
      ui.root.append(box); setTimeout(() => box.remove(), 2600); Q.fx.quake(ui.root, 10);
      ui.ctx.toast('🎨 ' + m.from + ' zabiera Ci pola: ' + m.n, 'bad');
    },
    view(st, w) {
      const T = 50; let old = [], when = [];
      return {
        draw(g) {
          g.fillStyle = '#fff6ea'; g.fillRect(-40, -40, 1280, 830);
          const lead = w.rank()[0];
          for (let i = 0; i < GW * GH; i++) {
            const v = w.grid[i], x = i % GW, y = Math.floor(i / GW);
            if (old[i] !== v) { when[i] = old[i] == null ? 0 : st.t; old[i] = v; }
            const a = Q.fx.calm || !when[i] ? 1 : Math.min(1, (st.t - when[i]) * 3), z = (T - 3) * (a < 1 ? 0.2 + Math.sin(a * 2.2) * 1.02 : 1);
            g.fillStyle = v ? col(v) : '#f1e2cd'; g.beginPath(); g.roundRect(x * T + T / 2 - z / 2, y * T + T / 2 - z / 2, z, z, 8); g.fill();
            if (v && lead && v === lead.n) { g.fillStyle = 'rgba(255,255,255,' + (0.1 + Math.sin(st.t * 3 - (x + y) * 0.5) * 0.1) + ')'; g.fill(); }
          }
          w.stars.forEach(i => { g.save(); g.translate(i % GW * T + 25, Math.floor(i / GW) * T + 25); g.rotate(Math.sin(st.t * 2 + i) * 0.4); g.fillStyle = '#ffb400'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 8 : 18, u = k * 0.6283 - 1.571; g.lineTo(Math.cos(u) * r, Math.sin(u) * r); } g.closePath(); g.stroke(); g.fill(); g.restore(); });
          w.all().forEach(p => { const m = st.put(p, p.home % GW * T + 25, Math.floor(p.home / GW) * T + 16, 62); st.man(g, p, m, {}); });
        },
        on(type, d) {
          if (type === 'paint') { const m = st.at(d.a); m.hop = 1; if (d.n) st.pop(m.x, m.y - 44, '+' + d.n, '#fff'); return; }
          const X = d.x * T + 25, Y = d.y * T + 25; st.boom(X, Y, 44, [col(d.a.n), col(d.a.n, 72), '#fff'], 460); st.shake(type === 'splash' ? 8 : 4);
        }
      };
    },
    scene: {                                        // kleksy farby zalewają ekran, a postacie ślizgają się jak wałki
      art: me => [['18%', '22%', 5], ['76%', '18%', 1], ['50%', '44%', 8], ['14%', '68%', 3], ['84%', '62%', 12], ['44%', '10%', 10], ['62%', '76%', 6]].map(([l, t, n], i) => `<div class="ko-blob" style="left:${l};top:${t};background:${col(n)};animation-delay:${0.25 + i * 0.17}s"></div>`).join('') + ['krolik', me, 'osmiornica'].map((a, i) => `<div class="ko-run r${i}" style="--c:${col([5, 8, 12][i])}"><i></i><img alt="" src="${Q.skins.src(a, true)}"></div>`).join(''),
      beats: [[18, 22, 5], [76, 18, 1], [50, 44, 8], [14, 68, 3], [84, 62, 12], [44, 10, 10], [62, 76, 6]].map(([l, t, n], i) => [430 + i * 170, () => Q.fx.burst(innerWidth * l / 100, innerHeight * t / 100, { n: 24, power: 520, colors: [col(n), col(n, 70)], kinds: ['dot'], size: [8, 26], ring: false })])
    }
  });
})();
