// MENTIX — animacje i efekty (cząsteczki, wejścia w tryby, przejścia). Samo rysowanie, zero wpływu na wynik gry.
(function () {
  'use strict';
  const h = Q.h;
  const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);   // „ogranicz ruch” w systemie
  const ORANGE = ['#ff7a00', '#ff9a3d', '#ffc56b', '#ffd93d', '#e85d00', '#ffe2c4'];
  const GOLD = ['#ffd93d', '#ffc93c', '#f2b705', '#fff1b0'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];

  // ---------- cząsteczki: jedno płótno nad całą stroną, działa tylko gdy coś leci ----------
  let cv = null, g = null, parts = [], raf = 0, last = 0;
  const MAX = 700;
  function wake() {
    if (!cv) { cv = h('canvas', { class: 'fx-canvas', 'aria-hidden': 'true' }); document.body.append(cv); g = cv.getContext('2d'); }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function add(o) {
    if (calm || document.hidden || parts.length >= MAX) return;
    parts.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 900, drag: 1, size: 8, life: 1, t: 0, rot: rnd(0, 6), vr: rnd(-8, 8), color: '#ff7a00', kind: 'rect', delay: 0 }, o));
    wake();
  }
  function star(r) {
    g.beginPath();
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    g.closePath(); g.fill();
  }
  const DRAW = {
    rect: p => { g.scale(1, Math.cos(p.t * 9 + p.rot)); g.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66); },
    dot: p => { g.beginPath(); g.arc(0, 0, p.size / 2, 0, 7); g.fill(); },
    star: p => star(p.size * 0.7),
    coin: p => {
      g.rotate(-p.rot); g.scale(Math.max(0.15, Math.abs(Math.cos(p.t * 7 + p.rot))), 1);
      g.fillStyle = '#e69a12'; g.beginPath(); g.arc(0, 0, p.size / 2, 0, 7); g.fill();
      g.fillStyle = '#ffd24d'; g.beginPath(); g.arc(0, 0, p.size / 2.6, 0, 7); g.fill();
    },
    smoke: p => { const k = p.t / p.life; g.globalAlpha = (1 - k) * 0.5; g.beginPath(); g.arc(0, 0, p.size * (0.5 + k), 0, 7); g.fill(); },
    ring: p => { const k = p.t / p.life; g.globalAlpha = 1 - k; g.strokeStyle = p.color; g.lineWidth = 10 * (1 - k) + 1; g.beginPath(); g.arc(0, 0, p.size * (1 - Math.pow(1 - k, 3)), 0, 7); g.stroke(); },
    spark: p => { g.rotate(Math.atan2(p.vy, p.vx) - p.rot); g.fillRect(-p.size, -1.5, p.size * 1.6, 3); }
  };
  function tick(now) {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
    const d = Math.min(2, window.devicePixelRatio || 1), w = innerWidth, hh = innerHeight;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(hh * d)) { cv.width = Math.round(w * d); cv.height = Math.round(hh * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, hh);
    parts = parts.filter(p => {
      if (p.delay > 0) { p.delay -= dt; return true; }
      p.t += dt;
      if (p.t >= p.life || (p.y > hh + 60 && p.vy > 0)) return false;
      if (p.to) {                                   // lot po łuku do celu (monety → wynik)
        const k = p.t / p.life, e = k * k * (3 - 2 * k), u = 1 - e;
        p.x = u * u * p.x0 + 2 * u * e * p.mx + e * e * p.to.x; p.y = u * u * p.y0 + 2 * u * e * p.my + e * e * p.to.y;
      } else {
        p.vy += p.g * dt; const f = Math.pow(p.drag, dt * 60); p.vx *= f; p.vy *= f;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      }
      g.save(); g.translate(p.x, p.y); g.rotate(p.rot);
      g.globalAlpha = Math.min(1, (p.life - p.t) / Math.min(0.35, p.life / 2)); g.fillStyle = p.color;
      DRAW[p.kind](p); g.restore();
      return true;
    });
    if (parts.length) raf = requestAnimationFrame(tick);
    else { raf = 0; g.clearRect(0, 0, w, hh); }
  }
  const center = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };

  function burst(x, y, o) {
    o = Object.assign({ n: 26, power: 420, colors: ORANGE, kinds: ['rect', 'dot', 'star'], size: [6, 13], g: 900, life: [0.6, 1.2], ring: true, up: 120 }, o);
    if (o.ring) add({ x, y, kind: 'ring', g: 0, size: 40 + o.power * 0.16, life: 0.5, color: o.colors[0] });
    for (let i = 0; i < o.n; i++) {
      const a = rnd(0, 6.28), v = rnd(0.25, 1) * o.power;
      add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - o.up, drag: 0.97, kind: pick(o.kinds), color: pick(o.colors), size: rnd(o.size[0], o.size[1]), g: o.g, life: rnd(o.life[0], o.life[1]) });
    }
  }
  const burstEl = (el, o) => { if (!el || !el.isConnected) return; const c = center(el); burst(c.x, c.y, o); };
  function smoke(x, y, n, color) {
    for (let i = 0; i < (n || 12); i++) add({ x: x + rnd(-15, 15), y: y + rnd(-15, 15), vx: rnd(-90, 90), vy: rnd(-120, 10), g: -60, drag: 0.95, kind: 'smoke', size: rnd(18, 42), life: rnd(0.6, 1.2), color: color || '#6b5a4a' });
  }
  function confetti(n) {                            // deszcz konfetti i dwie armatki z rogów
    const w = innerWidth, hh = innerHeight; n = n || 150;
    for (let i = 0; i < n; i++) add({ x: rnd(0, w), y: rnd(-60, -10), vx: rnd(-60, 60), vy: rnd(60, 200), g: 130, drag: 0.992, life: rnd(3, 5), size: rnd(8, 15), color: pick(ORANGE), kind: pick(['rect', 'rect', 'dot', 'star']), delay: rnd(0, 1.8) });
    [0, 1].forEach(s => {
      for (let i = 0; i < 45; i++) {
        const a = rnd(0.9, 1.45), v = rnd(500, 1200);
        add({ x: s ? w : 0, y: hh, vx: Math.cos(a) * v * (s ? -1 : 1), vy: -Math.sin(a) * v, drag: 0.98, g: 700, life: rnd(1.6, 3), size: rnd(8, 15), color: pick(ORANGE), kind: pick(['rect', 'star']) });
      }
    });
  }
  function fireworks(n, alive) {                    // rakieta leci w górę i wybucha
    for (let i = 0; i < n; i++) setTimeout(() => {
      if (calm || document.hidden || (alive && !alive())) return;
      const x = rnd(0.15, 0.85) * innerWidth, y = rnd(0.12, 0.42) * innerHeight, color = pick(ORANGE.slice(0, 5));
      add({ x, y: innerHeight, vy: -(innerHeight - y) / 0.6, g: 0, kind: 'spark', size: 18, life: 0.6, color });
      setTimeout(() => {
        add({ x, y, kind: 'ring', g: 0, size: 130, life: 0.5, color });
        for (let k = 0; k < 42; k++) { const a = k * 0.1496, v = k % 2 ? 380 : 230; add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.955, g: 160, kind: k % 2 ? 'spark' : 'star', size: 11, life: rnd(0.8, 1.3), color: k % 3 ? color : '#ffd93d' }); }
      }, 600);
    }, i * 420);
  }
  function flyCoins(from, toEl, n) {                // monety lecą łukiem do licznika
    if (calm || !toEl || !toEl.isConnected) return;
    const to = center(toEl);
    for (let i = 0; i < n; i++) {
      const x0 = from.x + rnd(-50, 50), y0 = from.y + rnd(-30, 30);
      add({ x: x0, y: y0, x0, y0, mx: (x0 + to.x) / 2 + rnd(-170, 170), my: Math.min(y0, to.y) - rnd(-40, 120), to, kind: 'coin', size: rnd(15, 22), life: rnd(0.55, 0.8), delay: i * 0.035 });
    }
    setTimeout(() => { if (toEl.isConnected) burstEl(toEl, { n: 8, power: 190, colors: GOLD, kinds: ['star'], size: [5, 9], ring: false }); }, 750);
  }

  // ---------- drobne pomocniki ----------
  const anim = (el, frames, o) => (calm || !el || !el.animate ? null : el.animate(frames, o));
  const counters = new WeakMap();
  function count(el, from, to, ms) {                // liczba „przewija się” do nowej wartości
    const id = (counters.get(el) || 0) + 1; counters.set(el, id);
    const end = () => { if (counters.get(el) === id) el.textContent = Q.fmt(to); };
    if (calm || document.hidden || Math.abs(to - from) < 2) return end();
    const t0 = performance.now(); ms = ms || 600;
    (function step(t) {
      if (counters.get(el) !== id) return;
      const k = Math.max(0, Math.min(1, (t - t0) / ms));
      el.textContent = Q.fmt(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(step);
    })(t0);
    setTimeout(end, ms + 60);
  }
  function quake(el, power) {                       // trzęsienie
    const p = power || 8;
    anim(el, [0, 1, -0.9, 0.7, -0.5, 0.3, 0].map((k, i) => ({ transform: 'translate(' + k * p + 'px,' + (i % 2 ? -k : k) * p * 0.6 + 'px) rotate(' + k * p * 0.06 + 'deg)' })), { duration: 420 });
  }
  function flash(kind) {                            // błysk na brzegach ekranu: good / bad / tick / boom
    if (calm) return;
    const f = h('div', { class: 'fx-flash ' + kind, 'aria-hidden': 'true' });
    document.body.append(f); setTimeout(() => f.remove(), 700);
  }
  const letters = text => h('span', { class: 'fx-letters', role: 'img', 'aria-label': text },
    [...text].map((c, i) => h('i', { 'aria-hidden': 'true', style: { animationDelay: 'calc(var(--d, 0s) + ' + i * 45 + 'ms)' } }, c === ' ' ? ' ' : c)));
  function words(text) {                            // pytanie wskakuje słowo po słowie (całość najwyżej 0,4 s)
    const w = String(text).split(/(\s+)/), st = Math.min(45, 800 / Math.max(1, w.length));
    return w.map((x, i) => (/^\s*$/.test(x) ? x : h('span', { class: 'fx-word', style: { animationDelay: (i / 2 * st) + 'ms' } }, x)));
  }
  function flip(els, change) {                      // elementy płynnie przejeżdżają na nowe miejsca
    const was = new Map([...els()].map(e => [e, e.getBoundingClientRect()]));
    change();
    [...els()].forEach(e => {
      const a = was.get(e); if (!a) return;
      const b = e.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
      if (Math.abs(dx) + Math.abs(dy) < 2) return;
      const up = dy > 2, z = up ? 2 : 1;
      anim(e, [{ transform: 'translate(' + dx + 'px,' + dy + 'px)', zIndex: z }, { transform: 'translate(0,' + (up ? -5 : 3) + 'px) scale(' + (up ? 1.03 : 1) + ')', offset: 0.75, zIndex: z }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.8,.3,1)' });
    });
  }
  const TRICKS = [                                  // sztuczki postaci po kliknięciu w poczekalni
    [{ transform: 'none' }, { transform: 'translateY(-60px) rotate(180deg)' }, { transform: 'rotate(360deg)' }],
    [{ transform: 'none' }, { transform: 'rotateY(360deg) scale(1.2)' }, { transform: 'rotateY(720deg)' }],
    [{ transform: 'none' }, { transform: 'translateY(25px) scale(1.35,.55)' }, { transform: 'translateY(-55px) scale(.8,1.35)' }, { transform: 'scale(1.15,.85)' }, { transform: 'none' }],
    [{ transform: 'none' }, { transform: 'translateX(-45px) rotate(-25deg)' }, { transform: 'translateX(45px) rotate(25deg)' }, { transform: 'translateX(-20px) rotate(-12deg)' }, { transform: 'none' }]
  ];
  const trick = el => { anim(el, pick(TRICKS), { duration: 800, easing: 'ease-in-out' }); burstEl(el, { n: 16, power: 320, kinds: ['star'] }); };

  // ---------- wejście w tryb: filmowa scena, tytuł i 3, 2, 1 ----------
  const INTRO = 4800;
  const dart = (k, a) => `<g transform="rotate(${a} 400 230)"><g class="dart d${k}"><path d="M400 230l-12-9v18z" fill="#2b2118"/><rect x="318" y="225" width="72" height="10" rx="5" fill="#2b2118"/><path d="M328 225l-34-20h22l26 20zM328 235l-34 20h22l26-20z" fill="#ffd93d"/></g></g>`;
  const SCENES = {
    klasyk: {                                       // tarcza i trzy rzutki
      art: () => `<svg viewBox="0 0 800 460"><g class="tgt">${[190, 150, 110, 70, 30].map((r, i) => `<circle class="tr" style="animation-delay:${i * 0.09}s" cx="400" cy="230" r="${r}" fill="${i % 2 ? '#fff' : '#ff5a1f'}"/>`).join('')}</g>${dart(1, 18)}${dart(2, 160)}${dart(3, -75)}</svg>`,
      beats: [[750, 0], [1080, 0], [1410, 1]].map(([t, big]) => [t, sc => {
        const c = center(sc.firstChild); burst(c.x, c.y, { n: big ? 40 : 12, power: big ? 620 : 300, colors: ['#ffd93d', '#fff', '#ff9a3d'] }); quake(sc, big ? 18 : 8);
      }])
    },
    skrzynie: {                                     // spadająca skrzynia wybucha złotem
      art: () => `<svg viewBox="0 0 800 460"><g class="rays">${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 400 270)" d="M400 270L350-230h100z" fill="#ffe98a" opacity=".55"/>`).join('')}</g><g class="bigchest"><ellipse cx="400" cy="402" rx="180" ry="20" fill="#000" opacity=".18"/><ellipse class="glow" cx="400" cy="256" rx="122" ry="34" fill="#fff6c2"/><g class="lid"><path d="M262 262q0-104 138-104t138 104z" fill="#c9792f"/><path d="M300 262v-74l26-14v88zM474 262v-88l26 14v74z" fill="#ffc93c"/><rect x="256" y="246" width="288" height="20" rx="8" fill="#ffc93c"/></g><rect x="262" y="262" width="276" height="136" rx="14" fill="#a85a1f"/><path d="M300 262h26v136h-26zM474 262h26v136h-26z" fill="#ffc93c"/><rect x="372" y="256" width="56" height="58" rx="12" fill="#ffe08a"/><circle cx="400" cy="280" r="9" fill="#7a3c10"/><rect x="396" y="282" width="8" height="18" fill="#7a3c10"/></g></svg>`,
      beats: [[520, sc => { quake(sc, 16); const c = center(sc.firstChild); smoke(c.x - 90, c.y + c.h * 0.36, 8, '#fff'); smoke(c.x + 90, c.y + c.h * 0.36, 8, '#fff'); }],
        ...[1300, 1480, 1660, 1840].map(t => [t, sc => { const c = center(sc.firstChild); burst(c.x, c.y, { n: 24, power: 640, up: 520, kinds: ['coin', 'coin', 'star'], colors: GOLD, size: [14, 28], life: [1, 1.8], ring: t === 1300 }); }])]
    },
    piraci: {                                       // statek piratów goni Cię po morzu i strzela z armat
      art: me => `<div class="p-sun"></div><div class="p-cloud a"></div><div class="p-cloud b"></div><div class="p-wave w1"></div><div class="p-ship"><svg viewBox="0 0 420 330"><path d="M205 20v210" stroke="#4a2b14" stroke-width="10"/><g class="flag"><path d="M205 18q32-14 62 0t56-2v42q-30 14-58 0t-60 4z" fill="#2b2118"/><circle cx="262" cy="37" r="10" fill="#fff"/><path d="M256 46h12v7h-12z" fill="#fff"/><circle cx="258" cy="37" r="2.6" fill="#2b2118"/><circle cx="266" cy="37" r="2.6" fill="#2b2118"/></g><g class="sail"><path d="M96 82q110-34 220 0 26 66 0 124-110-30-220 0-26-62 0-124z" fill="#fff3dc"/><path d="M92 112q114-34 230 0v22q-116-32-232 0zM90 162q116-32 232 0l-3 20q-112-30-226 0z" fill="#ff7a00"/></g><path d="M22 214h376q-12 84-76 96H108Q38 302 22 214z" fill="#7a4a21"/><path d="M14 206h392v18H14z" fill="#b9793d"/><path d="M52 250h318M70 276h280" stroke="#5f3817" stroke-width="5"/><g fill="#2b2118"><circle cx="120" cy="262" r="11"/><circle cx="180" cy="262" r="11"/><circle cx="240" cy="262" r="11"/><circle cx="300" cy="262" r="11"/></g></svg><img alt="" class="p-crew c1" src="${Q.skins.src('pirat', true)}"><img alt="" class="p-crew c2" src="${Q.skins.src('pirat', true)}"></div><div class="p-me"><img alt="" src="${Q.skins.src(me, true)}"><i></i></div><div class="p-wave w2"></div><div class="p-wave w3"></div>`,
      beats: [1150, 1500, 1850].map((t, i) => [t, (sc, root) => {
        const s = center(root.querySelector('.p-ship')), m = center(root.querySelector('.p-me')), x = s.x + s.w * 0.4, y = s.y + s.h * 0.28;
        smoke(x, y, 9, '#fff'); quake(root.querySelector('.p-ship'), 8);
        add({ x, y, vx: (m.x - 60 + i * 60 - x) / 0.62, vy: -260, g: 900, kind: 'dot', color: '#2b2118', size: 20, life: 0.7 });
        setTimeout(() => { if (root.isConnected) burst(m.x - 60 + i * 60, m.y + m.h * 0.4, { n: 18, power: 260, up: 420, colors: ['#c4e9f0', '#8fd0de', '#fff'], kinds: ['dot'], ring: false }); }, 620);
      }])
    }
  };
  function intro(mode, me, ms, canSkip) {           // zwraca { done, stop }
    const own = SCENES[mode.id], sc = own || { art: () => '', beats: [[500, e => burstEl(e, { n: 40, power: 600 })]] };
    const timers = [], at = (t, f) => timers.push(setTimeout(() => { if (root.isConnected) f(); }, t));
    const scene = h('div', { class: 'in-scene', 'aria-hidden': 'true' });
    scene.innerHTML = sc.art(me.avatar);            // tylko własne rysunki, bez tekstu od graczy
    if (!own) scene.append(h('div', { class: 'in-icon' }, mode.icon));
    const num = h('div', { class: 'in-num' });
    const root = h('div', { class: 'intro in-' + (own ? mode.id : 'other') }, scene,
      h('div', { class: 'in-title' }, letters(mode.name), h('p', {}, mode.desc || '')), num, canSkip ? h('div', { class: 'in-skip' }, 'Kliknij, żeby pominąć') : null);
    let finish; const done = new Promise(r => { finish = r; });
    const stop = () => { timers.forEach(clearTimeout); root.remove(); };
    const late = INTRO - Math.min(INTRO, ms);       // kto wszedł później, ogląda końcówkę
    if (!calm) sc.beats.forEach(([t, f]) => { if (t > late) at(t - late, () => f(scene, root)); });
    ['3', '2', '1', 'START!'].forEach((n, i) => {
      const t = INTRO - 2150 + i * 480 - late;
      if (t < 0) return;
      at(t, () => {
        root.classList.add('counting'); num.replaceChildren(h('b', { class: i === 3 ? 'go' : '' }, n));
        burst(innerWidth / 2, innerHeight / 2, { n: i === 3 ? 60 : 14, power: i === 3 ? 850 : 380, colors: ['#fff', '#ffd93d', '#ff9a3d'] });
      });
    });
    const leave = () => { root.classList.add('leave'); finish(); setTimeout(stop, 520); };
    at(Math.max(0, INTRO - late - 60), leave);
    if (canSkip) root.onclick = () => { timers.forEach(clearTimeout); root.onclick = null; leave(); };
    document.body.append(root);
    return { done, stop };
  }

  // ---------- ostatnie sekundy ----------
  function lastSeconds(n, host) {
    if (calm) return;
    const e = h('div', { class: 'fx-last' + (n <= 3 ? ' hot' : ''), 'aria-hidden': 'true' }, n);
    host.append(e); setTimeout(() => e.remove(), 900);
    if (n <= 5) flash('tick');
  }

  // ---------- strona: powitanie, tło, kafelki 3D, kliknięcia ----------
  function splash() {
    if (calm || /[?&]pin=/.test(location.search)) return;
    try { if (sessionStorage.getItem('mentix_hi')) return; sessionStorage.setItem('mentix_hi', '1'); } catch (e) { return; }
    const s = h('div', { class: 'splash', 'aria-hidden': 'true' }, letters('MENTIX'), h('div', { class: 'sp-cast' }, Q.shuffle(Q.skins.list.slice()).slice(0, 5).map((a, i) => {
      const e = Q.skins.el(a, '', true); e.style.animationDelay = (0.35 + i * 0.09) + 's'; return e;
    })));
    const bye = () => { if (s.classList.contains('leave')) return; s.classList.add('leave'); setTimeout(() => s.remove(), 480); };
    s.onclick = bye; document.body.append(s);
    setTimeout(() => { if (s.isConnected) burst(innerWidth / 2, innerHeight * 0.42, { n: 50, power: 720, colors: ['#fff', '#ffd93d', '#ffe2c4'] }); }, 620);
    setTimeout(bye, 1900);
  }
  function backdrop() {
    if (calm) return;
    const icons = ['❓', '⭐', '🎯', '💡', '🏆', '✏️', '🎲', '🧩', '🚀', '📚', '⚡', '🎁'];
    document.body.prepend(h('div', { class: 'bg-float', 'aria-hidden': 'true' }, icons.map((c, i) => h('i', {
      style: { left: (i * 8.3 + rnd(0, 5)) + '%', fontSize: rnd(24, 58) + 'px', animationDuration: rnd(18, 34) + 's', animationDelay: -rnd(0, 34) + 's' }
    }, c))));
  }
  if (!calm) {
    let tilted = null;
    document.addEventListener('pointermove', e => {  // kafelek przechyla się za myszką
      if (e.pointerType !== 'mouse' || !e.target.closest) return;
      const t = e.target.closest('.set-card, .card, .tile, .type-tile');
      if (tilted && tilted !== t) { tilted.style.removeProperty('--rx'); tilted.style.removeProperty('--ry'); }
      tilted = t;
      if (!t) return;
      const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      t.style.setProperty('--ry', (x - 0.5) * 14 + 'deg'); t.style.setProperty('--rx', (0.5 - y) * 14 + 'deg');
      t.style.setProperty('--mx', x * 100 + '%'); t.style.setProperty('--my', y * 100 + '%');
    }, { passive: true });
    document.addEventListener('pointerdown', e => {  // fala na klikniętym przycisku
      const b = e.target.closest && e.target.closest('.btn, .side-link, .chip, .q-ans');
      if (!b || b.disabled) return;
      const r = b.getBoundingClientRect(), w = h('span', { class: 'fx-wave', 'aria-hidden': 'true' }, h('i', { style: { left: (e.clientX - r.left) + 'px', top: (e.clientY - r.top) + 'px' } }));
      b.append(w); setTimeout(() => w.remove(), 600);
      if (b.matches('.btn.big')) burst(e.clientX, e.clientY, { n: 10, power: 220, ring: false });
    }, { passive: true });
  }

  Q.fx = { calm, scenes: SCENES, INTRO, GOLD, ORANGE, burst, burstEl, smoke, confetti, fireworks, flyCoins, count, quake, flash, letters, words, flip, trick, intro, lastSeconds, center, anim };
  backdrop(); splash();
})();
