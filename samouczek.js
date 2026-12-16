// MENTIX — samouczki trybów z rywalizacją: pytanie na początku gry, potem 4 animowane plansze.
// Każda scenka to czysta funkcja czasu (t w sekundach), więc zapętla się sama. Liczby w tekstach = CFG w modes/*.js.
(function () {
  'use strict';
  const { h } = Q, art = Q.arena.art, W = 520, H = 250, GY = 208;
  const clamp = Q.arena.clamp, seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1), ease = x => x * x * (3 - 2 * x), move = (t, a, b) => ease(seg(t, a, b));
  const back = x => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2));   // wskakuje z lekkim odbiciem
  const rnd = i => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
  const mix = (a, b, e) => a + (b - a) * e;
  const GOLD = ['#ffd24d', '#ffb400', '#fff3b0'], ICE = ['#ffffff', '#dff5ff', '#9edcf7'], STONE = ['#c9b79a', '#a8946e', '#8a7a5c'], FIRE = ['#ffd93d', '#ff9a3d', '#ff5a1f', '#2b2118'];
  const RED = '#d81e2c', GREEN = '#22a35a', INK = '#2b2118';

  // ====== klocki, z których składają się scenki ======
  function kit(g, me) {
    const foes = ['pingwin', 'panda', 'krolik', 'robot'].filter(a => a !== String(me).split('.')[0]);
    const k = {
      g, me, foe: foes[0], foe2: foes[1], foe3: foes[2],
      fill(...stops) { const s = g.createLinearGradient(0, 0, 0, H); stops.forEach((c, i) => s.addColorStop(i / Math.max(1, stops.length - 1), c)); g.fillStyle = s; g.fillRect(-20, -20, W + 40, H + 40); },
      ground(c, y) { g.fillStyle = c; g.fillRect(-20, y || GY, W + 40, H); },
      box(x, y, w, hh, r, c, line, lw) { g.beginPath(); g.roundRect(x, y, w, hh, r); g.fillStyle = c; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = lw || 3; g.stroke(); } },
      text(s, x, y, size, color, edge) { g.font = '900 ' + size + 'px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (edge) { g.lineWidth = size * 0.3; g.strokeStyle = edge; g.strokeText(s, x, y); } g.fillStyle = color || INK; g.fillText(s, x, y); },
      emoji(s, x, y, size, color, rot, z) { if (z === 0) return; g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(z || 1, z || 1); g.font = '700 ' + size + 'px "Noto Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color || INK; g.fillText(s.replace(/\uFE0F/g, '') + '\uFE0E', 0, 0); g.restore(); },
      // postać: y to podłoga pod nogami
      man(a, x, y, s, o) {
        o = o || {};
        const img = Q.skins.image(a), b = o.still || Q.fx.calm ? 0 : Math.sin(performance.now() / 160 + x * 0.02), q = o.squash || 0;
        if (!o.air) { g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x, y, s * 0.36, s * 0.09, 0, 0, 7); g.fill(); }
        if (img.complete && img.naturalWidth) { g.save(); g.translate(x, y - (o.up || 0)); g.rotate((o.tilt || 0) + b * 0.03); g.scale((o.flip ? -1 : 1) * (1 + q * 0.3), 1 - q * 0.3 + b * 0.02); g.drawImage(img, -s / 2, -s * 0.95, s, s); g.restore(); }
        if (o.name) k.text(o.name, x, y + 17, 16, '#fff', INK);
        if (o.ice) { const z = s * 1.12; g.globalAlpha = o.ice; k.box(x - z / 2, y - z, z, z, 12, 'rgba(143,214,245,.62)', '#fff', 4); g.lineWidth = 6; g.beginPath(); g.moveTo(x - z * 0.32, y - z * 0.6); g.lineTo(x - z * 0.1, y - z * 0.84); g.stroke(); g.globalAlpha = 1; }
      },
      boom(x, y, dt, n, colors, v) {                   // wybuch, który zaczął się dt sekund temu
        if (dt <= 0 || dt >= 1 || Q.fx.calm) return;
        g.globalAlpha = 1 - dt; g.strokeStyle = colors[0]; g.lineWidth = 9 * (1 - dt); g.beginPath(); g.arc(x, y, v * 0.4 * Math.sqrt(dt), 0, 7); g.stroke();
        for (let i = 0; i < n; i++) { const a = rnd(i + 1) * 6.283, q = (0.3 + rnd(i + 50) * 0.7) * v; g.fillStyle = colors[i % colors.length]; g.beginPath(); g.arc(x + Math.cos(a) * q * dt, y + Math.sin(a) * q * dt - v * 0.3 * dt + 260 * dt * dt, 2.5 + rnd(i + 99) * 5, 0, 7); g.fill(); }
        g.globalAlpha = 1;
      },
      pop(s, x, y, dt, color) { if (dt <= 0 || dt > 1.5) return; g.globalAlpha = Math.min(1, (1.5 - dt) * 3); k.text(s, x, y - dt * 24, 28 * back(Math.min(1, dt * 4)) + 1, color || '#ffd93d', INK); g.globalAlpha = 1; },
      finger(x, y, press) { const d = press ? 4 : 0; if (press) { g.strokeStyle = 'rgba(255,122,0,.75)'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 17, 0, 7); g.stroke(); } k.emoji('👆', x + 4, y + 25 + d, 36, INK); },
      coin(x, y, r) { g.fillStyle = '#e69a12'; g.beginPath(); g.ellipse(x, y + r * 0.2, r, r, 0, 0, 7); g.fill(); g.fillStyle = '#ffd24d'; g.beginPath(); g.ellipse(x, y, r, r, 0, 0, 7); g.fill(); g.fillStyle = '#e69a12'; g.fillRect(x - r * 0.14, y - r * 0.5, r * 0.28, r); },
      card(x, y, w, hh, ic, name, on, z) {              // karta wyboru jak w grze
        if (z === 0) return; g.save(); g.translate(x + w / 2, y + hh / 2); g.scale(z || 1, z || 1); g.translate(-w / 2, -hh / 2);
        k.box(0, 5, w, hh, 14, '#c85a00'); k.box(0, 0, w, hh, 14, on ? '#ffe98a' : '#fff', '#ff7a00', 4); k.emoji(ic, w / 2, hh * 0.4, hh * 0.42, '#ff7a00'); k.text(name, w / 2, hh * 0.8, 15); g.restore();
      },
      ball(x, y, r) { g.fillStyle = '#fff'; g.strokeStyle = '#9edcf7'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); },
      // pytanie po lewej: palec wybiera dobrą odpowiedź w 1,1 s
      quiz(t) {
        const z = back(seg(t, 0, 0.35)); if (!z) return;
        g.save(); g.translate(122, 118); g.scale(z, z); g.translate(-122, -118);
        k.box(22, 42, 200, 152, 18, '#fff8f1', '#f2d9c0', 4); k.box(36, 54, 172, 40, 10, '#fff', '#f2d9c0', 3); k.text('2 + 2 = ?', 122, 75, 21);
        [['3', '#ff7a00'], ['4', '#2f80ed'], ['5', '#22a35a'], ['6', '#9b51e0']].forEach(([s, c], i) => {
          const ok = i === 1 && t > 1.1, x = 36 + (i % 2) * 89, y = 104 + (i >> 1) * 42, d = i === 1 && t > 1.05 && t < 1.2 ? 3 : 0;
          g.globalAlpha = t > 1.1 && i !== 1 ? 0.35 : 1; k.box(x, y + d, 83, 35, 9, ok ? GREEN : c); k.text(s, x + 41, y + 18 + d, 19, '#fff'); g.globalAlpha = 1;
          if (ok) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 57, y + 18); g.lineTo(x + 63, y + 25); g.lineTo(x + 74, y + 11); g.stroke(); g.lineCap = 'butt'; }
        });
        k.boom(166, 122, t - 1.1, 16, [GREEN, '#ffd93d'], 130); g.restore();
        if (t < 2) { const e = move(t, 0.35, 1); k.finger(mix(250, 170, e), mix(214, 126, e), t > 1.05 && t < 1.35); }
      }
    };
    return k;
  }
  const arc = (x1, y1, x2, y2, e, up) => [mix(x1, x2, e), mix(y1, y2, e) - Math.sin(e * 3.1416) * up];

  // ====== tła i przedmioty trybów ======
  const snow = (k, t) => { k.fill('#8ccdf2', '#e4f5ff', '#fff'); k.ground('#fff'); k.g.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { k.g.beginPath(); k.g.arc(rnd(i) * W + Math.sin(t + i) * 8, (rnd(i + 40) * H + performance.now() / 1000 * (25 + rnd(i + 9) * 30)) % H, 2 + rnd(i + 70) * 2.5, 0, 7); k.g.fill(); } };
  const igloo = (k, x, y, s, z) => { const g = k.g; if (!z) return; g.save(); g.translate(x, y); g.scale(z, z); g.fillStyle = 'rgba(244,252,255,.82)'; g.strokeStyle = '#7cc9ee'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, s, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 2.5; [0.35, 0.68].forEach(u => { const w = Math.sqrt(1 - u * u) * s; g.beginPath(); g.moveTo(-w, -u * s); g.lineTo(w, -u * s); g.stroke(); }); g.restore(); };
  const space = (k, t) => { k.fill('#1b1147', '#40218c'); k.g.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const s = 0.5 + rnd(i + 7) * 2; k.g.globalAlpha = 0.3 + s * 0.25; k.g.fillRect(W - (rnd(i) * W + performance.now() / 1000 * s * 60) % (W + 10), rnd(i + 30) * H, s * 5, s); } k.g.globalAlpha = 1; };
  const ship = (k, a, x, y, s, o) => { o = o || {}; const g = k.g, img = Q.skins.image(a); g.save(); g.translate(x, y + (Q.fx.calm ? 0 : Math.sin(performance.now() / 250 + y) * 2)); g.rotate(o.rot || 0); g.scale(o.z == null ? 1 : o.z, o.z == null ? 1 : o.z); art.rocket(g, s, (o.fire || 0.35) + Math.random() * 0.14); g.fillStyle = '#9edcf7'; g.beginPath(); g.arc(s * 0.12, 0, s * 0.5, 0, 7); g.fill(); if (img.complete && img.naturalWidth) g.drawImage(img, s * 0.12 - s * 0.45, -s * 0.45, s * 0.9, s * 0.9); g.restore(); if (o.shield) { g.strokeStyle = '#9edcf7'; g.fillStyle = 'rgba(158,220,247,.22)'; g.lineWidth = 4; g.beginPath(); g.ellipse(x + s * 0.1, y, s * 1.35, s * 0.85, 0, 0, 7); g.fill(); g.stroke(); } if (o.name) k.text(o.name, x, y + s * 0.82, 15, '#fff', '#1b1147'); };
  const rays = k => { k.fill('#ffe9d2', '#ffd9b3'); const g = k.g; g.fillStyle = 'rgba(255,200,143,.5)'; for (let i = 0; i < 8; i++) { const a = i * 0.785 + performance.now() / 9000; g.beginPath(); g.moveTo(W / 2, H / 2); g.arc(W / 2, H / 2, 400, a, a + 0.39); g.fill(); } };
  const bomb = (k, x, y, s, hot, rot) => { k.g.save(); k.g.translate(x, y); k.g.rotate(rot || 0); const p = 1 + Math.sin(performance.now() / (hot ? 50 : 140)) * 0.07; k.g.scale(p, p); art.bomb(k.g, s, hot, performance.now() / 1000); k.g.restore(); };
  const dusk = k => { k.fill('#ffb861', '#fff0d6'); const g = k.g; g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(440, 52, 28, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.65)'; for (let i = 0; i < 2; i++) { const x = (performance.now() / 1000 * (8 + i * 5) + i * 280) % 640 - 60, y = 38 + i * 36; g.beginPath(); g.ellipse(x, y, 40, 9, 0, 0, 7); g.ellipse(x + 9, y - 8, 20, 12, 0, 0, 7); g.fill(); } k.ground('#8fae5d', GY); };
  const tower = (k, x, n, hue, w) => { const g = k.g, f = 25; w = w || 74; for (let i = 0; i < n; i++) { const p = Math.min(1, n - i), y = GY - (i + p) * f; g.fillStyle = 'hsl(' + hue + ',60%,' + (i % 2 ? 58 : 47) + '%)'; g.fillRect(x - w / 2, y, w, f * p + 0.5); if (p > 0.9) { g.fillStyle = '#3b2a1c'; g.fillRect(x - w * 0.28, y + 7, 10, 12); g.fillRect(x + w * 0.28 - 10, y + 7, 10, 12); } } return GY - n * f; };
  const rock = (k, x, y, r, rot) => { const g = k.g; g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#6f6250'; g.beginPath(); g.moveTo(-r, -r * 0.5); g.lineTo(-r * 0.2, -r); g.lineTo(r, -r * 0.5); g.lineTo(r, r * 0.6); g.lineTo(0, r); g.lineTo(-r, r * 0.6); g.fill(); g.fillStyle = '#958670'; g.beginPath(); g.arc(-r * 0.25, -r * 0.3, r * 0.35, 0, 7); g.fill(); g.restore(); };
  const T = 38, tile = (k, x, y, n, a) => { const z = (T - 3) * (a == null ? 1 : a <= 0 ? 0 : back(a)); if (z <= 0) return; k.box(x + T / 2 - z / 2, y + T / 2 - z / 2, z, z, 8, n ? art.col(n) : '#f1e2cd'); };
  const star = (k, x, y, r) => { const g = k.g; g.save(); g.translate(x, y); g.rotate(Math.sin(performance.now() / 400) * 0.3); g.fillStyle = '#ffb400'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.45 : r, u = i * 0.6283 - 1.571; g.lineTo(Math.cos(u) * q, Math.sin(u) * q); } g.closePath(); g.stroke(); g.fill(); g.restore(); };
  const ghost = (k, x, y, t) => { k.g.strokeStyle = art.col(1, 38); k.g.lineWidth = 2.5 + Math.sin(t * 6); k.g.setLineDash([6, 5]); k.g.lineDashOffset = -t * 25; k.g.beginPath(); k.g.roundRect(x + 4, y + 4, T - 8, T - 8, 7); k.g.stroke(); k.g.setLineDash([]); };
  const grid = (k, f) => { k.fill('#fff6ea', '#fff6ea'); for (let y = 0; y < 6; y++) for (let x = 0; x < 13; x++) f(x, y, 13 + x * T, 11 + y * T); };
  const night = k => { k.fill('#1d1640', '#4a3a86', '#8a5f8f'); const g = k.g; g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) { g.globalAlpha = 0.5 + Math.sin(performance.now() / 500 + i) * 0.4; g.fillRect(rnd(i) * W, rnd(i + 20) * 110, 2.5, 2.5); } g.globalAlpha = 1; g.strokeStyle = '#fff0bd'; g.lineWidth = 9; g.beginPath(); g.arc(470, 40, 17, 1, 4.4); g.stroke(); g.fillStyle = '#c99a6b'; g.beginPath(); g.moveTo(-20, 150); g.quadraticCurveTo(140, 110, 270, 145); g.quadraticCurveTo(400, 110, W + 20, 150); g.lineTo(W + 20, H + 20); g.lineTo(-20, H + 20); g.fill(); };
  const bars = (k, x, y, w, hh) => { const g = k.g; g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(x - w / 2, y - hh, w, hh); for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(x - w / 2 + i * w / 5, y - hh); g.lineTo(x - w / 2 + i * w / 5, y); g.stroke(); } };
  const thief = (k, x, y, s, o) => { k.man(k.me, x, y, s, o); k.g.fillStyle = INK; k.g.fillRect(x - s * 0.4, y - (o && o.up || 0) - s * 0.6, s * 0.8, s * 0.14); };

  // ====== plansze ======
  const L = {
    sniezki: [
      { title: '❄️ Odpowiedz i rzucaj', dur: 4.2, text: 'Za dobrą odpowiedź dostajesz 100 punktów i możesz rzucić śnieżką w rywala.',
        draw(k, t) { snow(k, t); k.quiz(t); const e = seg(t, 2, 2.6), hit = t - 2.6; k.man(k.me, 290, GY, 72, { name: 'Ty', tilt: t > 1.85 && t < 2.2 ? 0.25 : 0 }); k.man(k.foe, 450, GY, 72, { name: 'Rywal', tilt: hit > 0 && hit < 0.3 ? 0.3 : 0 }); k.pop('+100', 290, 110, t - 1.3, '#ffd93d'); if (t > 1.4 && e < 1) { const p = arc(308, 165, 450, 165, e, 60); k.ball(p[0], p[1], 13 * back(seg(t, 1.4, 1.8))); } k.boom(450, 165, hit, 34, ICE, 240); k.pop('TRAF!', 440, 110, hit, '#9edcf7'); } },
      { title: '🎯 Celuj dobrze', dur: 4.6, text: 'Rywal ucieka na boki. Rzuć, gdy jest na środku celownika. Im celniej, tym więcej punktów mu zabierasz!',
        draw(k, t) { const g = k.g, X = t < 2.95 ? 260 + Math.sin((2.95 - t) * 2.6) * 170 : 260, hit = t - 2.95; snow(k, t); k.man(k.foe, X, 150, 88, { ice: seg(hit, 0, 0.2) }); g.save(); g.translate(260, 110); g.rotate(t * 0.8); g.strokeStyle = RED; g.lineWidth = 6; g.setLineDash([15, 10]); g.beginPath(); g.arc(0, 0, 56, 0, 7); g.stroke(); g.restore(); const e = seg(t, 2.6, 2.95); if (e < 1) k.ball(260, mix(228, 112, e), mix(27, 13, e)); k.finger(350, 190, t > 2.5 && t < 2.85); k.boom(260, 110, hit, 46, ICE, 300); k.pop('IDEALNIE!', 260, 75, hit, '#8ff0b4'); } },
      { title: '🧊 Zamrożenie', dur: 4.4, text: 'Trafiony zamarza na kilka sekund. Jeśli to Ty, klikaj szybko, żeby rozbić lód!',
        draw(k, t) { const g = k.g, e = seg(t, 0.3, 0.8), hit = t - 0.8, out = t - 3.3, tap = t > 1.3 && out < 0; snow(k, t); if (e < 1) { const p = arc(-20, 120, 260, 130, e, 40); k.ball(p[0], p[1], 17); } const sh = tap && !Q.fx.calm ? Math.sin(t * 50) * 4 : 0; k.man(k.me, 260 + sh, GY, 118, { still: hit > 0 && out < 0, ice: out < 0 ? seg(hit, 0, 0.25) : 0, up: out > 0 ? Math.abs(Math.sin(out * 6)) * 26 : 0 }); if (tap) { g.strokeStyle = '#fff'; g.lineWidth = 3; const n = Math.floor((t - 1.3) * 5); for (let i = 0; i < n; i++) { const a = rnd(i + 3) * 6.28; g.beginPath(); g.moveTo(260 + sh, 145); g.lineTo(260 + sh + Math.cos(a) * 32, 145 + Math.sin(a) * 30); g.lineTo(260 + sh + Math.cos(a + 0.3) * 60, 145 + Math.sin(a + 0.3) * 56); g.stroke(); } k.finger(330, 150, Math.sin(t * 22) > 0); k.box(180, 26, 160, 15, 8, '#e3eef4'); k.box(180, 26, 160 * (1 - seg(t, 1.3, 3.3)) + 8, 15, 8, '#ff7a00'); } k.boom(260, 145, hit, 30, ICE, 250); k.boom(260, 145, out, 60, ICE, 400); k.pop('Wolność!', 260, 70, out, '#8ff0b4'); } },
      { title: '🏔️ Igloo i lawina', dur: 6, text: 'Igloo zatrzymuje cudzą śnieżkę. A co 3 dobre odpowiedzi możesz zrzucić lawinę na 3 rywali naraz!',
        draw(k, t) { snow(k, t); if (t < 2.8) { const e = seg(t, 1, 1.6); k.man(k.me, 200, GY, 80, { name: 'Ty' }); igloo(k, 200, GY, 76, t < 1.9 ? back(seg(t, 0.2, 0.7)) : 1 - seg(t, 1.9, 2.2)); k.man(k.foe, 440, GY, 74, { flip: 1 }); if (t > 0.8 && e < 1) { const p = arc(425, 160, 266, 160, e, 50); k.ball(p[0], p[1], 14); } k.boom(264, 160, t - 1.6, 34, ICE, 220); k.pop('Obrona!', 200, 100, t - 1.6, '#9edcf7'); return; }
          const q = t - 2.8; [k.foe, k.foe2, k.foe3].forEach((a, i) => k.man(a, 130 + i * 130, GY, 78, { ice: seg(q, 1.1 + i * 0.15, 1.3 + i * 0.15) })); for (let i = 0; i < 24; i++) { const s = (q - rnd(i) * 0.9) * 1.5; if (s > 0 && s < 1) k.ball(60 + rnd(i + 20) * 400, -30 + s * s * 230, 10 + rnd(i + 5) * 16); } [0, 1, 2].forEach(i => k.boom(130 + i * 130, 160, q - 1.1 - i * 0.15, 24, ICE, 240)); k.pop('LAWINA!', 260, 80, q - 0.3, '#9edcf7'); } }
    ],
    rakiety: [
      { title: '🚀 Odpowiadaj szybko', dur: 4.4, text: 'Dobra odpowiedź pcha Twoją rakietę do przodu. Im szybciej odpowiesz, tym dalej polecisz: od 100 do 200 km!',
        draw(k, t) { space(k, t); k.quiz(t); const e = move(t, 1.3, 2.6); ship(k, k.me, mix(285, 440, e), 110, 32, { fire: e > 0 && e < 1 ? 1.1 : 0.3, name: 'Ty' }); ship(k, k.foe, 320, 190, 25, {}); k.pop('+195 km', 400, 70, t - 1.5, '#8ff0b4'); } },
      { title: '🎰 Losuj niespodziankę', dur: 4.6, text: 'Po każdej dobrej odpowiedzi maszyna losuje Ci przedmiot. Im dalej z tyłu jesteś, tym mocniejsze dostajesz!',
        draw(k, t) { const g = k.g, I = ['🚀', '🛡️', '☄️', '🌀', '🛸', '🔀'], N = ['Turbo', 'Tarcza', 'Meteor', 'Czarna dziura', 'UFO', 'Zamiana']; space(k, t); const off = (1 - Math.pow(1 - seg(t, 0.4, 2.6), 3)) * 14, done = t - 2.6; k.box(200, 42, 120, 120, 24, '#f4f1ff', '#8f76ff', 6); g.save(); g.beginPath(); g.roundRect(204, 46, 112, 112, 20); g.clip(); for (let i = Math.floor(off); i < off + 1.2; i++) k.emoji(I[i % 6], 260, 102 + (i - off) * 110, 66, '#5b3fd6', 0, done > 0 ? 1 + Math.sin(Math.min(1, done * 3) * 3.14) * 0.25 : 1); g.restore(); k.boom(260, 102, done, 40, ['#8f76ff', '#ffd93d', '#fff'], 300); if (done > 0) k.text(N[14 % 6], 260, 192, 28 * back(seg(done, 0, 0.3)) + 1, '#ffd93d', '#1b1147'); } },
      { title: '☄️ Atakuj rywali', dur: 8.4, text: 'Meteor i czarna dziura cofają rywali, UFO kradnie paliwo liderowi, a zamiana przenosi Cię na miejsce rakiety przed Tobą.',
        draw(k, t) { const g = k.g, s = Math.floor(t / 2.1), q = t - s * 2.1, hit = q - 0.8; space(k, t); let mx = 130, fx = 370, rot = 0, z = 1; const my = 165, fy = 105;
          if (s === 0) fx -= move(hit, 0, 0.6) * 90; if (s === 1) { rot = seg(q, 0.5, 1.4) * 12.5; z = 1 - Math.sin(seg(q, 0.5, 1.4) * 3.14) * 0.6; fx -= move(q, 0.9, 1.5) * 90; } if (s === 2) { mx += move(q, 1.1, 1.7) * 70; fx -= move(q, 0.8, 1.4) * 50; } if (s === 3) { const e = move(q, 0.6, 1.2); mx += e * 240; fx -= e * 240; }
          if (s === 1) { g.save(); g.translate(370, fy); g.rotate(-t * 6); const r = 62 * Math.sin(seg(q, 0.1, 1.7) * 3.14); for (let i = 0; i < 4; i++) { g.rotate(1.571); g.strokeStyle = ['#8f76ff', '#c9bcff'][i % 2]; g.lineWidth = 7; g.beginPath(); g.arc(r * 0.35, 0, r * 0.7, 0, 2.4); g.stroke(); } g.restore(); }
          ship(k, k.foe, fx, fy, 34, { rot, z }); ship(k, k.me, mx, my, 34, { name: 'Ty', fire: s > 1 && q > 0.6 ? 1 : 0.35 });
          if (s === 0 && hit < 0) { const e = seg(q, 0.1, 0.8); rock(k, mix(540, 370, e), mix(-30, fy, e), 24, t * 7); } if (s === 0) { k.boom(370, fy, hit, 40, FIRE, 320); k.pop('-12%', 370, fy - 20, hit, '#ff8a8a'); }
          if (s === 2) { const e = move(q, 0, 0.5), u = move(q, 1.5, 2); k.emoji('🛸', 350, mix(-30, 40, e) - u * 90, 48, '#b9f0c8'); if (q > 0.5 && q < 1.5) { g.fillStyle = 'rgba(185,240,200,.35)'; g.beginPath(); g.moveTo(338, 60); g.lineTo(362, 60); g.lineTo(400, 140); g.lineTo(300, 140); g.fill(); } k.pop('+140 km', mx, my - 45, q - 1.1, '#8ff0b4'); }
          k.text(['Meteor', 'Czarna dziura', 'UFO', 'Zamiana'][s], 260, 226, 22, '#ffd93d', '#1b1147'); } },
      { title: '🛡️ Broń się tarczą', dur: 3.6, text: 'Wylosowana tarcza odbija następny atak. Możesz mieć dwie. Kto poleci najdalej, wygrywa!',
        draw(k, t) { space(k, t); const hit = t - 1.6, e = seg(t, 0.7, 1.6), u = seg(hit, 0, 0.9); ship(k, k.me, 220, 135, 48, { shield: t > 0.4 && hit < 0.15, name: 'Ty' }); if (u < 1) rock(k, hit < 0 ? mix(560, 290, e) : mix(290, 520, u), hit < 0 ? mix(-30, 105, e) : mix(105, -60, u), 26, t * 7 * (hit < 0 ? 1 : -2)); k.boom(285, 110, hit, 44, ['#9edcf7', '#fff', '#ffd93d'], 320); k.pop('ODBITE!', 220, 70, hit, '#9edcf7'); } }
    ],
    bomba: [
      { title: '💣 Masz bombę?', dur: 4.4, text: 'Bomba ląduje u losowej osoby i tyka. Gdy ją masz, odpowiedz dobrze, żeby móc się jej pozbyć!',
        draw(k, t) { rays(k); const e = seg(t, 0.1, 0.6); k.quiz(Math.max(0, t - 0.8)); k.man(k.me, 380, GY, 100, { name: 'Ty', squash: t > 0.6 && t < 0.8 ? 0.6 : 0 }); bomb(k, 380, mix(-60, 92, e * e), 27, t > 1.6); if (t > 0.8) { k.text('TIK', 305, 70 + Math.sin(t * 9) * 4, 22, '#e85d00'); k.text('TAK', 455, 70 - Math.sin(t * 9) * 4, 22, '#e85d00'); } k.pop('+100', 380, 60, t - 2.1, '#ffd93d'); } },
      { title: '🤾 Podaj ją dalej', dur: 5, text: 'Wybierz, komu podać bombę. Nikt nie wie, kiedy wybuchnie! Kto ją wtedy trzyma, traci 30% punktów, a reszta dostaje po 40.',
        draw(k, t) { rays(k); const e = seg(t, 0.9, 1.5), bum = t - 2.9, sh = bum > 0 && bum < 0.4 && !Q.fx.calm ? Math.sin(t * 90) * 8 * (1 - bum * 2.5) : 0; k.g.save(); k.g.translate(sh, 0); k.man(k.me, 120, GY, 92, { name: 'Ty', up: bum > 0 ? Math.abs(Math.sin(bum * 5)) * 20 : 0 }); k.man(k.foe, 390, GY, 92, { name: 'Rywal', tilt: bum > 0 ? Math.sin(bum * 12) * 0.2 * (1 - seg(bum, 0, 1)) : 0 }); if (bum > 0) { k.g.globalAlpha = 0.5 * (1 - seg(bum, 1.2, 2)); k.g.fillStyle = INK; k.g.beginPath(); k.g.arc(390, 162, 42, 0, 7); k.g.fill(); k.g.globalAlpha = 1; } if (bum < 0) { const p = arc(120, 96, 390, 96, e, 70); bomb(k, p[0], p[1], 25, t > 2, e * 9.42); } k.boom(390, 110, bum, 90, FIRE, 480); k.pop('-30%', 390, 100, bum - 0.2, '#ff8a8a'); k.pop('+40', 120, 90, bum - 0.2, '#ffd93d'); if (bum > 0 && bum < 1.1) k.text('BUM!', 255, 80, 54 * back(seg(bum, 0, 0.25)) + 1, '#ff5a1f', '#fff'); k.g.restore(); } },
      { title: '🃏 Nie masz bomby?', dur: 4.8, text: 'Wtedy dobra odpowiedź daje wybór: więcej punktów, rękawice do obrony albo nożyczki, które skracają lont cudzej bomby.',
        draw(k, t) { rays(k); const s = Math.min(2, Math.floor(Math.max(0, t - 0.9) / 1.3)), q = t - 0.9 - s * 1.3, on = t > 0.9; [['💰', 'Punkty'], ['🧤', 'Rękawice'], ['✂️', 'Skróć lont']].forEach((c, i) => { const z = back(seg(t, i * 0.12, 0.4 + i * 0.12)); k.card(38 + i * 154, 58 - (on && i === s ? 10 : 0), 136, 118, c[0], c[1], on && i === s, z); }); if (on) { const p = 106 + s * 154, o = 106 + Math.max(0, s - 1) * 154; k.finger(s ? mix(o, p, move(q, 0, 0.3)) : p, 168, q > 0.3 && q < 0.6); k.boom(p, 100, q - 0.35, 22, GOLD, 200); } } },
      { title: '🧤 Rękawice i lont', dur: 5.8, text: 'W rękawicach odbijasz bombę z powrotem do tego, kto Ci ją podał. A skrócony lont to szybszy wybuch u rywala!',
        draw(k, t) { rays(k); if (t < 2.9) { const e = t < 1.2 ? seg(t, 0.5, 1.2) : 1 - seg(t, 1.2, 1.9); k.man(k.me, 120, GY, 92, { name: 'Ty', squash: t > 1.15 && t < 1.35 ? 0.4 : 0 }); k.man(k.foe, 390, GY, 92, { name: 'Rywal' }); k.emoji('🧤', 178, 150, 44, RED, 0, 1 + Math.sin(seg(t, 1.1, 1.5) * 3.14) * 0.5); const p = arc(390, 96, 175, 120, e, 50); bomb(k, p[0], p[1], 24, t > 1.9, e * 9.42); k.boom(176, 125, t - 1.2, 34, GOLD, 240); k.pop('ODBITE!', 150, 100, t - 1.2, '#ffd93d'); return; }
          const q = t - 2.9, bum = q - 1.7; k.man(k.foe2, 260, GY, 96, { name: 'Rywal' }); if (bum < 0) bomb(k, 260, 92, 28, q > 0.8); k.emoji('✂️', mix(430, 318, move(q, 0.1, 0.6)), 56, 46, INK, Math.sin(q * 20) * 0.15 * (q > 0.5 && q < 0.9 ? 1 : 0)); k.boom(285, 50, q - 0.75, 18, GOLD, 160); k.pop('Ciach!', 350, 90, q - 0.75, '#ffd93d'); k.boom(260, 100, bum, 80, FIRE, 440); } }
    ],
    wieze: [
      { title: '🏰 Buduj najwyżej', dur: 4.2, text: 'Za każdą dobrą odpowiedź wykonujesz jeden ruch. Wygrywa najwyższa wieża na koniec gry!',
        draw(k, t) { dusk(k); k.quiz(t); const e = seg(t, 1.5, 2), n = 2 + (t > 2 ? 2 : 0), top = tower(k, 390, n, 24, 84); if (t > 1.3 && t <= 2) { k.g.save(); k.g.translate(0, mix(-60, top - 50, e * e)); k.box(348, 0, 84, 50, 4, '#ff9a3d', '#b84a00', 3); k.g.restore(); } k.man(k.me, 390, top - (t > 1.3 && t <= 2 ? 50 * 0 : 0), 62, { air: 1, up: t > 1.6 && t < 2.1 ? Math.sin(seg(t, 1.6, 2.1) * 3.14) * 70 : 0 }); k.boom(390, top + 30, t - 2, 30, STONE, 240); k.pop('+2 piętra', 390, 90, t - 2, '#ffd93d'); } },
      { title: '🧱 Upuść klocek równo', dur: 4, text: 'Klocek buja się nad wieżą. Puść go, gdy jest dokładnie nad nią: ideał to +3 piętra, a krzywo tylko +1.',
        draw(k, t) { dusk(k); const g = k.g, drop = 2.4, e = seg(t, drop, drop + 0.35), X = 260 + (t < drop ? Math.sin((drop - t) * 3.1) * 150 : 0), hit = t - drop - 0.35; g.fillStyle = '#8a5a2b'; g.fillRect(70, 22, 380, 7); if (e === 0) { g.strokeStyle = '#8a5a2b'; g.lineWidth = 3; g.beginPath(); g.moveTo(X, 26); g.lineTo(X, 48); g.stroke(); } const b = (x, y, c) => { k.box(x - 55, y, 110, 34, 5, c, '#b84a00', 3); g.fillStyle = '#4a2b14'; [-30, 0, 30].forEach(d => g.fillRect(x + d - 7, y + 9, 14, 17)); }; b(260, 174, '#e8701a'); b(260, 140, '#e8701a'); b(X, mix(48, 106, e * e), '#ff9a3d'); if (t < drop) { g.setLineDash([6, 6]); g.strokeStyle = 'rgba(43,33,24,.35)'; g.lineWidth = 3; g.strokeRect(205, 106, 110, 34); g.setLineDash([]); } k.finger(400, 150, t > drop - 0.1 && t < drop + 0.3); k.boom(260, 135, hit, 44, GOLD, 300); k.pop('IDEALNIE! +3', 260, 80, hit, '#8ff0b4'); } },
      { title: '💥 Strzelaj katapultą', dur: 4.8, text: 'Zatrzymaj wskazówkę na zielonym polu. Celny kamień burzy rywalowi do 3 pięter, a Ty dostajesz 1 piętro z gruzu.',
        draw(k, t) { dusk(k); const g = k.g, fire = 2.3, e = seg(t, fire + 0.15, fire + 0.85), hit = t - fire - 0.85, N = t < fire ? 330 + Math.sin((fire - t) * 3.2) * 100 * (fire - t > 0.05 ? 1 : 0) : 330; k.box(150, 18, 220, 24, 12, '#f2b2a0'); g.fillStyle = '#ffd93d'; g.fillRect(290, 18, 64, 24); g.fillStyle = GREEN; g.fillRect(312, 18, 26, 24); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(150, 18, 220, 24, 12); g.stroke(); g.fillStyle = INK; g.fillRect(clamp(N, 156, 364) - 3, 13, 6, 34);
          g.save(); g.translate(120, GY); g.rotate(mix(-0.9, 0.6, seg(t, fire, fire + 0.15))); g.fillStyle = '#8a5a2b'; g.fillRect(-6, -80, 12, 80); g.fillStyle = '#5f3817'; g.beginPath(); g.arc(0, -80, 19, 0, 3.1416); g.fill(); if (t < fire + 0.15) rock(k, 0, -90, 13, 0); g.restore(); k.man(k.me, 50, GY, 62, { name: 'Ty' }); const top = tower(k, 410, mix(4, 1, move(hit, 0, 0.35)), 280); k.man(k.foe, 410, top, 56, { air: 1, tilt: hit > 0 && hit < 1 ? Math.sin(hit * 14) * 0.25 : 0 }); if (e > 0 && e < 1) { const p = arc(166, 145, 400, 140, e, 60); rock(k, p[0], p[1], 14, t * 9); } k.boom(400, 145, hit, 60, STONE, 380); k.pop('-3', 410, 110, hit, '#ff8a8a'); k.pop('+1', 60, 120, hit - 0.3, '#ffd93d'); } },
      { title: '🛡️ Postaw mur', dur: 3.6, text: 'Mur zatrzymuje jeden kamień. Możesz mieć dwa mury naraz, więc broń się, gdy prowadzisz!',
        draw(k, t) { dusk(k); const g = k.g, hit = t - 1.8, e = seg(t, 0.9, 1.8), top = tower(k, 240, 4, 24); k.man(k.me, 240, top, 60, { air: 1 }); const w = back(seg(t, 0.2, 0.7)) * (1 - seg(hit, 0, 0.25)) * 66; if (w > 1) { g.fillStyle = '#a8946e'; g.fillRect(178, GY - w, 124, w); g.fillStyle = '#8a7a5c'; for (let i = 0; i < 5; i++) g.fillRect(178 + i * 27, GY - w - 11, 16, 12); g.strokeStyle = 'rgba(60,45,25,.3)'; g.lineWidth = 2; for (let y = 16; y < w; y += 16) { g.beginPath(); g.moveTo(178, GY - y); g.lineTo(302, GY - y); g.stroke(); } } if (e < 1 && e > 0) { const p = arc(540, 60, 305, 170, e, 40); rock(k, p[0], p[1], 17, -t * 9); } k.boom(302, 175, hit, 50, STONE, 320); k.pop('Wieża cała!', 240, 60, hit, '#8ff0b4'); } }
    ],
    kolory: [
      { title: '🎨 Zdobądź farbę', dur: 4.2, text: 'Dobra odpowiedź daje Ci farbę na 4 pola. Odpowiesz w 5 sekund? Dostajesz jedno pole więcej!',
        draw(k, t) { k.fill('#fff6ea', '#ffe8cf'); k.quiz(t); k.man(k.me, 400, GY, 74, { name: 'Ty' }); for (let i = 0; i < 5; i++) { const e = seg(t, 1.2 + i * 0.12, 1.6 + i * 0.12), p = arc(180, 125, 300 + i * 48, 78 + (i % 2) * 10, e, 40); if (e > 0) tile(k, p[0] - T / 2, p[1] - T / 2, 1, 1); if (i === 4) { k.boom(300 + i * 48, 78, t - 2.1, 24, GOLD, 180); k.pop('+1 za szybkość!', 385, 128, t - 2.1, '#ffd93d'); } } } },
      { title: '👆 Maluj obok swoich pól', dur: 4.6, text: 'Dotykaj pól z przerywaną ramką, czyli tych, które stykają się z Twoim kolorem. Twoje królestwo rośnie!',
        draw(k, t) { const own = [[5, 2], [4, 2], [6, 2], [5, 1], [5, 3]], seq = [[7, 2], [8, 2], [8, 3], [8, 4]], at = i => 0.9 + i * 0.75, n = seq.filter((_, i) => t > at(i)).length, mine = own.concat(seq.slice(0, n)), has = (x, y) => mine.some(c => c[0] === x && c[1] === y); grid(k, (x, y, X, Y) => { const i = seq.findIndex(c => c[0] === x && c[1] === y); tile(k, X, Y, 0); if (i >= 0 && i < n) tile(k, X, Y, 1, seg(t, at(i), at(i) + 0.3)); else if (has(x, y)) tile(k, X, Y, 1); else if (n < 4 && (has(x + 1, y) || has(x - 1, y) || has(x, y + 1) || has(x, y - 1))) ghost(k, X, Y, t); }); const c = i => [13 + seq[i][0] * T + 19, 11 + seq[i][1] * T + 19]; seq.forEach((_, i) => k.boom(...c(i), t - at(i), 14, [art.col(1), art.col(1, 75)], 150)); k.man(k.me, 13 + 5.5 * T, 11 + 2.95 * T, 36, { air: 1 }); const i = Math.min(3, n), q = c(Math.max(0, i - 1)), z = c(i), e = move(t, at(i) - 0.4, at(i) - 0.05); k.finger(mix(q[0], z[0], e), mix(q[1], z[1], e), seq.some((_, j) => Math.abs(t - at(j)) < 0.12)); } },
      { title: '⚔️ Zabieraj pola rywalom', dur: 4.2, text: 'Możesz zamalować też cudze pola! Bezpieczny jest tylko zamek, czyli pole z postacią. Uważaj, rywale zrobią Ci to samo.',
        draw(k, t) { const seq = [[7, 1], [7, 2], [7, 3], [8, 2], [8, 1]], at = i => 0.7 + i * 0.4; grid(k, (x, y, X, Y) => { const i = seq.findIndex(c => c[0] === x && c[1] === y), a = i < 0 ? 0 : seg(t, at(i), at(i) + 0.3); tile(k, X, Y, x < 7 && x > 1 && y < 5 ? 1 : x > 6 && x < 12 && y < 5 ? 3 : 0); if (a) tile(k, X, Y, 1, a); }); seq.forEach((c, i) => k.boom(13 + c[0] * T + 19, 11 + c[1] * T + 19, t - at(i), 16, [art.col(1), '#fff'], 170)); const mad = t > 1.2 && !Q.fx.calm ? Math.sin(t * 24) * 0.12 : 0; k.man(k.me, 13 + 4.5 * T, 11 + 3 * T, 44, { air: 1 }); k.man(k.foe, 13 + 10.5 * T, 11 + 3 * T, 44, { air: 1, tilt: mad }); k.pop('+5', 190, 70, t - 2.3, '#ffd93d'); k.pop('-5', 412, 70, t - 2.3, '#ff8a8a'); } },
      { title: '⭐ Gwiazdki i bomby', dur: 5, text: 'Zamaluj gwiazdkę, a farba zaleje wszystkie pola dookoła. Czasem dostaniesz też bombę farby, która maluje 3 na 3 pola!',
        draw(k, t) { const a = t - 1.1, b = t - 3, own = (x, y) => x < 3 && y > 0 && y < 5, dist = (x, y, p, q) => Math.max(Math.abs(x - p), Math.abs(y - q)); grid(k, (x, y, X, Y) => { tile(k, X, Y, own(x, y) ? 1 : 0); if (own(x, y)) return; const d = dist(x, y, 3, 2), f = dist(x, y, 8, 3); if (d < 2 && a > d * 0.12) tile(k, X, Y, 1, seg(a, d * 0.12, d * 0.12 + 0.3)); if (f < 2 && b > f * 0.12) tile(k, X, Y, 1, seg(b, f * 0.12, f * 0.12 + 0.3)); if (b < 0 && x > 4 && x < 8 && y === 3) tile(k, X, Y, 1); }); k.man(k.me, 13 + 1.5 * T, 11 + 3 * T, 44, { air: 1 }); const sx = 13 + 3.5 * T, sy = 11 + 2.5 * T, bx = 13 + 8.5 * T, by = 11 + 3.5 * T; if (a < 0) { star(k, sx, sy, 16); k.finger(mix(sx + 60, sx, move(t, 0.3, 0.9)), mix(sy + 60, sy, move(t, 0.3, 0.9)), t > 0.95); } k.boom(sx, sy, a, 50, [art.col(1), GOLD[0], '#fff'], 340); const e = seg(t, 2.3, 3); if (e > 0 && e < 1) { const p = arc(60, 130, bx, by, e, 90); bomb(k, p[0], p[1], 20, true, e * 9); } k.boom(bx, by, b, 60, [art.col(1), art.col(1, 75), '#fff'], 400); k.pop('+9', bx, by - 50, b, '#ffd93d'); } }
    ],
    zlodzieje: [
      { title: '⛏️ Zarabiaj monety', dur: 4.2, text: 'Dobra odpowiedź to 50 monet i jeden ruch. Gdy kopiesz, dostajesz pewne 150 monet.',
        draw(k, t) { night(k); k.quiz(t); const q = t - 1.4, sw = q > 0 && q < 1.2 ? Math.abs(Math.sin(q * 7.85)) : 0; k.man(k.me, 400, GY, 88, { name: 'Ty' }); if (q > 0) k.emoji('⛏️', 338, 160 - sw * 24, 44, INK, -sw * 0.8); for (let i = 0; i < 9; i++) { const e = seg(q, 0.3 + i * 0.1, 0.8 + i * 0.1); if (e > 0) { const p = arc(335, 195, 455 + (i % 3) * 17, 205 - Math.floor(i / 3) * 12, e, 60 + rnd(i) * 40); k.coin(p[0], p[1], 9); } } k.pop('+150', 400, 100, q - 0.6, '#ffd24d'); } },
      { title: '🙈 Schowaj skarb', dur: 5.4, text: 'Masz trzy kryjówki. W jednej leży Twój skarb, w drugiej czeka pułapka, a trzecia jest pusta. Wie o tym tylko Ty!',
        draw(k, t) { night(k); const X = i => 130 + i * 130, hid = move(t, 3.2, 3.7), bump = (i, a) => { const d = t - a; return d > 0 && d < 0.4 && !Q.fx.calm ? Math.sin(d * 40) * 6 : 0; }; [0, 1, 2].forEach(i => art.pot(k.g, i, X(i) + bump(i, i === 1 ? 1 : i === 2 ? 2 : 9), 172, 78)); const a = seg(t, 0.4, 1), b = seg(t, 1.4, 2); if (a < 1) { const p = arc(40, 60, X(1), 150, a, 50); k.coin(p[0], p[1], 20); } if (b < 1 && t > 1.2) { const p = arc(480, 60, X(2), 150, b, 50); k.emoji('🪤', p[0], p[1], 42, '#fff', b * 6); } k.boom(X(1), 150, t - 1, 30, GOLD, 220); k.boom(X(2), 150, t - 2, 24, [RED, '#fff'], 200); k.g.globalAlpha = 1 - hid; if (t > 1) k.text('Skarb', X(1), 98, 21, '#ffd24d', INK); if (t > 2) k.text('Pułapka', X(2), 98, 21, '#ff8a8a', INK); if (t > 2.4) k.text('Pusto', X(0), 98, 21, '#fff', INK); k.g.globalAlpha = hid; [0, 1, 2].forEach(i => k.text('?', X(i), 92 + Math.sin(t * 5 + i) * 5, 38, '#fff', INK)); k.g.globalAlpha = 1; } },
      { title: '🕵️ Okradaj innych', dur: 4.8, text: 'Wybierz rywala i zgadnij, gdzie trzyma skarb. Trafisz: zabierasz mu 30% monet! Potem rywal dostaje nową kryjówkę.',
        draw(k, t) { night(k); const X = i => 300 + i * 78, go = t < 1.9 ? move(t, 0.3, 1.2) : 1 - move(t, 2.6, 3.8), x = mix(50, 250, go), run = (t < 1.2 && t > 0.3) || t > 2.6 && t < 3.8; k.man(k.foe, 378, 150, 62, { name: '' , tilt: t > 2.6 && !Q.fx.calm ? Math.sin(t * 22) * 0.12 : 0 }); [0, 1, 2].forEach(i => art.pot(k.g, i, X(i) + (i === 0 && t > 1.3 && t < 1.9 ? Math.sin(t * 60) * 4 : 0), 188, 62)); thief(k, x, GY + 8, 78, { up: run ? Math.abs(Math.sin(t * 14)) * 11 : 0, tilt: run ? Math.sin(t * 14) * 0.12 : 0, flip: t > 2.6 }); if (t > 1.9) { k.g.fillStyle = '#b9793d'; k.g.beginPath(); k.g.arc(x + 32, 150, 21, 0, 7); k.g.fill(); k.coin(x + 32, 151, 11); } k.boom(300, 170, t - 1.9, 50, GOLD, 340); k.pop('SKARB!', 300, 115, t - 1.9, '#ffd24d'); } },
      { title: '🪤 Uważaj na pułapkę', dur: 4.6, text: 'Trafisz na pułapkę: wpadasz do klatki i oddajesz 20% monet. Klikaj szybko, żeby się uwolnić!',
        draw(k, t) { night(k); const hit = t - 1.5, out = t - 3.6, x = mix(40, 230, move(t, 0.2, 1.1)), run = t < 1.1 && t > 0.2; k.man(k.foe, 440, GY, 78, { name: 'Rywal', up: hit > 0.3 && out < 0.5 ? Math.abs(Math.sin(t * 9)) * 18 : 0 }); art.pot(k.g, 2, 330, 176, 70); thief(k, x + (hit > 0.6 && out < 0 && !Q.fx.calm ? Math.sin(t * 45) * 3 : 0), GY, 88, { up: run ? Math.abs(Math.sin(t * 14)) * 11 : out > 0 ? Math.abs(Math.sin(out * 6)) * 26 : 0 }); const c = seg(t, 1.2, 1.5); if (c > 0 && out < 0) bars(k, 230, mix(-10, GY + 6, c * c), 126, 122); for (let i = 0; i < 6; i++) { const e = seg(hit, 0.3 + i * 0.12, 0.9 + i * 0.12); if (e > 0 && e < 1) { const p = arc(240, 130, 440, 140, e, 60); k.coin(p[0], p[1], 10); } } k.boom(230, GY, hit, 34, [RED, '#ffd93d', INK], 300); k.pop('PUŁAPKA!', 230, 72, hit, '#ff8a8a'); if (hit > 0.8 && out < 0) k.finger(285, 150, Math.sin(t * 22) > 0); k.boom(230, 150, out, 50, ['#8a7a68', '#ffd93d', INK], 380); k.pop('Wolność!', 230, 80, out, '#8ff0b4'); } }
    ]
  };
  const GLYPHS = '👆🚀🛡☄🌀🛸🔀💰🧤✂🪤⛏';

  // ====== odtwarzacz ======
  Q.tutorial = (ui, def) => new Promise(done => {
    const list = L[def.id]; if (!list) return done(false);
    if (document.fonts && document.fonts.load) document.fonts.load('700 30px "Noto Emoji"', GLYPHS).catch(() => {});
    const o = ui.over('tut', h('div', { class: 'big-emoji' }, def.icon), h('h2', {}, 'Chcesz samouczek?'), h('p', { class: 'muted' }, 'Krótko pokażę, jak grać. W tym czasie nikt Cię nie zaatakuje.' + (ui.ctx.solo ? '' : ' Uwaga: czas gry już leci.')),
      h('div', { class: 'btn-row' }, h('button', { class: 'btn big', onclick: () => play() }, 'Tak, pokaż'), h('button', { class: 'btn big ghost', onclick: () => end() }, 'Nie, gram!')));
    let raf = 0, i = 0, t0 = 0, over = false;
    const end = () => { if (over) return; over = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', key); o.remove(); done(true); };
    let next = null, prev = null;
    const key = e => { if (ui.dead) return document.removeEventListener('keydown', key); if (e.key === 'ArrowRight' && next) next(); else if (e.key === 'ArrowLeft' && prev) prev(); };
    function play() {
      const d = Math.min(2, window.devicePixelRatio || 1), cv = h('canvas', { class: 'tut-pic', width: W * d, height: H * d }), g = cv.getContext('2d'), k = kit(g, ui.ctx.me.avatar);
      const title = h('h2'), text = h('p', { class: 'tut-text' }), dots = h('div', { class: 'tut-dots' }), row = h('div', { class: 'btn-row' }), card = o.firstChild;
      card.classList.add('wide'); card.replaceChildren(title, cv, dots, text, row);
      const last = () => i === list.length - 1;
      function show(dir) {
        t0 = performance.now();
        title.replaceChildren(h('span', {}, list[i].title)); text.textContent = list[i].text;
        dots.replaceChildren(...list.map((_, n) => h('i', { class: n === i ? 'on' : n < i ? 'was' : '' })));
        row.replaceChildren(...[i ? h('button', { class: 'btn ghost', onclick: () => prev() }, 'Wstecz') : null, h('button', { class: 'btn big', onclick: () => next(true) }, last() ? 'Gramy!' : 'Dalej'), last() ? null : h('button', { class: 'btn ghost', onclick: end }, 'Pomiń')].filter(Boolean));
        if (dir) { Q.fx.anim(cv, [{ transform: 'translateX(' + dir * 60 + '%) rotate(' + dir * 5 + 'deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,1.3,.4,1)' }); Q.fx.anim(title, [{ transform: 'scale(.6)' }, { transform: 'scale(1.1)' }, { transform: 'none' }], { duration: 380 }); }
      }
      next = click => { if (!last()) { i++; show(1); } else if (click) { Q.fx.burstEl(cv, { n: 80, power: 800, colors: Q.fx.GOLD }); end(); } };
      prev = () => { if (i) { i--; show(-1); } };
      document.addEventListener('keydown', key);
      (function loop() {
        if (over || ui.dead) return;
        raf = requestAnimationFrame(loop);
        const l = list[i], t = ((performance.now() - t0) / 1000) % l.dur;
        g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; l.draw(k, t);
        const f = Math.max(1 - t * 5, 1 - (l.dur - t) * 5);                     // miękkie przejście na początku i końcu pętli
        if (f > 0) { g.globalAlpha = f; g.fillStyle = '#fff8f1'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      })();
      show(0);
    }
  });
  Q.tutorial.lessons = L; Q.tutorial.kit = kit; Q.tutorial.size = [W, H];
})();
