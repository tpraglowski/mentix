// MENTIX — kolorowe postacie graczy (skiny), rysowane w SVG. To jedyne kolorowe ikonki na stronie.
// Wygląd zapisujemy jako tekst: 'lis' (kolor naturalny) albo 'lis.3' (kolor nr 3 z listy COLORS).
(function () {
  'use strict';
  const INK = '#2b2118';
  const COLORS = ['', '#ff5a5f', '#ff8a1f', '#ffc930', '#5cc45a', '#23b5a8', '#3f9bf0', '#8b6cf0', '#f277b6', '#8d99a6'];

  // --- klocki do rysowania ---
  const mix = (hex, to, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.substr(i, 2), 16) * (1 - k) + parseInt(to.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const dark = (c, k) => mix(c, '#20140a', k || 0.22), light = (c, k) => mix(c, '#ffffff', k || 0.35);
  const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const el = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
  const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
  const ln = (d, s, w) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w || 2.5}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const both = f => f(1) + f(-1);                       // to samo po obu stronach (32 = środek)
  const X = (s, d) => 32 + s * d;
  const g = (cls, art) => `<g class="${cls}">${art}</g>`;                 // część, która rusza się w żywej wersji
  const ear = (s, art) => g(s > 0 ? 'er' : 'el', art);
  const body = b => `<rect x="9" y="14" width="46" height="46" rx="13" fill="${dark(b)}"/><rect x="9" y="12" width="46" height="43" rx="13" fill="${b}"/><rect x="15" y="15.5" width="20" height="4" rx="2" fill="#fff" opacity=".35"/>`;
  const eyes = (y, d, r) => both(s => g('eye', c(X(s, d || 10), y || 32, r || 4, INK) + c(X(s, d || 10) + 1.4, (y || 32) - 1.6, (r || 4) * 0.36, '#fff')));
  const smile = y => ln(`M27 ${y}q5 5 10 0`, INK);
  const cheeks = y => both(s => el(X(s, 17), y, 3.4, 2.2, '#ff8f8f'));
  const roundEars = (b, i, d, r) => both(s => ear(s, c(X(s, d || 18), 14, r || 9, b) + c(X(s, d || 18), 14, (r || 9) * 0.55, i)));
  const pointEars = (b, i) => both(s => ear(s, p(`M${X(s, 23)} 24L${X(s, 21)} 2L${X(s, 5)} 14z`, b) + p(`M${X(s, 19)} 17L${X(s, 18.5)} 8L${X(s, 11)} 14z`, i)));

  // id: [nazwa, kolor naturalny, rysunek(kolor)]
  const SKINS = {
    lis: ['Lis', '#f58025', b => g('tail', p('M48 56Q62 56 63 42Q63 34 57 31Q58 42 47 46z', b) + p('M63 42Q63 34 57 31Q57.500 36 55 40z', '#fff')) + pointEars(b, '#4a2b1a') + body(b) + both(s => p(`M${X(s, 23)} 36Q${X(s, 8)} 34 32 48L32 55L${X(s, 12)} 55Q${X(s, 23)} 54 ${X(s, 23)} 43z`, '#fff')) + eyes(31) + el(32, 43, 4, 3, INK)],
    kot: ['Kot', '#8e97a8', b => pointEars(b, '#ffb3c1') + body(b) + [26, 32, 38].map(x => ln(`M${x} 13v6`, dark(b), 3)).join('') + eyes(33, 10, 4.5) + p('M29 40h6l-3 3.5z', '#ff7f96') + ln('M27 46q2.500 2 5-2q2.500 4 5 2', INK, 2) + both(s => g('wh', ln(`M${X(s, 16)} 41l${s * 9}-2M${X(s, 16)} 45l${s * 9} 2`, '#fff', 1.8)))],
    panda: ['Panda', '#ffffff', b => roundEars(INK, '#4a3c30') + body(b) + both(s => `<g transform="rotate(${s * 22} ${X(s, 10)} 32)">${el(X(s, 10), 32, 6.5, 8.5, INK)}</g>` + g('eye', c(X(s, 9.5), 31, 3, '#fff') + c(X(s, 9.5), 31.500, 1.700, INK))) + el(32, 41, 3.600, 2.600, INK) + smile(45)],
    krolik: ['Królik', '#f3e3d3', b => both(s => ear(s, el(X(s, 10), 11, 6.5, 13, b) + el(X(s, 10), 12, 3, 9, '#ffa9b8'))) + body(b) + eyes(33) + cheeks(41) + g('sniff', p('M29 39h6l-3 3z', '#ff7f96')) + `<rect x="28.500" y="44" width="7" height="6" rx="1.500" fill="#fff" stroke="${INK}" stroke-width="1.500"/>` + ln('M32 44v6', INK, 1.5)],
    zaba: ['Żaba', '#5cc45a', b => both(s => c(X(s, 13), 14, 9.5, b)) + body(b) + both(s => g('eye', c(X(s, 13), 14, 6.5, '#fff') + c(X(s, 12), 14.500, 3.600, INK))) + `<g class="tongue" opacity="0"><rect x="29" y="40" width="6" height="17" rx="3" fill="#ff6f91"/><circle cx="32" cy="56" r="4.5" fill="#ff6f91"/></g>` + ln('M19 36q13 11 26 0', INK, 3) + cheeks(33) + el(32, 50, 12, 5, light(b, 0.45))],
    tygrys: ['Tygrys', '#f9a12e', b => roundEars(b, '#fff') + body(b) + p('M28 12h8l-4 9zM9 27l9 3-9 3zM55 27l-9 3 9 3zM9 37l8 2-8 3zM55 37l-8 2 8 3z', INK) + eyes(31) + el(32, 44, 10, 7.500, '#fff') + p('M28.500 39h7l-3.500 4z', '#e3566b') + ln('M27 46q2.500 2 5-2q2.500 4 5 2', INK, 2)],
    lew: ['Lew', '#f7b733', b => g('mane', Array.from({ length: 12 }, (_, i) => c(32 + Math.cos(i * 0.5236) * 23, 34 + Math.sin(i * 0.5236) * 22, 8, '#a3541c')).join('')) + `<rect x="14" y="17" width="36" height="38" rx="12" fill="${b}"/>` + eyes(32, 9) + el(32, 44, 8, 6, light(b, 0.6)) + p('M28.500 39h7l-3.500 4z', INK) + ln('M28 46q2 2 4-2q2 4 4 2', INK, 2)],
    malpa: ['Małpa', '#9a6238', b => both(s => ear(s, c(X(s, 24), 32, 8, b) + c(X(s, 24), 32, 4.500, '#f6cfa4'))) + body(b) + both(s => c(X(s, 8), 31, 9.500, '#f6cfa4')) + el(32, 44, 15, 9.500, '#f6cfa4') + eyes(32, 8) + both(s => c(X(s, 2), 40, 1, INK)) + ln('M24 45q8 7 16 0', INK)],
    koala: ['Koala', '#9aa7b5', b => roundEars(b, '#f3c9d2', 22, 12) + body(b) + eyes(31, 12) + g('sniff', `<rect x="27" y="31" width="10" height="14" rx="5" fill="${INK}"/>`) + smile(48)],
    swinka: ['Świnka', '#ff9db5', b => both(s => ear(s, p(`M${X(s, 22)} 22L${X(s, 22)} 5L${X(s, 7)} 14z`, dark(b, 0.12)))) + body(b) + eyes(30, 12) + g('sniff', el(32, 41, 9, 6.500, dark(b, 0.2)) + both(s => el(X(s, 3.500), 41, 1.700, 2.600, INK))) + smile(50)],
    krowa: ['Krowa', '#fdfaf5', b => both(s => p(`M${X(s, 14)} 15Q${X(s, 22)} 11 ${X(s, 19)} 2Q${X(s, 9)} 6 ${X(s, 8)} 14z`, '#d9b98a') + ear(s, el(X(s, 26), 24, 6, 4, '#5b4636'))) + body(b) + p('M9 25q0-13 13-13h5q1 14-10 15-5 1-8 4zM55 50q0 5-6 5H42q0-9 13-11z', '#4a3a2e') + eyes(31) + g('chew', el(32, 46, 14, 7.500, '#ffb3bf') + both(s => el(X(s, 5), 45, 1.700, 2.400, '#a3505f')))],
    pingwin: ['Pingwin', '#35507a', b => body(b) + p('M32 25Q22 17 15 27Q12 37 17 47Q24 55 32 55Q40 55 47 47Q52 37 49 27Q42 17 32 25z', '#fff') + eyes(33, 8) + p('M26 38h12l-6 7z', '#ffa722') + cheeks(41) + both(s => el(X(s, 10), 59, 7, 3, '#ffa722'))],
    sowa: ['Sowa', '#b07a45', b => both(s => ear(s, p(`M${X(s, 23)} 22L${X(s, 24)} 5L${X(s, 8)} 13z`, b))) + body(b) + both(s => c(X(s, 10), 30, 10.500, '#fff3dc') + g('look', g('eye', c(X(s, 9), 30, 5, INK) + c(X(s, 9) + 1.800, 28, 1.800, '#fff')))) + p('M28 34h8l-4 8z', '#ffa722') + [22, 32, 42].map(x => ln(`M${x - 3} 47q3 4 6 0`, dark(b), 2.500)).join('')],
    pszczola: ['Pszczoła', '#ffcf33', b => both(s => ln(`M${X(s, 7)} 13Q${X(s, 8)} 5 ${X(s, 14)} 5`, INK) + c(X(s, 14), 5, 3, INK) + g(s > 0 ? 'wr' : 'wl', el(X(s, 26), 27, 6, 11, '#d5f0fb'))) + body(b) + '<rect x="9" y="40" width="46" height="5" fill="#3a2a1a"/><rect x="11" y="49" width="42" height="4.500" fill="#3a2a1a"/>' + eyes(27) + ln('M28 33q4 4 8 0', INK) + cheeks(33)],
    osmiornica: ['Ośmiornica', '#a26cf0', b => [13, 22.500, 32, 41.500, 51].map((x, i) => g('ten t' + i, c(x, 56, 5.500, dark(b, 0.12)))).join('') + body(b) + both(s => c(X(s, 9), 31, 7, '#fff') + g('look', c(X(s, 8), 32, 3.800, INK))) + g('sniff', c(32, 45, 3.500, INK)) + both(s => c(X(s, 18), 20, 2, light(b)) + c(X(s, 17), 47, 2.500, light(b)))],
    rekin: ['Rekin', '#5b9bd0', b => g('fin', p('M24 14Q30 2 42 0Q38 8 42 14z', b)) + body(b) + p('M9 40Q32 30 55 40V43Q55 55 42 55H22Q9 55 9 43z', '#fff') + eyes(29, 13) + g('chomp', p('M18 43h28q-3 9-14 9t-14-9z', '#b23a48') + p('M19 43l3 4 3-4 3.500 4 3.500-4 3.500 4 3.500-4 3 4 3-4z', '#fff'))],
    jednorozec: ['Jednorożec', '#ffffff', b => g('horn', p('M27 14L32-1l5 15z', '#ffcc3d') + ln('M29 9l6-2', '#e69a12', 1.800)) + `<g class="spark" opacity="0"><path d="M47 0l1.800 4.200L53 6l-4.200 1.800L47 12l-1.800-4.200L41 6l4.200-1.800z" fill="#ffd24d"/></g>` + both(s => p(`M${X(s, 22)} 18L${X(s, 21)} 5L${X(s, 11)} 14z`, b)) + body(b) + g('ten t0', c(17, 15, 6, '#ff7fbf')) + g('ten t1', c(11, 23, 6, '#9b7bff')) + g('ten t2', c(10, 33, 5.500, '#4fc3f7')) + g('ten t3', c(26, 13, 5, '#ffd24d')) + eyes(33) + cheeks(41) + smile(43)],
    smok: ['Smok', '#33b07a', b => both(s => p(`M${X(s, 18)} 16L${X(s, 24)} 1L${X(s, 8)} 13z`, '#ffe0a3')) + p('M27 13l5-9 5 9z', '#ff7043') + body(b) + both(s => g('eye', c(X(s, 10), 30, 5.500, '#ffe94d') + el(X(s, 10), 30, 1.800, 4.500, INK))) + el(32, 46, 15, 8, light(b, 0.4)) + both(s => c(X(s, 5), 43, 1.600, INK) + p(`M${X(s, 11)} 49h${s * -5}l${s * 2.500} 5z`, '#fff')) + ln('M21 49h22', INK, 2) + '<g class="fire" opacity="0"><path d="M32 49q-11 4-9 11 4-2 4 3 3-4 5 0 2-4 5 0 0-5 4-3 2-7-9-11z" fill="#ff7a1a"/><path d="M32 51q-5 3-4 7 2-1 4 2 2-3 4-2 1-4-4-7z" fill="#ffd93d"/></g>'],
    robot: ['Robot', '#8fb3c9', b => ln('M32 12V5', dark(b), 3) + g('lamp', c(32, 4, 3.500, '#ff5a5f')) + both(s => `<rect x="${X(s, 25) - 4}" y="27" width="8" height="13" rx="3" fill="${dark(b)}"/>`) + body(b) + '<rect x="15" y="23" width="34" height="15" rx="6" fill="#23323d"/>' + g('scan', both(s => c(X(s, 8), 30.500, 4, '#5df2d6'))) + '<rect x="21" y="43" width="22" height="7" rx="2.500" fill="#fff"/>' + ln('M26.500 43v7M32 43v7M37.500 43v7', dark(b), 1.600)],
    kosmita: ['Kosmita', '#9be34f', b => both(s => ear(s, ln(`M${X(s, 10)} 13L${X(s, 15)} 4`, dark(b), 3) + c(X(s, 15.500), 3.500, 3.500, '#f277b6'))) + body(b) + both(s => g('eye', c(X(s, 13), 33, 5.500, '#fff') + c(X(s, 12.500), 33.500, 3, INK))) + c(32, 27, 7, '#fff') + g('look', c(32, 28, 3.800, INK) + c(33.500, 26, 1.300, '#fff')) + ln('M24 44q8 7 16 0', INK, 3) + c(17, 48, 2.500, dark(b, 0.15)) + c(47, 46, 2, dark(b, 0.15))]
  };

  // pirat — tak w trybie Piraci wygląda każdy, kto jest w drużynie piratów
  const PIRATE = body('#f2b98a')
    + p('M9 38Q14 43 20 41Q26 37 32 40Q38 37 44 41Q50 43 55 38V44Q55 60 32 60Q9 60 9 44z', '#4a2b1a')
    + ln('M26 46q6 4 12 0', '#fff', 3)
    + ln('M10 23L54 31', INK, 2.500) + el(42, 31, 6.500, 6, INK)
    + g('eye', c(22, 31, 4, INK) + c(23.400, 29.400, 1.400, '#fff')) + el(32, 37, 4, 3, '#e09a68')
    + g('hat', p('M3 21Q10 1 32 1T61 21Q46 14 32 14T3 21z', '#26202b') + ln('M4.500 20Q18 12.500 32 12.500T59.500 20', '#ffc93c', 2.500)
    + c(32, 7, 3.600, '#fff') + `<rect x="30" y="8.500" width="4" height="3.500" rx="1" fill="#fff"/>` + c(30.600, 7, 0.900, INK) + c(33.400, 7, 0.900, INK));

  // ruch całej postaci: oddech, podskoki, kołysanie, unoszenie, przechylanie głowy
  const MOVE = { krolik: 'hop', zaba: 'hop', tygrys: 'prowl', lew: 'prowl', pingwin: 'sway', krowa: 'sway', malpa: 'hop', pszczola: 'hover', kosmita: 'hover', osmiornica: 'hover', rekin: 'sway', panda: 'tilt', sowa: 'tilt', koala: 'tilt', jednorozec: 'hop', robot: 'bot', pirat: 'sway' };
  const CSS = `g[class]{transform-box:fill-box;transform-origin:50% 50%}
.all{transform-box:view-box;transform-origin:32px 60px;animation:breathe 2.4s ease-in-out infinite}
.hop{animation:hop 1.7s ease-in-out infinite}.sway{animation:sway 1.8s ease-in-out infinite}.hover{animation:hover 2.2s ease-in-out infinite}.tilt{animation:tilt 4.5s ease-in-out infinite}.prowl{animation:prowl 3s ease-in-out infinite}.bot{animation:bot 2s steps(6) infinite}
.eye{animation:blink 3.7s infinite}.el{transform-origin:80% 90%;animation:el 2.6s ease-in-out infinite}.er{transform-origin:20% 90%;animation:er 2.6s ease-in-out infinite}
.wl{transform-origin:100% 60%;animation:wing .12s linear infinite alternate}.wr{transform-origin:0 60%;animation:wing .12s linear infinite alternate}
.ten{animation:ten 1.3s ease-in-out infinite}.t1{animation-delay:.15s}.t2{animation-delay:.3s}.t3{animation-delay:.45s}.t4{animation-delay:.6s}
.tongue{transform-origin:50% 0;animation:tongue 4s infinite}.fire{transform-origin:50% 0;animation:fire 3.6s infinite}.spark{animation:spark 1.8s ease-in-out infinite}
.mane{animation:mane 4s ease-in-out infinite}.sniff{animation:sniff 2.4s infinite}.chew{animation:chew .9s ease-in-out infinite}.look{animation:look 4s ease-in-out infinite}
.fin{transform-origin:50% 100%;animation:el 1.4s ease-in-out infinite}.chomp{transform-origin:50% 0;animation:chomp 2.6s infinite}.horn{transform-origin:50% 100%;animation:sniff 1.8s infinite}
.lamp{animation:lamp 1s steps(2) infinite}.scan{animation:look 1.6s ease-in-out infinite}.wh{animation:wh 1.9s infinite}.tail{transform-origin:0 90%;animation:tail 1.1s ease-in-out infinite}.hat{transform-origin:50% 100%;animation:hat 3.4s infinite}
@keyframes breathe{50%{transform:scale(1.03,.96)}}@keyframes hop{0%,55%,100%{transform:none}62%{transform:scale(1.08,.88)}78%{transform:translateY(-5px) scale(.96,1.05)}92%{transform:scale(1.06,.92)}}
@keyframes sway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}@keyframes hover{0%,100%{transform:translateY(1px)}50%{transform:translateY(-3px) rotate(2deg)}}
@keyframes tilt{0%,40%,100%{transform:none}50%,85%{transform:rotate(4deg) scale(.96)}}@keyframes prowl{0%,100%{transform:none}30%{transform:translateX(-2px) rotate(-3deg)}70%{transform:translateX(2px) rotate(3deg)}}@keyframes bot{0%,100%{transform:none}25%{transform:rotate(-3deg)}75%{transform:rotate(3deg)}}
@keyframes blink{0%,92%,100%{transform:none}96%{transform:scaleY(.08)}}@keyframes el{0%,70%,100%{transform:none}78%{transform:rotate(-12deg)}86%{transform:rotate(5deg)}}@keyframes er{0%,60%,100%{transform:none}68%{transform:rotate(12deg)}76%{transform:rotate(-5deg)}}
@keyframes wing{from{transform:rotate(-14deg)}to{transform:rotate(16deg) scaleX(.8)}}@keyframes ten{50%{transform:translateY(-2.5px) scale(.92,1.1)}}
@keyframes tongue{0%,70%{opacity:0;transform:scaleY(0)}74%{opacity:1;transform:scaleY(0)}79%,83%{opacity:1;transform:none}88%,100%{opacity:0;transform:scaleY(0)}}
@keyframes fire{0%,60%{opacity:0;transform:scale(.2)}66%,72%,78%{opacity:1;transform:scale(1.1,1)}69%,75%{opacity:1;transform:scale(.9,1.18)}88%,100%{opacity:0;transform:scale(.5)}}
@keyframes spark{0%,100%{opacity:0;transform:scale(.2)}50%{opacity:1;transform:scale(1.1) rotate(40deg)}}@keyframes mane{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg) scale(1.05)}}
@keyframes sniff{0%,70%,100%{transform:none}76%,88%{transform:scale(1.15,.9)}82%{transform:scale(.95,1.06)}}@keyframes chew{25%{transform:translate(1.5px,1px)}75%{transform:translate(-1.5px,1px)}}
@keyframes look{0%,20%,100%{transform:none}30%,50%{transform:translateX(2px)}65%,85%{transform:translateX(-2px)}}@keyframes chomp{0%,60%,100%{transform:none}66%,78%{transform:scaleY(.25)}72%{transform:scaleY(1.15)}}
@keyframes lamp{from{opacity:1}to{opacity:.25}}@keyframes wh{0%,80%,100%{transform:none}86%{transform:rotate(7deg)}93%{transform:rotate(-7deg)}}@keyframes tail{50%{transform:rotate(14deg)}}@keyframes hat{0%,70%,100%{transform:none}78%{transform:translateY(-5px) rotate(-5deg)}86%{transform:none}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
  const LIST = Object.keys(SKINS);
  const parse = a => { const m = /^([a-z]+)(?:\.([1-9]))?$/.exec(String(a || '')); return m && SKINS[m[1]] ? { id: m[1], color: Number(m[2]) || 0 } : null; };
  const cache = new Map();
  function src(a, live) {
    const key = (live ? '*' : '') + a;
    if (cache.has(key)) return cache.get(key);
    const s = a === 'pirat' ? null : parse(a) || { id: 'lis', color: 0 };
    const art = s ? SKINS[s.id][2](s.color ? COLORS[s.color] : SKINS[s.id][1]) : PIRATE;
    const move = MOVE[s ? s.id : 'pirat'] || '';
    const url = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -7 72 72" width="144" height="144">${live ? '<style>' + CSS + '</style>' : ''}<g class="all ${move}" stroke-linejoin="round">${art}</g></svg>`);
    cache.set(key, url);
    return url;
  }
  const images = new Map();
  Q.skins = {
    list: LIST, colors: COLORS,
    natural: id => SKINS[id][1],
    name: id => SKINS[id][0],
    valid: a => !!parse(a),
    parse,
    make: (id, color) => id + (color ? '.' + color : ''),
    random: () => Q.pick(LIST) + Q.pick(['', '', '.' + Q.randInt(1, 9)]),
    // <img> do wstawienia na stronę
    // live = true: postać się rusza (mruga, oddycha i robi swój numer)
    src,
    el(a, cls, live) { const i = document.createElement('img'); i.className = 'skin ' + (cls || ''); i.src = src(a, live); i.alt = ''; i.draggable = false; return i; },
    // obrazek do rysowania na canvasie (może się jeszcze ładować — sprawdź .complete)
    image(a) { let i = images.get(a); if (!i) { i = new Image(); i.src = src(a); images.set(a, i); } return i; }
  };
})();
