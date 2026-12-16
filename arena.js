// MENTIX — silnik trybów z rywalizacją (śnieżki, rakiety, bomba, wieże, kolory, złodzieje).
// Q.arena({...}) rejestruje tryb: host liczy wspólny świat, gracze odpowiadają i wykonują ruchy przeciw sobie.
//   init(w, p)        dane nowego gracza            turn(w, p, ms)   co gracz dostaje za dobrą odpowiedź
//   act(w, p, a)      wykonanie ruchu (a = dane od gracza, zawsze sprawdzać!) → wynik dla gracza
//   bot(w, p)         ruch bota (solo)              tick(w)          co 200 ms      me(w, p)  stan do paska gracza
//   choose(ui, turn)  ekran wyboru u gracza → a     result(ui, res, a, turn)        strip(ui, me)  pasek gracza
//   hit(ui, m)        ktoś Ci przeszkadza           view(st, w)      plansza hosta: { draw(g), on(typ, dane) }
(function () {
  'use strict';
  const { h, randInt, pick } = Q;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const BOTS = ['Maks', 'Zuzia', 'Tymek', 'Hela', 'Igor'];

  // ====== świat (u hosta) ======
  function createWorld(def, api) {
    const now = api.now || Date.now, players = new Map(), hooks = new Set();
    let nextN = 1, stopped = false;
    const w = {
      def, now, players,
      all: () => [...players.values()],
      byN: n => w.all().find(p => p.n === n) || null,
      others: p => w.all().filter(x => x !== p),
      busy: p => p.busyTill > now(),                             // ogląda samouczek: nie wolno go atakować
      rivals: p => w.all().filter(x => x !== p && !w.busy(x)),
      rank: () => w.all().sort((a, b) => b.score - a.score || a.n - b.n),
      rival: (p, n) => { const r = w.byN(Number(n)); return r && r !== p && !w.busy(r) ? r : pick(w.rivals(p)) || null; },   // zły numer = losowy rywal
      tell: (p, m) => { if (!p.bot) api.send(p.id, m); },
      set(p, v) {
        v = clamp(Math.round(v), 0, 1e9);
        if (v === p.score) return;
        p.score = v;
        if (!p.bot) api.setScore(p.id, v);
        w.tell(p, { k: 'c', v });
      },
      add: (p, d) => w.set(p, p.score + d),
      move(from, to, n) { n = Math.min(from.score, Math.max(0, Math.round(n))); w.add(from, -n); w.add(to, n); return n; },
      say: (p, text, kind) => w.tell(p, { k: 'msg', text, kind }),
      hit: (p, m) => w.busy(p) || w.tell(p, Object.assign({ k: 'hit' }, m)),
      ev: (type, d) => hooks.forEach(f => { try { f(type, d || {}); } catch (e) { console.error(e); } }),
      news: text => w.ev('news', text),
      block(p) { if (p.shield > 0) { p.shield--; return true; } return false; },
      // blokada gracza (lód, klatka); po niej chwila spokoju, żeby nikt nie stał w miejscu bez końca
      stun(p, kind, ms, from) {
        if (p.calm > now() || w.busy(p)) return false;
        p.stun = now() + ms; p.calm = p.stun + 7000; p.botT = Math.max(p.botT, p.stun + 1500);
        w.hit(p, { type: 'trap', kind, ms, from: from ? from.name : '' });
        return true;
      },
      hook(f) { hooks.add(f); return () => hooks.delete(f); }
    };
    if (def.setup) def.setup(w);

    function add(id, info, bot) {
      const p = { id, n: nextN++, name: info.name, avatar: info.avatar, bot: !!bot, score: 0, shield: 0, stun: 0, calm: 0, busyFrom: 0, busyTill: 0, turn: null, lastOk: 0, botT: now() + randInt(9000, 15000), sent: '' };
      players.set(id, p);
      def.init && def.init(w, p);
      return p;
    }
    function step() {
      if (stopped) return;
      const t = now(), wait = api.solo && w.all().some(w.busy);       // solo: świat czeka, aż skończysz samouczek
      if (!wait) w.all().forEach(p => {
        if (!p.bot || t < p.botT) return;
        p.botT = t + randInt(5500, 11000);
        if (!w.others(p).length || Math.random() < 0.2) return;      // boty też czasem się mylą
        p.turn = def.turn(w, p, randInt(2000, 9000)) || {};
        const a = def.bot(w, p);
        def.act(w, p, a || {});
        p.turn = null;
      });
      if (def.tick && !wait) def.tick(w);
      w.rank().forEach((p, i, all) => {                              // pasek gracza: tylko gdy coś się zmieniło
        if (p.bot) return;
        const m = Object.assign({ k: 'me', r: i + 1, of: all.length, s: p.shield }, def.me ? def.me(w, p) : null), j = JSON.stringify(m);
        if (j !== p.sent) { p.sent = j; w.tell(p, m); }
      });
    }
    const timer = api.manual ? 0 : setInterval(step, 200);
    return {
      w, step,
      join(id, info) {
        const p = add(id, info);
        if (api.solo) { const skins = Q.shuffle(Q.skins.list.slice()); BOTS.forEach((b, i) => add('bot' + i, { name: 'Bot ' + b, avatar: skins[i] }, true)); }
        return p;
      },
      leave(id) { const p = players.get(id); if (!p) return; players.delete(id); if (def.leave) def.leave(w, p); },
      msg(id, m) {
        const p = players.get(id);
        if (!p || stopped) return;
        if (m.k === 'hello') { p.sent = ''; w.tell(p, { k: 'you', n: p.n }); w.tell(p, { k: 'c', v: p.score }); }
        else if (m.k === 'tut') {                                      // samouczek: raz na grę, najwyżej 90 s ochrony
          const t = now();
          if (m.on) { if (!p.busyFrom) { p.busyFrom = t; p.busyTill = api.solo ? Infinity : t + 90000; } }
          else if (p.busyTill) {
            p.busyTill = 0;
            if (api.solo) { const d = t - p.busyFrom; w.all().forEach(x => { x.botT += d; }); if (w.nextBomb) w.nextBomb += d; }
          }
        } else if (m.k === 'ok') {
          const t = now();
          if (p.turn || t - p.lastOk < 500 || !w.rivals(p).length && def.needRival !== false) {
            if (!p.turn && t - p.lastOk >= 500) w.add(p, def.alone || 0);
            p.lastOk = t; p.turn = null;
            return w.tell(p, { k: 'turn', no: 1 });
          }
          p.lastOk = t;
          p.turn = def.turn(w, p, clamp(Number(m.ms) || 15000, 300, 60000)) || {};
          w.tell(p, Object.assign({ k: 'turn', list: w.rank().filter(x => x !== p && !w.busy(x)).map(x => [x.n, x.name, x.avatar, x.score, x.shield > 0 && !def.secret ? 1 : 0]) }, p.turn));
        } else if (m.k === 'act') {
          if (!p.turn) return w.tell(p, { k: 'res', no: 1 });
          let r = null;
          try { r = def.act(w, p, m.a && typeof m.a === 'object' ? m.a : {}); } catch (e) { console.error(e); }
          p.turn = null;
          w.tell(p, Object.assign({ k: 'res' }, r));
        }
      },
      view: el => hostView(el, w, def),
      stop() { stopped = true; clearInterval(timer); }
    };
  }

  // ====== plansza na ekranie hosta (w solo pod pytaniami) ======
  function hostView(el, w, def) {
    const [W, H] = def.size || [1200, 700];
    const cv = h('canvas', { class: 'ar-host', style: { 'aspect-ratio': W + ' / ' + H } }), feed = h('div', { class: 'ar-feed' });
    el.append(cv, feed);
    const men = new Map();
    let bits = [], flies = [], pops = [], rings = [], raf = 0, last = performance.now(), quake = 0;
    const faces = new Map(), labels = new Map();
    const skin = a => {                         // skin jako bitmapa: SVG rysowałby się od nowa w każdej klatce
      let c = faces.get(a); if (c) return c;
      const img = Q.skins.image(a); if (!img.complete || !img.naturalWidth) return null;
      c = document.createElement('canvas'); c.width = c.height = 200; c.getContext('2d').drawImage(img, 0, 0, 200, 200); faces.set(a, c); return c;
    };
    const st = {
      W, H, t: 0, dt: 0, w,
      put(p, x, y, size) {                     // gracz płynnie jedzie na swoje miejsce
        let m = men.get(p.n);
        if (!m) { m = { x, y: y - 260, hop: 0, v: {} }; men.set(p.n, m); }
        const k = Math.min(1, st.dt * 7); m.x += (x - m.x) * k; m.y += (y - m.y) * k; m.size = size; m.hop = Math.max(0, m.hop - st.dt * 2);
        return m;
      },
      at: p => men.get(p.n) || { x: W / 2, y: H / 2, size: 60, hop: 0, v: {} },
      ring(list) {                             // miejsca na owalu, przy wielu graczach na dwóch
        const n = list.length, out = n > 16 ? Math.ceil(n * 0.62) : n, size = n <= 8 ? 92 : n <= 12 ? 76 : n <= 20 ? 62 : 52;
        return list.map((p, i) => {
          const a = i < out ? i / out * 6.283 - 1.571 : (i - out) / (n - out) * 6.283 - 1.2, r = i < out ? 1 : 0.52;
          return st.put(p, W / 2 + Math.cos(a) * W * 0.41 * r, H / 2 + 12 + Math.sin(a) * H * 0.36 * r, size);
        });
      },
      man(g, p, m, o) {
        o = o || {};
        const s = m.size, img = skin(o.avatar || p.avatar), b = Q.fx.calm || o.still ? 0 : Math.sin(st.t * 3.2 + p.n * 1.7), up = Math.sin(Math.min(1, m.hop) * 3.1416) * 34;
        if (!o.noShadow) { g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(m.x, m.y + s * 0.42, s * 0.36, s * 0.1, 0, 0, 7); g.fill(); }
        if (img) { g.save(); g.translate(m.x, m.y + s * 0.42 - up); g.rotate(b * 0.03 + (o.tilt || 0)); g.scale(1 - b * 0.02, 1 + b * 0.02); g.drawImage(img, -s / 2, -s * 0.94, s, s); g.restore(); }
        if (!o.noName) st.text(g, p.name, m.x, m.y + s * 0.42 + 16, Math.max(15, s * 0.24), o.color || '#fff', o.edge || '#2b2118');
      },
      skin,
      text(g, t, x, y, size, color, edge) {      // gotowy napis z pamięci: obrys liter jest drogi w rysowaniu
        const key = [t, Math.round(size), color, edge].join('|'); let c = labels.get(key);
        if (!c) {
          if (labels.size > 400) labels.clear();
          c = document.createElement('canvas'); const q = c.getContext('2d'); q.font = '900 ' + size + 'px Nunito, sans-serif';
          const tw = q.measureText(t).width + size, th = size * 1.8; c.lw = tw; c.lh = th; c.width = Math.ceil(tw * 2); c.height = Math.ceil(th * 2);
          q.scale(2, 2); st.ink(q, t, tw / 2, th / 2, size, color, edge); labels.set(key, c);
        }
        g.drawImage(c, x - c.lw / 2, y - c.lh / 2, c.lw, c.lh);
      },
      ink(g, t, x, y, size, color, edge) { g.font = '900 ' + size + 'px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (edge) { g.lineWidth = size * 0.28; g.strokeStyle = edge; g.strokeText(t, x, y); } g.fillStyle = color; g.fillText(t, x, y); },
      emoji(g, t, x, y, size, color) { g.font = '700 ' + size + 'px "Noto Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color || '#2b2118'; g.fillText(t, x, y); },
      fly(a, b, ms, draw, end, arc) { if (document.hidden || flies.length > 70) { if (end) end(); return; } flies.push({ a: { x: a.x, y: a.y }, b, ms, t: 0, draw, end, arc: arc == null ? 140 : arc }); },
      pop(x, y, text, color) { if (pops.length < 60) pops.push({ x, y, text, color: color || '#fff', t: 0 }); },
      boom(x, y, n, colors, v) {
        if (Q.fx.calm || document.hidden) return;
        rings.push({ x, y, c: colors[0], r: v * 0.35, t: 0 });
        for (let i = 0; i < n && bits.length < 500; i++) { const a = Math.random() * 6.283, q = (0.25 + Math.random() * 0.75) * v; bits.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * 0.25, c: pick(colors), r: 3 + Math.random() * 7, t: 0, life: 0.5 + Math.random() * 0.7 }); }
      },
      shake(p) { quake = Math.max(quake, p); }
    };
    const v = def.view(st, w);
    const off = w.hook((type, d) => {
      if (type !== 'news') return v.on && v.on(type, d);
      const e = h('div', { class: 'ar-news' }, d);
      feed.prepend(e);
      while (feed.children.length > 4) feed.lastChild.remove();
      setTimeout(() => e.remove(), 9000);
    });
    (function frame(t) {
      raf = requestAnimationFrame(frame);
      st.dt = clamp((t - last) / 1000, 0, 0.05); last = t; st.t += st.dt;
      const d = Math.min(2, window.devicePixelRatio || 1), cw = Math.round(cv.clientWidth * d), ch = Math.round(cw * H / W);
      if (!cw) return;
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
      const g = cv.getContext('2d'), k = cw / W;
      quake = Math.max(0, quake - st.dt * 45);
      const q = Q.fx.calm ? 0 : quake;
      g.setTransform(k, 0, 0, k, Math.sin(t / 17) * q * k, Math.cos(t / 13) * q * k);
      g.globalAlpha = 1;
      v.draw(g);
      const inAir = flies; flies = [];           // koniec lotu może dodać nowy lot (np. powrót złodzieja)
      const still = inAir.filter(f => {
        f.t += st.dt * 1000;
        const e = Math.min(1, f.t / f.ms), B = f.b.call ? f.b() : f.b;
        if (e >= 1) { if (f.end) f.end(); return false; }
        g.save(); g.translate(f.a.x + (B.x - f.a.x) * e, f.a.y + (B.y - f.a.y) * e - Math.sin(e * 3.1416) * f.arc); f.draw(g, e, Math.atan2(B.y - f.a.y, B.x - f.a.x)); g.restore();
        return true;
      });
      flies = still.concat(flies);
      bits = bits.filter(b => { b.t += st.dt; if (b.t > b.life) return false; b.vy += 700 * st.dt; b.x += b.vx * st.dt; b.y += b.vy * st.dt; g.globalAlpha = 1 - b.t / b.life; g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); return true; });
      rings = rings.filter(r => { r.t += st.dt * 2.2; if (r.t > 1) return false; g.globalAlpha = 1 - r.t; g.strokeStyle = r.c; g.lineWidth = 12 * (1 - r.t) + 1; g.beginPath(); g.arc(r.x, r.y, r.r * Math.sqrt(r.t), 0, 7); g.stroke(); return true; });
      pops = pops.filter(p => { p.t += st.dt; if (p.t > 1.5) return false; const z = Math.min(1, p.t * 6); g.globalAlpha = Math.min(1, (1.5 - p.t) * 2.5); st.text(g, p.text, p.x, p.y - p.t * 46, 34 * (1.5 - z * 0.5), p.color, '#2b2118'); return true; });
      g.globalAlpha = 1;
    })(last);
    if (document.fonts && document.fonts.load) document.fonts.load('700 30px "Noto Emoji"', '💣🛡☠🏺🗿🌵❄').catch(() => {});
    return () => { cancelAnimationFrame(raf); off(); cv.remove(); feed.remove(); };
  }

  // ====== ekran gracza ======
  function start(def, ctx) {
    const net = ctx.net, strip = h('div', { class: 'ar-strip' }), solo = net.view ? h('div', { class: 'ar-solo' }) : null;
    let dead = false, waiter = null, offView = null, trapEl = null, trapEnd = 0;
    ctx.root.classList.add('ar-root', 'ar-' + def.id);
    ctx.root.before(strip);
    if (solo) { ctx.root.after(solo); offView = net.view(solo); }
    ctx.root.append(h('div', { class: 'center-box' }, h('div', { class: 'big-emoji' }, def.icon), h('p', { class: 'waiting' }, h('span', { class: 'dots' }), 'Zaraz następne pytanie…')));

    const ui = {
      ctx, h, me: { r: 1, of: 1, s: 0 }, n: 0, strip, root: ctx.root,
      get dead() { return dead; },
      over(cls, ...kids) { const o = h('div', { class: 'ar-over' }, h('div', { class: 'ar-card ' + (cls || '') }, ...kids)); ctx.root.append(o); return o; },
      cards: (title, opts) => new Promise(done => {          // wybór ruchu
        let sent = false;
        const o = ui.over('wide', h('h2', {}, title), h('div', { class: 'ar-opts' }, opts.filter(Boolean).map(c => h('button', { class: 'ar-opt', disabled: c.off || null, onclick: e => {
          if (sent) return; sent = true;
          const b = e.currentTarget; b.classList.add('go'); Q.fx.burstEl(b, { n: 22, power: 380 });
          setTimeout(() => { o.remove(); done(c.id); }, 320);
        } }, h('span', { class: 'ar-ic' }, c.icon), h('b', {}, c.name), h('small', {}, c.desc)))));
      }),
      target: (title, list, note) => new Promise(done => {   // wybór rywala
        let sent = false;
        const go = (n, b) => { if (sent) return; sent = true; b.classList.add('go'); Q.fx.quake(b, 8); setTimeout(() => { o.remove(); done(list.find(x => x[0] === n)); }, 320); };
        const o = ui.over('wide', h('h2', {}, title), h('div', { class: 'ar-men' }, list.map((x, i) => h('button', { class: 'ar-man', style: { animationDelay: Math.min(i, 12) * 40 + 'ms' }, onclick: e => go(x[0], e.currentTarget) },
          i === 0 && x[3] > 0 ? h('span', { class: 'ar-crown' }, '👑') : null, Q.skins.el(x[2]), h('b', {}, x[1]), h('small', {}, note ? note(x) : Q.fmt(x[3]) + ' ' + def.unit), x[4] ? h('span', { class: 'ar-sh' }, '🛡️') : null))));
      }),
      show: async (ms, cls, ...kids) => { const o = ui.over(cls, ...kids); await ctx.sleep(ms); o.remove(); },
      // lód albo klatka na ekranie: mija sama, a klikanie ją rozbija
      trap(kind, ms, from) {
        trapEnd = Math.max(trapEnd, Date.now() + ms);
        if (trapEl) return;
        const ice = kind === 'ice', bar = h('i'), total = ms;
        trapEl = h('button', { class: 'ar-trap ' + kind, onclick: e => { trapEnd -= 380; Q.fx.quake(trapEl, 7); if (e.clientX) Q.fx.burst(e.clientX, e.clientY, { n: 10, power: 260, ring: false, colors: ice ? ['#dff5ff', '#9edcf7', '#fff'] : ['#ffd93d', '#8a7a68'] }); trapEl.classList.add('crack'); } },
          ice ? h('span', { class: 'ar-ice' }) : h('span', { class: 'ar-bars' }, Array.from({ length: 7 }, () => h('i'))),
          h('span', { class: 'ar-trap-txt' }, h('b', {}, ice ? '❄️ Zamrożenie!' : '🪤 Pułapka!'), from ? h('small', {}, 'To sprawka: ' + from) : null, h('small', {}, 'Klikaj szybko, żeby się uwolnić!'), h('span', { class: 'ar-bar' }, bar)));
        ctx.root.append(trapEl); Q.fx.quake(ctx.root, 14); Q.fx.flash('tick');
        (function wait() {
          if (dead || !trapEl) return;
          const left = trapEnd - Date.now();
          bar.style.width = clamp(left / total * 100, 0, 100) + '%';
          if (left > 0) return setTimeout(wait, 60);
          Q.fx.burstEl(trapEl, { n: 60, power: 700, colors: ice ? ['#dff5ff', '#9edcf7', '#fff'] : ['#ffd93d', '#8a7a68', '#ff9a3d'] });
          trapEl.remove(); trapEl = null;
        })();
      }
    };
    const keys = e => { if (trapEl && e.key !== 'Tab') { e.stopImmediatePropagation(); if (e.target && e.target.tagName === 'INPUT') e.preventDefault(); if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); trapEl.click(); } } };
    document.addEventListener('keydown', keys, true);

    const drawStrip = () => {
      const m = ui.me;
      strip.replaceChildren(h('span', { class: 'ar-tag' }, '🏁 Miejsce ', h('b', {}, m.r + ' / ' + m.of)), ...(m.s ? [h('span', { class: 'ar-tag on' }, '🛡️ Osłona' + (m.s > 1 ? ' ×' + m.s : ''))] : []), ...(def.strip ? def.strip(ui, m).filter(Boolean) : []));
    };
    drawStrip();
    const request = (m, want) => new Promise(done => {
      const t = setTimeout(() => { if (waiter && waiter.want === want) { waiter = null; done({ no: 1 }); } }, 6000);
      waiter = { want, done: r => { clearTimeout(t); waiter = null; done(r); } };
      net.send(m);
    });
    net.onMsg(m => {
      if (dead) return;
      if (waiter && m.k === waiter.want) waiter.done(m);
      else if (m.k === 'c') ctx.setScore(m.v);
      else if (m.k === 'msg') ctx.toast(m.text, m.kind);
      else if (m.k === 'you') ui.n = m.n;
      else if (m.k === 'me') { const old = ui.me; ui.me = m; drawStrip(); if (old.r > m.r && old.of === m.of) Q.fx.anim(strip.firstChild, [{ transform: 'none' }, { transform: 'scale(1.3)', background: '#22a35a' }, { transform: 'none' }], { duration: 600 }); if (def.onMe) def.onMe(ui, m, old); }
      else if (m.k === 'hit') { if (m.type === 'trap') ui.trap(m.kind, m.ms, m.from); else if (def.hit) def.hit(ui, m); }
    });
    net.send({ k: 'hello' });
    (async () => {
      if (Q.tutorial) {
        ctx.pause(true); net.send({ k: 'tut', on: 1 });
        await Q.tutorial(ui, def);
        ctx.pause(false); net.send({ k: 'tut', on: 0 });
      }
      while (!dead) {
        const a = await ctx.ask();
        if (dead) return;
        if (!a.correct) continue;
        const turn = await request({ k: 'ok', ms: Math.round(a.timeMs) }, 'turn');
        if (dead) return;
        if (turn.no) continue;
        const act = await def.choose(ui, turn);
        if (dead) return;
        const res = await request({ k: 'act', a: act || {} }, 'res');
        if (dead) return;
        if (!res.no && def.result) await def.result(ui, res, act || {}, turn);
      }
    })().catch(e => console.error(e));
    return () => {
      dead = true; document.removeEventListener('keydown', keys, true);
      if (offView) offView();
      if (solo) solo.remove();
      strip.remove(); ctx.root.classList.remove('ar-root', 'ar-' + def.id, 'alarm');
      if (def.clean) def.clean(ui);
    };
  }

  Q.arena = function (def) {
    if (def.scene) Q.fx.scenes[def.id] = def.scene;
    Q.registerMode({
      id: def.id, name: def.name, icon: def.icon, color: def.color, unit: def.unit, desc: def.desc,
      world: api => createWorld(def, api), start: ctx => start(def, ctx), _def: def
    });
  };
  Q.arena.clamp = clamp;
  Q.arena.art = {};                              // rysunki wspólne dla trybów i samouczka
})();
