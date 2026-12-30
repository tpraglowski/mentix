// MENTIX — wbudowane zestawy: narzędzia do tworzenia + matematyka (wyniki liczy program).
// Q.sets.text(kat, emoji, tytuł, opis, tekst): jedna linia = jedno pytanie
//   pytanie|dobra|zła|zła|zła     +zdanie prawdziwe     -zdanie fałszywe     ~polecenie|1.|2.|3.|4. (kolejność)     =pytanie|odpowiedź|inna dobra
//   !słowo z błędem = co znaczy|pytanie|dobra|zła|zła|zła   (podstępne: literówka jest celowa)
// Q.sets.pairs(kat, emoji, tytuł, opis, wzór, wzórOdwrotny, 'a=b;c=d'): pytania z par, złe odpowiedzi z tej samej listy
// Q.sets.gen(emoji, tytuł, opis, ile, r => ({ q, a, w }))  losuje zawsze tak samo (ziarno z tytułu)
(function () {
  'use strict';
  const list = Q.quizzes.builtin, used = new Set(list.map(q => q.id));
  Q.sets = {
    cats: [
      { id: 'mat', name: 'Matematyka', icon: '📐' }, { id: 'his', name: 'Historia', icon: '🏛️' }, { id: 'geo', name: 'Geografia', icon: '🌍' },
      { id: 'bio', name: 'Przyroda i biologia', icon: '🌱' }, { id: 'che', name: 'Chemia', icon: '🧪' }, { id: 'fiz', name: 'Fizyka i kosmos', icon: '🪐' },
      { id: 'pol', name: 'Język polski', icon: '📖' }, { id: 'ang', name: 'Języki obce', icon: '💬' }, { id: 'inn', name: 'Ciekawe i różne', icon: '🎲' }
    ]
  };
  const CAT = { 'b-stolice': 'geo', 'b-mnozenie': 'mat', 'b-mix': 'inn', 'b-ogolna': 'inn' };
  list.forEach(q => { q.cat = CAT[q.id]; });

  const slug = t => 'z-' + t.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const rng = s => { let a = 7; for (const c of s) a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const tools = s => { const f = rng(s), int = (a, b) => a + Math.floor(f() * (b - a + 1)); return { f, int, pick: a => a[int(0, a.length - 1)], mix: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; } }; };
  function put(cat, emoji, title, desc, questions) {
    const id = slug(title);
    if (used.has(id)) { console.error('Dwa zestawy o tej samej nazwie:', title); return; }
    used.add(id); list.push({ id, emoji, title, desc, cat, builtin: true, questions });
  }
  Q.sets.text = (cat, emoji, title, desc, text) => put(cat, emoji, title, desc, text.trim().split('\n').map(l => {
    l = l.trim(); const k = l[0];
    if (k === '+' || k === '-') return { type: 'tf', q: l.slice(1), c: k === '+' ? 0 : 1 };
    if (k === '!') { const [trick, q, ...a] = l.slice(1).split('|').map(x => x.trim()); return { q, a, c: 0, trick }; }
    const p = (k === '~' || k === '=' ? l.slice(1) : l).split('|').map(x => x.trim());
    if (k === '~') return { type: 'order', q: p[0], items: p.slice(1) };
    if (k === '=') return { type: 'input', q: p[0], accept: p.slice(1) };
    return { q: p[0], a: p.slice(1), c: 0 };
  }));
  Q.sets.pairs = (cat, emoji, title, desc, ask, back, text) => {
    const r = tools(title), all = text.split(';').map(x => x.trim().split('=')), turn = r.mix(all);
    put(cat, emoji, title, desc, turn.map((p, i) => {
      const rev = back && i % 2, k = rev ? 0 : 1;
      const wrong = [...new Set(r.mix(all).map(x => x[k]).filter(v => v !== p[k]))].slice(0, 3);
      return { q: (rev ? back : ask).replace('{}', p[1 - k]), a: [p[k], ...wrong], c: 0 };
    }));
  };

  // ====== matematyka ======
  const big = n => String(n).replace('.', ',').replace(/^(-?\d+)/, m => (m.replace('-', '').length > 4 ? m.replace(/\B(?=(\d{3})+$)/g, ' ') : m));
  const num = n => big(Math.round(n * 1e6) / 1e6), par = n => (n < 0 ? '(' + n + ')' : String(n));
  const sup = n => String(n).replace(/[-\d]/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹⁻'['0123456789-'.indexOf(c)]);
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const fr = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : n > d ? Math.floor(n / d) + ' ' + n % d + '/' + d : n + '/' + d; };
  const gen = Q.sets.gen = (emoji, title, desc, count, make) => {
    const r = tools(title), seen = new Set(), qs = [];
    for (let k = 0; k < 4000 && qs.length < count; k++) {
      const x = make(r, k); if (!x || seen.has(x.q + x.a)) continue;
      const isN = typeof x.a === 'number', show = v => (typeof v === 'number' ? num(v) : v) + (x.u ? ' ' + x.u : '');
      let w = x.w.filter(v => v != null && v !== '' && (typeof v !== 'number' || (Number.isFinite(v) && (x.a < 0 || x.neg || v >= 0))));
      if (isN) { const s = Number.isInteger(x.a) ? 1 : 0.1; w = w.concat([x.a + s, x.a - s, x.a + 2 * s, x.a + 10 * s, x.a + 3 * s].filter(v => v > 0 || x.neg)); }
      const a = show(x.a), wrong = [...new Set(w.map(show))].filter(v => v !== a).slice(0, 3);
      if (wrong.length < (x.min || 3)) continue;
      seen.add(x.q + x.a); qs.push({ q: x.q, a: [a, ...wrong], c: 0 });
    }
    put('mat', emoji, title, desc, qs);
  };
  const K4 = 'Klasy 4–5', K6 = 'Klasy 5–7', K7 = 'Klasy 7–8';

  // --- potęgi ---
  gen('🔲', 'Potęgi: kwadraty liczb', K6, 18, r => { const n = r.int(2, 20); return { q: n + '² = ?', a: n * n, w: r.mix([n * 2, (n + 1) * (n + 1), (n - 1) * (n - 1), n * n + 10]) }; });
  gen('🧊', 'Potęgi: sześciany liczb', K6, 10, r => { const n = r.int(1, 10); return { q: n + '³ = ?', a: n ** 3, w: r.mix([n * 3, n * n, (n + 1) ** 3, n ** 3 + 10]) }; });
  gen('🔥', 'Potęgi liczb 2, 3, 5 i 10', K6, 20, r => { const b = r.pick([2, 2, 3, 5, 10]), e = r.int(0, { 2: 10, 3: 5, 5: 4, 10: 6 }[b]); return { q: b + sup(e) + ' = ?', a: b ** e, w: [b * e, b ** (e + 1), e > 1 ? b ** (e - 1) : 0, e === 0 ? b : b + e] }; });
  gen('➖', 'Potęgi liczb ujemnych', K7, 16, r => { const n = r.int(1, 10), e = n > 5 ? 2 : r.int(2, n > 3 ? 3 : 4), no = r.f() < 0.35, v = no ? -(n ** e) : (-n) ** e; return { q: (no ? '-' + n : '(-' + n + ')') + sup(e) + ' = ?', a: v, neg: true, w: [-v, -n * e, n * e] }; });
  gen('✳️', 'Działania na potęgach', K7, 18, (r, i) => { const b = r.int(2, 9), m = r.int(3, 9), n = r.int(2, m - 1), P = e => b + sup(e); return i % 3 === 0 ? { q: P(m) + ' · ' + P(n) + ' = ?', a: P(m + n), w: [P(m * n), P(m - n), b * b + sup(m + n)] } : i % 3 === 1 ? { q: P(m) + ' : ' + P(n) + ' = ?', a: P(m - n), w: [P(m + n), P(m * n), '1' + sup(m - n)] } : { q: '(' + P(m) + ')' + sup(n) + ' = ?', a: P(m * n), w: [P(m + n), P(m - n), b * n + sup(m)] }; });
  gen('🍰', 'Potęgi ułamków', K7, 14, (r, i) => { if (i % 2) { const n = r.int(1, 12), v = n / 10; return { q: num(v) + '² = ?', a: num(n * n / 100), w: [num(n * n / 10), num(n * 2 / 10), num(n * n / 1000)] }; } const d = r.int(2, 6), n = r.int(1, d - 1), e = d < 5 ? r.int(2, 3) : 2; if (gcd(n, d) > 1) return null; return { q: '(' + n + '/' + d + ')' + sup(e) + ' = ?', a: n ** e + '/' + d ** e, w: [n * e + '/' + d * e, n + '/' + d ** e, n ** e + '/' + d].filter(v => { const [p, s] = v.split('/'); return p * d ** e !== s * n ** e; }).concat([(n ** e + 1) + '/' + d ** e, n ** e + '/' + (d ** e + 1)]) }; });
  gen('🔬', 'Notacja wykładnicza', K7, 14, (r, i) => { const m = r.int(11, 99), k = r.int(2, 7), N = e => num(m / 10) + ' · 10' + sup(e), v = m * 10 ** (k - 1); if (m % 10 === 0) return null; return i % 2 ? { q: N(k) + ' = ?', a: v, w: [v * 10, v / 10, v * 100] } : { q: 'Zapisz w notacji wykładniczej: ' + num(v), a: N(k), w: [N(k + 1), N(k - 1), N(k + 2)] }; });

  // --- pierwiastki ---
  gen('🌿', 'Pierwiastki kwadratowe', K7, 18, r => { const n = r.int(1, 20); return { q: '√' + n * n + ' = ?', a: n, w: r.mix([n + 1, n - 1, n + 2, n * n % 2 ? n + 10 : n * n / 2]) }; });
  gen('🌳', 'Pierwiastki sześcienne', K7, 14, (r, i) => { const n = r.int(1, 10), neg = i % 3 === 2; return { q: '∛' + (neg ? '(-' + n ** 3 + ')' : n ** 3) + ' = ?', a: neg ? -n : n, neg, w: neg ? [n, -n - 1, n === 1 ? -3 : -n + 1] : r.mix([n + 1, n - 1, n + 2, n * 3]) }; });
  gen('🔎', 'Szacowanie pierwiastków', K7, 16, r => { const n = r.int(2, 150), f = Math.floor(Math.sqrt(n)); if (f * f === n) return null; const p = x => x + ' i ' + (x + 1); return { q: 'Między jakimi liczbami leży √' + n + '?', a: p(f), w: r.mix([p(f + 1), f > 1 ? p(f - 1) : p(f + 3), p(f + 2)]) }; });
  gen('🧮', 'Działania na pierwiastkach', K7, 18, (r, i) => {
    if (i % 3 === 0) { const a = r.int(2, 8), b = r.pick([2, 3, 5, 7]); return { q: 'Wyłącz czynnik przed pierwiastek: √' + a * a * b, a: a + '√' + b, w: [a === b ? '' : b + '√' + a, a * a + '√' + b, (a + 1) + '√' + b, a + '√' + (b + 1)] }; }
    const [x, y, v] = r.pick(i % 3 === 1 ? [[2, 8, 4], [3, 12, 6], [2, 18, 6], [5, 20, 10], [3, 27, 9], [2, 32, 8], [2, 50, 10], [6, 24, 12], [8, 18, 12], [3, 48, 12]] : [[50, 2, 5], [48, 3, 4], [72, 2, 6], [75, 3, 5], [98, 2, 7], [45, 5, 3], [80, 5, 4], [27, 3, 3], [28, 7, 2], [128, 2, 8]]);
    return { q: '√' + x + (i % 3 === 1 ? ' · ' : ' : ') + '√' + y + ' = ?', a: v, w: i % 3 === 1 ? [x * y, x + y, v + 2] : [x / y, v + 1, x - y] };
  });
  gen('🏅', 'Potęgi i pierwiastki: miks', K7, 20, (r, i) => { const n = r.int(2, 12), m = r.int(2, 5); return [
    () => ({ q: n + '² + √' + m * m + ' = ?', a: n * n + m, w: [n * n + m * m, 2 * n + m, n * n - m] }), () => ({ q: '√' + n * n + ' · ' + m + ' = ?', a: n * m, w: [n * n * m, n + m, n * m + m] }),
    () => ({ q: m + '³ - ' + m + '² = ?', a: m ** 3 - m * m, w: [m, m ** 3, m ** 3 + m * m] }), () => ({ q: '√' + n * n + ' + ∛' + m ** 3 + ' = ?', a: n + m, w: [n * m, n + m * 3, n + m + 2] })][i % 4](); });

  // --- rachunki ---
  gen('➕', 'Dodawanie do 100', 'Klasy 1–4', 18, r => { const a = r.int(12, 69), b = r.int(11, 99 - a); return { q: a + ' + ' + b + ' = ?', a: a + b, w: r.mix([a + b + 10, a + b - 10, a + b + 1, a + b - 1]) }; });
  gen('➖', 'Odejmowanie do 100', 'Klasy 1–4', 18, r => { const a = r.int(31, 99), b = r.int(11, a - 5); return { q: a + ' - ' + b + ' = ?', a: a - b, w: r.mix([a - b + 10, a - b - 10, a - b + 1, a - b - 1]) }; });
  gen('➗', 'Dzielenie w zakresie 100', 'Klasy 3–5', 20, r => { const a = r.int(2, 10), b = r.int(2, 10); return { q: a * b + ' : ' + a + ' = ?', a: b, w: r.mix([b + 1, b - 1, b + 2, a]) }; });
  gen('✖️', 'Mnożenie: 2, 3, 4 i 5', 'Klasy 2–4', 20, r => { const a = r.int(2, 5), b = r.int(2, 10); return { q: a + ' × ' + b + ' = ?', a: a * b, w: r.mix([a * b + a, a * b - a, a * b + b, a + b]) }; });
  gen('🦾', 'Mnożenie dla mistrzów', 'Liczby od 11 do 19 w pamięci', 18, r => { const a = r.int(11, 19), b = r.int(3, 12); return { q: a + ' × ' + b + ' = ?', a: a * b, w: r.mix([a * b + 10, a * b - 10, a * b + b, a * b - a]) }; });
  gen('🚦', 'Kolejność wykonywania działań', K6, 18, (r, i) => { const a = r.int(2, 20), b = r.int(2, 9), c = r.int(2, 9); return [
    () => ({ q: a + ' + ' + b + ' · ' + c + ' = ?', a: a + b * c, w: [(a + b) * c, a * b + c, a + b + c] }), () => ({ q: '(' + a + ' + ' + b + ') · ' + c + ' = ?', a: (a + b) * c, w: [a + b * c, a + b + c, a * c + b] }),
    () => ({ q: b * c + a + ' - ' + b + ' · ' + c + ' = ?', a, w: [(b * c + a - b) * c, a + b, a + c] }), () => ({ q: b * c + ' : ' + b + ' + ' + a + ' = ?', a: c + a, w: [b + a, c * a, c + a + b] }),
    () => ({ q: b + '² + ' + c + ' · 2 = ?', a: b * b + c * 2, w: [(b * b + c) * 2, b * 2 + c * 2, b * b + c + 2] })][i % 5](); });
  gen('🌡️', 'Liczby ujemne: dodawanie i odejmowanie', K6, 18, r => { const a = r.int(-15, 15), b = r.int(-12, 12), p = r.f() < 0.5; if (!a || !b || (a > 0 && b > 0 && (p || a > b))) return null; const v = p ? a + b : a - b; return { q: a + (p ? ' + ' : ' - ') + par(b) + ' = ?', a: v, neg: true, w: [p ? a - b : a + b, -v, -(p ? a - b : a + b)] }; });
  gen('❄️', 'Liczby ujemne: mnożenie i dzielenie', K6, 18, (r, i) => { const a = r.int(2, 10) * r.pick([-1, 1]), b = r.int(2, 10) * r.pick([-1, 1]); if (a > 0 && b > 0) return null; return i % 2 ? { q: a * b + ' : ' + par(a) + ' = ?', a: b, neg: true, w: [-b, b + 1, -b - 1] } : { q: a + ' · ' + par(b) + ' = ?', a: a * b, neg: true, w: [-a * b, a + b, -(a + b)] }; });

  // --- ułamki i procenty ---
  gen('🍕', 'Skracanie ułamków', K4, 16, r => { const d = r.int(2, 9), n = r.int(1, d - 1), k = r.int(2, 8); if (gcd(n, d) > 1) return null; return { q: 'Skróć do końca ułamek ' + n * k + '/' + d * k, a: n + '/' + d, w: r.mix([fr(n, d + 1), fr(n + 1, d + 2), d > 2 ? '1/' + (d + 1) : '2/3', fr(n + 1, d + 1)]) }; });
  gen('🥧', 'Dodawanie i odejmowanie ułamków', K6, 18, (r, i) => { const b = r.int(2, 8), d = r.pick([b, 2, 3, 4, 6]), a = r.int(1, b - 1), c = r.int(1, d - 1); if (gcd(a, b) > 1 || gcd(c, d) > 1) return null; const D = b * d; if (i % 2) { if (a * d <= c * b) return null; return { q: a + '/' + b + ' - ' + c + '/' + d + ' = ?', a: fr(a * d - c * b, D), w: [a > c && b !== d ? fr(a - c, Math.abs(b - d)) : '', fr(a * d - c * b + 1, D), fr(a * d + c * b, D), fr(a * d - c * b + 2, D)] }; } return { q: a + '/' + b + ' + ' + c + '/' + d + ' = ?', a: fr(a * d + c * b, D), w: [fr(a + c, b + d), fr(a * d + c * b + 1, D), fr(a + c, D), fr(a * d + c * b + 2, D)] }; });
  gen('🍫', 'Mnożenie i dzielenie ułamków', K6, 16, (r, i) => { const b = r.int(2, 8), d = r.int(2, 8), a = r.int(1, b - 1), c = r.int(1, d - 1); if (gcd(a, b) > 1 || gcd(c, d) > 1) return null; return i % 2 ? { q: a + '/' + b + ' : ' + c + '/' + d + ' = ?', a: fr(a * d, b * c), w: [fr(a * c, b * d), fr(b * c, a * d), fr(a * d + 1, b * c)] } : { q: a + '/' + b + ' · ' + c + '/' + d + ' = ?', a: fr(a * c, b * d), w: [fr(a * d, b * c), fr(a + c, b + d), fr(a * c + 1, b * d)] }; });
  gen('🔟', 'Ułamki dziesiętne: działania', K6, 18, (r, i) => { const a = r.int(11, 99) / 10, b = r.int(2, 59) / 10, k = r.pick([10, 100, 1000]), n = r.int(2, 9); return [() => ({ q: num(a) + ' + ' + num(b) + ' = ?', a: a + b, w: [a + b + 1, a + b - 1, a + b + 0.1] }), () => (a > b ? { q: num(a) + ' - ' + num(b) + ' = ?', a: a - b, w: [a - b + 1, a - b + 0.1, a + b] } : null), () => ({ q: num(a) + ' · ' + k + ' = ?', a: a * k, w: [a * k * 10, a * k / 10, a * k / 100] }), () => ({ q: num(a) + ' : ' + k + ' = ?', a: a / k, w: [a / k * 10, a / k / 10, a * k] }), () => ({ q: num(a) + ' · ' + n + ' = ?', a: a * n, w: [a * n * 10, a * n / 10, a * n + 1] })][i % 5](); });
  gen('🔁', 'Zamiana ułamków, liczb i procentów', K6, 18, (r, i) => { const T = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [1, 8], [3, 8], [1, 20], [1, 100], [1, 50], [9, 10]], [n, d] = r.pick(T), f = n + '/' + d, v = num(n / d), p = num(n / d * 100) + '%', o = r.mix(T.filter(t => t[0] !== n || t[1] !== d)).slice(0, 3); return [{ q: 'Ułamek ' + f + ' to inaczej…', a: v, w: o.map(t => num(t[0] / t[1])) }, { q: f + ' to ile procent?', a: p, w: o.map(t => num(t[0] / t[1] * 100) + '%') }, { q: p + ' to inaczej…', a: f, w: o.map(t => t[0] + '/' + t[1]) }][i % 3]; });
  gen('💯', 'Procent z liczby', K6, 18, r => { const p = r.pick([1, 5, 10, 20, 25, 30, 40, 50, 75]), x = r.int(1, 30) * 20, v = x * p / 100; if (!Number.isInteger(v)) return null; return { q: p + '% z liczby ' + x + ' to…', a: v, w: [v * 2, v * 10 === x ? v + 10 : v * 10, v + 5, v / 2] }; });
  gen('🏷️', 'Podwyżki i obniżki cen', K7, 16, (r, i) => { const x = r.int(2, 30) * 10, p = r.pick([10, 20, 25, 30, 50]), d = x * p / 100; if (!Number.isInteger(d)) return null; const up = i % 2, v = up ? x + d : x - d; return { q: 'Cena ' + x + ' zł ' + (up ? 'wzrosła' : 'spadła') + ' o ' + p + '%. Ile teraz wynosi?', a: v, u: 'zł', w: [up ? x + p : x - p, up ? x - d : x + d, d, v + 5] }; });

  // --- algebra ---
  gen('⚖️', 'Proste równania', K6, 18, (r, i) => { const x = r.int(2, 15), a = r.int(2, 12); return [{ q: 'x + ' + a + ' = ' + (x + a) + ',  x = ?', a: x, w: [x + 2 * a, x + 1, x - 1] }, { q: 'x - ' + a + ' = ' + (x - a) + ',  x = ?', a: x, w: [Math.abs(x - 2 * a), x + 1, x - 1] }, { q: a + 'x = ' + a * x + ',  x = ?', a: x, w: [a * x - a, x + 1, x - 1] }, { q: 'x : ' + a + ' = ' + x + ',  x = ?', a: a * x, w: [a + x, a * x + a, a * x - x] }][i % 4]; });
  gen('🧩', 'Równania dla wytrwałych', K7, 18, (r, i) => { const x = r.int(-5, 12), a = r.int(2, 9), b = r.int(1, 20), c = r.int(1, a - 1), k = r.int(1, 6); return [{ q: a + 'x + ' + b + ' = ' + (a * x + b) + ',  x = ?', a: x, neg: true, w: [x + 1, x - 1, -x, x + 2] }, { q: a + 'x - ' + b + ' = ' + (a * x - b) + ',  x = ?', a: x, neg: true, w: [x + 1, x - 1, -x, x + 2] }, a - c > 0 ? { q: a + 'x = ' + (c === 1 ? '' : c) + 'x + ' + (a - c) * Math.abs(x || 1) + ',  x = ?', a: Math.abs(x || 1), w: [Math.abs(x || 1) + 1, Math.abs(x || 1) + 2, Math.abs(x || 1) + 3] } : null, { q: a + '(x + ' + k + ') = ' + a * (x + k) + ',  x = ?', a: x, neg: true, w: [x + k, x - 1, x + 1, -x] }][i % 4]; });

  // --- geometria ---
  gen('📏', 'Obwody figur', K4, 16, (r, i) => { const a = r.int(3, 15), b = r.int(2, 12); return [{ q: 'Obwód kwadratu o boku ' + a + ' cm to…', a: 4 * a, u: 'cm', w: [a * a, 2 * a, 3 * a] }, a === b ? null : { q: 'Obwód prostokąta o bokach ' + a + ' cm i ' + b + ' cm to…', a: 2 * (a + b), u: 'cm', w: [a * b, a + b, 2 * a + b] }, { q: 'Obwód trójkąta równobocznego o boku ' + a + ' cm to…', a: 3 * a, u: 'cm', w: [4 * a, 2 * a, a + 3] }, { q: 'Obwód sześciokąta foremnego o boku ' + a + ' cm to…', a: 6 * a, u: 'cm', w: [5 * a, 8 * a, a + 6] }][i % 4]; });
  gen('🟧', 'Pola figur', K6, 18, (r, i) => { const a = r.int(3, 12), b = r.int(2, 10), e = 2 * r.int(2, 6); return [{ q: 'Pole kwadratu o boku ' + a + ' cm to…', a: a * a, u: 'cm²', w: [4 * a, 2 * a, a * a + a] }, a === b ? null : { q: 'Pole prostokąta o bokach ' + a + ' cm i ' + b + ' cm to…', a: a * b, u: 'cm²', w: [2 * (a + b), a + b, a * b + a] }, { q: 'Pole trójkąta o podstawie ' + e + ' cm i wysokości ' + b + ' cm to…', a: e * b / 2, u: 'cm²', w: [e * b, e + b, e * b / 2 + e] }, { q: 'Pole równoległoboku o podstawie ' + a + ' cm i wysokości ' + b + ' cm to…', a: a * b, u: 'cm²', w: [a * b / 2, 2 * (a + b), a * b + b] }, { q: 'Pole rombu o przekątnych ' + e + ' cm i ' + b + ' cm to…', a: e * b / 2, u: 'cm²', w: [e * b, e + b, 2 * (e + b)] }, a === b ? null : { q: 'Pole trapezu o podstawach ' + a + ' cm i ' + b + ' cm oraz wysokości ' + e + ' cm to…', a: (a + b) * e / 2, u: 'cm²', w: [(a + b) * e, a * b * e, a + b + e] }][i % 6]; });
  gen('📦', 'Objętość brył', K6, 14, (r, i) => { const a = r.int(2, 8), b = r.int(2, 9), c = r.int(2, 10), p = 3 * r.int(2, 12); return [{ q: 'Objętość sześcianu o krawędzi ' + a + ' cm to…', a: a ** 3, u: 'cm³', w: [6 * a * a, a * a, 12 * a] }, { q: 'Objętość prostopadłościanu ' + a + ' cm × ' + b + ' cm × ' + c + ' cm to…', a: a * b * c, u: 'cm³', w: [a + b + c, 2 * (a * b + b * c + a * c), a * b * c + a * b] }, { q: 'Ostrosłup ma pole podstawy ' + p + ' cm² i wysokość ' + c + ' cm. Jego objętość to…', a: p * c / 3, u: 'cm³', w: [p * c, p * c * 2 / 3, p + c] }][i % 3]; });
  gen('📐', 'Kąty w figurach', K6, 16, (r, i) => { const a = 5 * r.int(6, 20), b = 5 * r.int(4, 12), g = 180 - a - b; return [g > 0 ? { q: 'Dwa kąty trójkąta mają ' + a + '° i ' + b + '°. Trzeci kąt ma…', a: g + '°', w: [360 - a - b + '°', a + b + '°', g + 10 + '°', g + 20 + '°'] } : null, a === 90 ? null : { q: 'Kąt przyległy do kąta ' + a + '° ma…', a: 180 - a + '°', w: [a + '°', 360 - a + '°', 190 - a + '°'] }, { q: 'Kąt wierzchołkowy do kąta ' + a + '° ma…', a: a + '°', w: [a === 90 ? '45°' : 180 - a + '°', 360 - a + '°', a + 10 + '°'] }, a === 90 ? null : { q: 'W równoległoboku jeden kąt ma ' + a + '°. Kąt obok niego ma…', a: 180 - a + '°', w: [a + '°', 360 - a + '°', 170 - a + '°'] }][i % 4]; });
  gen('🔺', 'Twierdzenie Pitagorasa', K7, 18, (r, i) => { let [a, b, c] = r.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29], [10, 24, 26], [15, 20, 25], [9, 40, 41]]); if (r.f() < 0.5) [a, b] = [b, a]; return i % 2 ? { q: 'Przyprostokątne mają ' + a + ' i ' + b + '. Przeciwprostokątna ma…', a: c, w: [a + b, c + 1, c - 1, c + 2] } : { q: 'Przeciwprostokątna ma ' + c + ', a jedna przyprostokątna ' + a + '. Druga ma…', a: b, w: [c - a, b + 1, b + 2, b - 1] }; });

  // --- liczby ---
  gen('🥇', 'Liczby pierwsze i złożone', K4, 16, (r, i) => { const pr = n => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return n > 1; }, P = [], Z = []; for (let n = 2; n < 60; n++) (pr(n) ? P : Z).push(n); const a = r.pick(i % 2 ? Z : P), w = r.mix((i % 2 ? P : Z).filter(n => i % 2 || n % 2)).slice(0, 3); return { q: i % 2 ? 'Która z liczb jest złożona?' : 'Która z liczb jest pierwsza?', a: String(a), w: w.map(String) }; });
  gen('🤝', 'NWD i NWW', K6, 18, (r, i) => { const a = r.int(4, 30), b = r.int(4, 30), g = gcd(a, b), l = a * b / g; if (a === b || g === 1 || l > 180) return null; return i % 2 ? { q: 'Najmniejsza wspólna wielokrotność liczb ' + a + ' i ' + b + ' to…', a: l, w: [l * 2, a * b, g, a + b] } : { q: 'Największy wspólny dzielnik liczb ' + a + ' i ' + b + ' to…', a: g, w: [l, g * 2, 1, g + 1] }; });
  gen('✅', 'Podzielność liczb', K4, 18, r => { const d = r.pick([2, 3, 4, 5, 6, 9, 10, 25]), v = d * r.int(Math.ceil(30 / d), Math.floor(400 / d)), w = []; for (let k = 0; k < 40 && w.length < 3; k++) { const x = v + r.int(-25, 25); if (x > 5 && x % d && !w.includes(x)) w.push(x); } return { q: 'Przez ' + d + ' dzieli się liczba…', a: String(v), w: w.map(String) }; });
  const rom = n => [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((s, [v, c]) => { while (n >= v) { s += c; n -= v; } return s; }, '');
  gen('🏛️', 'Cyfry rzymskie', K4, 20, (r, i) => { const n = i < 8 ? r.int(4, 39) : i < 14 ? r.int(40, 399) : r.int(900, 2026), W = r.mix([n + 1, n - 1, n + 10, n + 5, n > 20 ? n - 10 : n + 2]); return i % 2 ? { q: 'Liczba ' + n + ' zapisana po rzymsku to…', a: rom(n), w: W.map(rom) } : { q: rom(n) + ' to…', a: String(n), w: W.map(String) }; });
  gen('📊', 'Średnia arytmetyczna', K6, 14, r => { const n = r.int(2, 5), a = Array.from({ length: n }, () => r.int(1, 12)), s = a.reduce((x, y) => x + y, 0); if (s % n || new Set(a).size < 2) return null; return { q: 'Średnia liczb ' + a.slice(0, -1).join(', ') + ' i ' + a[n - 1] + ' to…', a: s / n, w: [s, s / n + 1, s / n - 1, s / n + 2] }; });

  // --- w praktyce ---
  gen('🧵', 'Jednostki długości i masy', K4, 18, r => { const [a, b, k] = r.pick([['m', 'cm', 100], ['km', 'm', 1000], ['cm', 'mm', 10], ['kg', 'g', 1000], ['t', 'kg', 1000], ['kg', 'dag', 100], ['dm', 'cm', 10], ['m', 'dm', 10]]), n = r.pick([2, 3, 4, 5, 7, 8, 0.5, 1.5, 2.5]), v = n * k; return r.f() < 0.5 ? { q: num(n) + ' ' + a + ' to ile ' + b + '?', a: v, u: b, w: [v * 10, v / 10, v * 100] } : { q: num(v) + ' ' + b + ' to ile ' + a + '?', a: n, u: a, w: [n * 10, n / 10, n * 100] }; });
  gen('⏰', 'Zegar i czas', K4, 16, (r, i) => { const t = r.int(7, 20) * 60 + 5 * r.int(0, 11), d = 5 * r.int(3, 26), s = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'), len = m => (m >= 60 ? Math.floor(m / 60) + ' h ' : '') + (m % 60 || m < 60 ? m % 60 + ' min' : ''); return i % 2 ? { q: 'Film zaczyna się o ' + s(t) + ' i trwa ' + len(d).trim() + '. O której się kończy?', a: s(t + d), w: [s(t + d + 10), s(t + d - 5), s(t + d + 60)] } : { q: 'Ile czasu mija od ' + s(t) + ' do ' + s(t + d) + '?', a: len(d).trim(), w: [len(d + 10).trim(), len(d + 5).trim(), len(d + 60).trim()] }; });
  gen('🚗', 'Prędkość, droga, czas', K6, 18, (r, i) => { const v = 10 * r.int(1, 12), t = r.int(2, 6), s = v * t; return [{ q: 'Jedziesz ' + v + ' km/h przez ' + t + ' h. Ile kilometrów przejedziesz?', a: s, u: 'km', w: [v + t, s + v, s / 2] }, { q: 'Przejeżdżasz ' + s + ' km w ' + t + ' h. Z jaką średnią prędkością?', a: v, u: 'km/h', w: [s * t, v + 10, v + 5] }, { q: 'Ile godzin zajmie ' + s + ' km z prędkością ' + v + ' km/h?', a: t, u: 'h', w: [t + 1, t + 2, t - 1] }][i % 3]; });
  gen('🗺️', 'Skala i mapa', K6, 14, r => { const [s, m] = r.pick([[10000, 100], [50000, 500], [100000, 1000], [200000, 2000], [25000, 250], [1000000, 10000]]), c = r.int(2, 9), f = x => (x >= 1000 ? num(x / 1000) + ' km' : x + ' m'), v = m * c; return { q: 'Na mapie w skali 1:' + num(s) + ' odcinek ma ' + c + ' cm. W terenie to…', a: f(v), w: [f(v * 10), f(v / 10), f(v * 2)] }; });

  Q.sets.text('mat', '✏️', 'Wyrażenia algebraiczne', K7, `
2x + 3x = ?|5x|6x|5x²|6x²
7a - a = ?|6a|7|6|8a
Suma liczb x i 5 to…|x + 5|5x|x - 5|x : 5
Liczba dwa razy większa od x to…|2x|x + 2|x²|x : 2
Liczba o 3 mniejsza od n to…|n - 3|3 - n|3n|n + 3
3(x + 2) = ?|3x + 6|3x + 2|x + 6|3x + 5
2(a - 4) = ?|2a - 8|2a - 4|a - 8|2a + 8
Ile wynosi 4x dla x = 3?|12|43|7|34
Ile wynosi x² - 1 dla x = 5?|24|9|26|16
4a + 2b - a = ?|3a + 2b|5ab|6ab|5a + 2b
x · x = ?|x²|2x|x|2x²
Kwadrat sumy liczb a i b to…|(a + b)²|a² + b²|a + b²|2(a + b)
Obwód kwadratu o boku a to…|4a|a²|a + 4|2a
Pole prostokąta o bokach a i b to…|ab|2a + 2b|a + b|2ab`);
  Q.sets.text('mat', '🔷', 'Figury i bryły', K4, `
Ile przekątnych ma kwadrat?|2|4|1|0
Ile wierzchołków ma sześcian?|8|6|12|4
Ile krawędzi ma sześcian?|12|8|6|10
Ile ścian ma sześcian?|6|8|4|12
Trójkąt o trzech równych bokach to trójkąt…|równoboczny|prostokątny|różnoboczny|rozwartokątny
Kąt prosty ma…|90°|180°|45°|60°
Suma kątów w trójkącie to…|180°|360°|90°|270°
Suma kątów w czworokącie to…|360°|180°|270°|540°
Średnica koła jest od promienia…|2 razy dłuższa|2 razy krótsza|3 razy dłuższa|równa
Czworokąt, który ma dokładnie jedną parę boków równoległych, to…|trapez|romb|kwadrat|prostokąt
Kąt większy od 90°, a mniejszy od 180° to kąt…|rozwarty|ostry|prosty|półpełny
Bryła bez wierzchołków i krawędzi to…|kula|stożek|sześcian|ostrosłup
+Każdy kwadrat jest prostokątem.
-Każdy prostokąt jest kwadratem.
+Każdy kwadrat jest rombem.`);
})();
