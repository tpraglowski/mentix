// Tryb gry: Piraci — wspólna mapa ruin na żywo.
// Poszukiwacze zbierają skrzynie i uciekają. Piraci łapią poszukiwaczy albo noszą skrzynie na statek.
// Zasady liczy "świat" (createWorld) — u hosta albo, w solo, w tej samej karcie. Gracz wysyła tylko swój ruch.
(function () {
  'use strict';

  // ====== liczby, które łatwo zmienić ======
  const CFG = {
    speed: { s: 190, p: 205, carry: 155 },   // prędkość: poszukiwacz, pirat, pirat ze skrzynią
    touch: 42, grab: 40,                     // z jakiej odległości się łapie / zbiera
    catchBonus: 50,                          // monety pirata za złapanie
    minDouble: 50,                           // "x2" daje co najmniej tyle (żeby nigdy nie było "nic")
    shieldSpawn: 3000, shieldPick: 2500,     // ile ms nie można złapać
    pickTimeout: 10000,                      // po tylu ms skrzynka wybiera się sama
    chestRespawn: 3500,
    chestDist: 200,                          // tak daleko od skrzynek pojawia się gracz (50 = jedno pole)
    pirateDist: 350,                         // i tak daleko od piratów
    botsSolo: 5, minPlayers: 4               // boty w solo / gdy w grze jest tylko 1 osoba
  };

  // ====== mapa ======
  const T = 50, W = 40, H = 28;
  const GROUND = 0, WALL = 1, COL = 2, WATER = 3, DECK = 4, TREE = 5, PAVE = 6, FOUNT = 7;
  const SOLID = [false, true, true, true, false, true, false, true];
  const map = new Uint8Array(W * H);
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? WALL : map[y * W + x]);
  const put = (x, y, v) => { map[y * W + x] = v; };
  const SHIP = { x: 3 * T, y: 14 * T };
  let reach = [];                            // pola, na które da się dojść ze statku
  (function build() {
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (x < 6) put(x, y, WATER);
      else if (y === 0 || y === H - 1 || x === W - 1) put(x, y, TREE);
    }
    const pave = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, PAVE); };
    const house = (x0, y0, x1, y1, doors) => {
      pave(x0, y0, x1, y1);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++)
        if ((x === x0 || x === x1 || y === y0 || y === y1) && rnd() > 0.16) put(x, y, WALL);
      doors.forEach(([x, y]) => put(x, y, PAVE));
    };
    // główne ulice
    pave(6, 13, 37, 14); pave(18, 2, 19, 25); pave(27, 2, 27, 25);
    // domy
    house(8, 3, 15, 9, [[11, 9], [12, 9], [15, 6], [8, 5]]);
    house(29, 3, 37, 10, [[29, 6], [29, 7], [33, 10], [34, 10]]);
    house(9, 18, 16, 24, [[12, 18], [13, 18], [16, 21], [9, 22]]);
    for (let x = 31; x <= 34; x++) put(x, 6, WALL);
    for (let y = 20; y <= 22; y++) put(12, y, WALL);
    // świątynia z kolumnami
    pave(20, 3, 25, 11);
    for (let y = 3; y <= 11; y += 2) { put(20, y, COL); put(25, y, COL); }
    put(22, 3, COL); put(23, 3, COL); put(22, 7, WALL); put(23, 7, WALL);
    // amfiteatr
    for (let y = 15; y <= 26; y++) for (let x = 27; x <= 38; x++) {
      const d = Math.hypot(x - 32.5, y - 20.5);
      if (d < 5.6 && x < 38 && y < 27) put(x, y, d > 4.5 && Math.abs(x - 32.5) > 1 && Math.abs(y - 20.5) > 1 ? WALL : PAVE);
    }
    put(32, 20, COL); put(33, 21, COL);
    // targ: pojedyncze kolumny
    [[21, 17], [24, 17], [22, 20], [25, 20], [21, 23], [24, 23]].forEach(([x, y]) => put(x, y, COL));
    // fontanna na skrzyżowaniu
    put(22, 13, FOUNT); put(23, 13, FOUNT); put(22, 14, FOUNT); put(23, 14, FOUNT);
    pave(21, 12, 24, 12); pave(21, 15, 24, 15);
    // drzewa
    [[7, 11], [7, 16], [17, 1], [17, 11], [17, 16], [26, 12], [28, 12], [10, 11], [13, 16], [7, 25], [17, 25], [26, 25], [37, 12], [37, 16], [37, 25], [28, 25], [7, 1]]
      .forEach(([x, y]) => { if (at(x, y) === GROUND) put(x, y, TREE); });
    // statek i pomost
    for (let y = 11; y <= 16; y++) for (let x = 2; x <= 3; x++) put(x, y, DECK);
    for (let x = 4; x <= 5; x++) { put(x, 13, DECK); put(x, 14, DECK); }
    // co jest osiągalne
    const seen = new Uint8Array(W * H), q = [[3, 14]];
    seen[14 * W + 3] = 1;
    while (q.length) {
      const [x, y] = q.pop();
      reach.push([x, y]);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => {
        const i = (y + b) * W + x + a;
        if (!SOLID[at(x + a, y + b)] && !seen[i]) { seen[i] = 1; q.push([x + a, y + b]); }
      });
    }
  })();
  const solidAt = (px, py) => SOLID[at(Math.floor(px / T), Math.floor(py / T))];
  const onShip = (px, py) => px < 4 * T + 10 && at(Math.floor(px / T), Math.floor(py / T)) === DECK;
  const R = 15;
  const fits = (x, y) => !solidAt(x - R, y - R) && !solidAt(x + R, y - R) && !solidAt(x - R, y + R) && !solidAt(x + R, y + R);
  function slide(p, dx, dy) {               // ruch z odbijaniem od ścian
    if (dx && fits(p.x + dx, p.y)) p.x += dx;
    if (dy && fits(p.x, p.y + dy)) p.y += dy;
  }
  const LAND = reach.filter(([x]) => x > 14);
  const mid = ([x, y]) => ({ x: (x + 0.5) * T, y: (y + 0.5) * T });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  // ====== świat (zasady gry) ======
  // api: { send(id, msg), setScore(id, n), solo, now?, manual? }
  function createWorld(api) {
    const now = api.now || Date.now;
    const players = new Map();
    let chests = [], waiting = [], nextN = 1, nextChest = 1, nextOffer = 1, stopped = false, lastStep = now(), lastSnap = 0, botNo = 0;
    const all = () => [...players.values()];
    const team = t => all().filter(p => p.team === t);
    const tell = (p, m) => { if (!p.bot) api.send(p.id, m); };
    const say = (p, text, kind) => tell(p, { k: 'msg', text, kind });
    const everyone = m => players.forEach(p => tell(p, m));

    function setCoins(p, n) {
      n = Math.max(0, Math.min(1e9, Math.round(n)));
      p.coins = n;
      if (!p.bot) api.setScore(p.id, n);
      tell(p, { k: 'c', coins: n });
    }
    const doubled = c => Math.max(c * 2, c + CFG.minDouble);
    const sendYou = (p, why, quick) => tell(p, { quick: !!quick, k: 'you', n: p.n, team: p.team, state: p.state, x: Math.round(p.x), y: Math.round(p.y), why: why || '' });
    const roster = () => everyone({ k: 'r', p: all().map(p => [p.n, p.name, p.avatar]) });

    // --- skrzynie ---
    const chestGoal = () => Math.min(20, Math.max(7, 4 + players.size));
    // losowe pole, które jest co najmniej tak daleko od podanych rzeczy; jak się nie da — najlepsze możliwe
    function place(rules) {
      let best = null, bs = -1;
      for (const f of Q.shuffle(LAND.slice())) {
        const c = mid(f);
        let score = 1;
        for (const [list, min] of rules) for (const o of list) score = Math.min(score, dist(o, c) / min);
        if (score >= 1) return c;
        if (score > bs) { bs = score; best = c; }
      }
      return best;
    }
    function spawnChest() {
      // nie obok graczy (także tych, którzy zaraz wrócą po pytaniu) i nie obok innych skrzynek
      const ps = all().filter(p => p.state !== 'quiz' || p.back);
      const best = place([[chests, 150], [ps, CFG.chestDist]]);
      chests.push({ id: nextChest++, x: best.x, y: best.y });
    }
    const chestGone = () => waiting.push(now() + CFG.chestRespawn);

    function roll(pirate) {
      const x = Math.random() * (pirate ? 85 : 100);
      if (x < 45) { const v = Q.randInt(20, 60); return { icon: '🪙', label: '+' + v, good: true, apply: c => c + v }; }
      if (x < 67) return { icon: '💰', label: '+100', good: true, apply: c => c + 100 };
      if (x < 75) return { icon: '👑', label: '+250', good: true, apply: c => c + 250 };
      if (x < 85) return { icon: '💎', label: '+150', good: true, apply: c => c + 150 };
      return { icon: '🧨', label: 'Dynamit!', good: false, dynamite: true, apply: c => c };
    }
    function offer(p) {
      const pirate = p.team === 'p';
      const o = [roll(pirate), roll(pirate), roll(pirate)];
      let boom = 0;                          // najwyżej jeden dynamit na trzy opcje
      p.offer = { id: nextOffer++, until: now() + CFG.pickTimeout, o: o.map(x => (x.dynamite && boom++ ? roll(true) : x)) };
      p.state = 'pick';
      tell(p, { k: 'offer', id: p.offer.id, ship: pirate });
    }
    function pick(p, i) {
      const of = p.offer;
      if (!of || p.state !== 'pick' || !of.o[i]) return;
      p.offer = null;
      const r = of.o[i];
      tell(p, { k: 'res', id: of.id, i, icon: r.icon, label: r.label, good: r.good });
      setCoins(p, r.apply(p.coins));
      if (r.dynamite) changeTeam(p, 'p', '🧨 Dynamit wyrzucił Cię do drużyny piratów!');
      else if (p.team === 'p') changeTeam(p, 's', '🎉 Skarb jest na statku — zostajesz poszukiwaczem!');
      else {                                 // po skrzynce: pytanie, potem powrót w to samo miejsce
        p.back = { x: p.x, y: p.y }; p.state = 'quiz'; p.botT = now() + Q.randInt(2500, 5000); p.path = null;
        sendYou(p, '', true);
      }
    }

    // --- drużyny ---
    // po zmianie drużyny gracz odpowiada na pytanie i dopiero wtedy wraca na mapę
    function changeTeam(p, t, why, dontDraft) {
      if (p.offer) { tell(p, { k: 'res', id: p.offer.id, cancel: true }); p.offer = null; }
      if (p.carry) { p.carry = false; chestGone(); }
      p.back = null;
      p.team = t; p.state = 'quiz'; p.botT = now() + Q.randInt(3000, 7000); p.path = null;
      sendYou(p, why);
      keepBoth(p, dontDraft);
    }
    // w każdej drużynie zawsze jest co najmniej 1 osoba
    function keepBoth(except, prefer) {
      for (const t of ['s', 'p']) {
        if (team(t).length || players.size < 2) continue;
        const others = team(t === 's' ? 'p' : 's').filter(p => p !== except);
        const p = prefer && others.includes(prefer) ? prefer : Q.pick(others.filter(x => x.state !== 'pick').length ? others.filter(x => x.state !== 'pick') : others);
        if (p) changeTeam(p, t, t === 's' ? '🧭 Zabrakło poszukiwaczy — teraz Ty nim jesteś!' : '☠️ Zabrakło piratów — teraz Ty nim jesteś!');
      }
    }
    function spawn(p) {
      let c;
      const back = p.back;
      p.back = null;
      if (back) c = back;
      else if (p.team === 'p') c = { x: Q.pick([2.5, 3.5]) * T, y: Q.randInt(13, 14) * T + 25 };
      else c = place([[chests, CFG.chestDist], [team('p').filter(x => x.state === 'play'), CFG.pirateDist]]);
      p.x = c.x; p.y = c.y; p.state = 'play'; p.shield = now() + (back ? CFG.shieldPick : CFG.shieldSpawn); p.movedAt = now(); p.path = null;
      sendYou(p);
    }

    function add(id, info, bot) {
      const s = team('s').length, t = team('p').length;
      const p = {
        id, n: nextN++, name: info.name, avatar: info.avatar, bot: !!bot, coins: 0,
        team: s < t ? 's' : t < s ? 'p' : Q.pick(['s', 'p']),
        state: 'quiz', x: SHIP.x, y: SHIP.y, carry: false, shield: 0, offer: null, movedAt: 0,
        botT: now() + Q.randInt(5000, 10000), path: null
      };
      players.set(id, p);
      return p;
    }
    function fillBots() {
      const humans = all().filter(p => !p.bot).length;
      const want = !humans ? 0 : api.solo ? CFG.botsSolo + 1 : humans === 1 ? CFG.minPlayers : 0;
      const names = ['Bot Kuba', 'Bot Ola', 'Bot Maks', 'Bot Zosia', 'Bot Tymek', 'Bot Iga'], av = ['kot', 'panda.8', 'robot', 'zaba', 'sowa.7', 'smok'];
      if (!want) all().forEach(p => { if (p.bot) { players.delete(p.id); if (p.carry) chestGone(); } });   // są prawdziwi gracze — boty znikają
      while (players.size < want) { add('bot' + botNo, { name: names[botNo % 6], avatar: av[botNo % 6] }, true); botNo++; }
    }

    // --- boty ---
    function route(p, goal) {               // najkrótsza droga po polach
      const sx = Math.floor(p.x / T), sy = Math.floor(p.y / T), gx = Math.floor(goal.x / T), gy = Math.floor(goal.y / T);
      const prev = new Int32Array(W * H).fill(-1), q = [gy * W + gx];
      prev[q[0]] = q[0];
      for (let i = 0; i < q.length; i++) {
        const c = q[i], x = c % W, y = (c - x) / W;
        if (x === sx && y === sy) break;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const k = (y + b) * W + x + a;
          if (!SOLID[at(x + a, y + b)] && prev[k] < 0) { prev[k] = c; q.push(k); }
        }
      }
      const out = [];
      let c = sy * W + sx;
      if (prev[c] < 0) return null;
      for (let i = 0; i < 12 && prev[c] !== c; i++) { c = prev[c]; out.push(mid([c % W, Math.floor(c / W)])); }
      if (out.length < 12) out.push({ x: goal.x, y: goal.y });
      return out;
    }
    const nearest = (p, list) => list.reduce((b, o) => (!b || dist(p, o) < dist(p, b) ? o : b), null);
    function botThink(p) {
      const t = now();
      if (p.state === 'quiz') { if (t > p.botT) spawn(p); return; }
      if (p.state === 'pick') { if (p.offer && t > p.offer.until - CFG.pickTimeout + 1800) pick(p, Q.randInt(0, 2)); return; }
      if (t < p.botT) return;
      p.botT = t + Q.randInt(500, 900);
      let goal;
      if (p.team === 's') {
        const danger = nearest(p, team('p').filter(x => x.state === 'play' && !x.carry));
        if (danger && dist(p, danger) < 210) { for (let i = 0; i < 8; i++) { const c = mid(Q.pick(LAND)); if (!goal || dist(c, danger) - dist(c, p) > dist(goal, danger) - dist(goal, p)) goal = c; } }
        else goal = nearest(p, chests);
      } else if (p.carry) goal = { x: 3 * T, y: 14.5 * T };
      else {
        const prey = nearest(p, team('s').filter(x => x.state === 'play' && x.shield < t)), ch = nearest(p, chests);
        goal = p.n % 2 && prey ? prey : ch || prey;
      }
      p.path = goal ? route(p, goal) : null;
    }
    function botMove(p, dt) {
      if (p.state !== 'play' || !p.path || !p.path.length) return;
      let left = (p.carry ? CFG.speed.carry : CFG.speed[p.team]) * 0.72 * dt;
      while (left > 0 && p.path.length) {
        const g = p.path[0], d = dist(p, g);
        if (d <= left) { p.x = g.x; p.y = g.y; left -= d; p.path.shift(); }
        else { p.x += (g.x - p.x) / d * left; p.y += (g.y - p.y) / d * left; left = 0; }
      }
    }

    // --- jeden krok świata ---
    function step() {
      if (stopped) return;
      const t = now(), dt = Math.min(0.3, (t - lastStep) / 1000);
      lastStep = t;
      all().forEach(p => {
        if (p.bot) { botThink(p); botMove(p, dt); }
        else if (p.state === 'pick' && p.offer && t > p.offer.until) pick(p, Q.randInt(0, 2));
      });
      waiting = waiting.filter(w => { if (w > t) return true; return false; });
      while (chests.length + waiting.length < chestGoal()) spawnChest();

      const live = p => p.state === 'play';
      // dotknięcia
      for (const s of team('s')) for (const p of team('p')) {
        if (!live(s) || !live(p) || s.team !== 's' || p.team !== 'p' || dist(s, p) > CFG.touch) continue;
        if (p.carry) {                       // odbity skarb: monety x2
          p.carry = false; p.shield = t + 2000; chestGone();
          setCoins(s, doubled(s.coins)); s.shield = t + CFG.shieldSpawn;
          say(s, '✨ Odbity skarb! Twoje monety x2', 'good');
          say(p, '💥 ' + s.name + ' odbija Ci skarb!', 'bad');
        } else if (s.shield < t && p.shield < t) {
          setCoins(p, p.coins + CFG.catchBonus);
          say(p, '☠️ Złapany: ' + s.name + '! +' + CFG.catchBonus, 'good');
          changeTeam(s, 'p', '☠️ Złapał Cię ' + p.name + ' — teraz jesteś piratem!', p);
        }
      }
      // skrzynie i statek
      for (const p of players.values()) {
        if (!live(p)) continue;
        if (p.carry) { if (onShip(p.x, p.y)) { p.carry = false; chestGone(); offer(p); } continue; }
        const c = chests.find(o => dist(o, p) < CFG.grab);
        if (!c) continue;
        chests = chests.filter(o => o !== c);
        if (p.team === 's') { chestGone(); offer(p); }
        else { p.carry = true; say(p, '📦 Masz skarb! Zanieś go na statek', 'good'); }
      }
      if (t - lastSnap >= 90) {
        lastSnap = t;
        everyone({ k: 's', p: all().filter(p => p.state !== 'quiz').map(snap), c: chests.map(c => [c.x, c.y]) });
      }
    }
    const snap = p => [p.n, Math.round(p.x), Math.round(p.y), p.team === 'p' ? 1 : 0, p.carry ? 1 : 0, p.shield > now() ? 1 : 0, p.state === 'pick' ? 1 : 0];

    const timer = api.manual ? 0 : setInterval(step, 50);
    return {
      step, players, get chests() { return chests; }, set chests(v) { chests = v; },
      changeTeam, setCoins,
      join(id, info) { const p = add(id, info); fillBots(); keepBoth(null); roster(); return p; },
      leave(id) {
        const p = players.get(id);
        if (!p) return;
        players.delete(id);
        if (p.carry) chestGone();
        fillBots(); keepBoth(null); roster();
      },
      msg(id, m) {
        const p = players.get(id);
        if (!p || stopped) return;
        if (m.k === 'hello') {
          tell(p, { k: 'r', p: all().map(x => [x.n, x.name, x.avatar]) });
          tell(p, { k: 'c', coins: p.coins });
          sendYou(p);
        } else if (m.k === 'ready') { if (p.state === 'quiz') spawn(p); }
        else if (m.k === 'pick') { if (p.offer && m.id === p.offer.id) pick(p, m.i | 0); }
        else if (m.k === 'm' && p.state === 'play') {
          const x = Number(m.x), y = Number(m.y), t = now();
          const max = (p.carry ? CFG.speed.carry : CFG.speed[p.team]) * Math.min(3, (t - p.movedAt) / 1000) * 1.5 + 60;
          if (!isFinite(x) || !isFinite(y) || solidAt(x, y) || dist(p, { x, y }) > max) tell(p, { k: 'tp', x: Math.round(p.x), y: Math.round(p.y) });
          else { p.x = x; p.y = y; p.movedAt = t; }
        }
        // karta hosta w tle zwalnia zegary — krok robimy też przy wiadomościach graczy
        if (now() - lastStep > 70) step();
      },
      view: el => hostView(el, () => ({
        chests: chests.map(c => [c.x, c.y]),
        players: all().filter(p => p.state !== 'quiz').map(p => ({ n: p.n, name: p.name, avatar: p.avatar, x: p.x, y: p.y, pirate: p.team === 'p', carry: p.carry, shield: p.shield > now(), busy: p.state === 'pick' })),
        count: [team('s').length, team('p').length]
      })),
      stop() { stopped = true; clearInterval(timer); }
    };
  }

  // ====== rysowanie ======
  const EMO = '"Noto Emoji", sans-serif';
  let ground = null;
  function loadFont(chars, done) {
    ground = ground || paintGround();
    if (!document.fonts || !document.fonts.load) return;
    document.fonts.load('700 30px "Noto Emoji"', chars || '☠').then(() => { ground = paintGround(); if (done) done(); }).catch(() => {});
  }
  function paintGround() {
    const cv = document.createElement('canvas');
    cv.width = W * T; cv.height = H * T;
    const g = cv.getContext('2d');
    let seed = 99;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    g.fillStyle = '#f7e6c6'; g.fillRect(0, 0, cv.width, cv.height);
    for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > 0.5 ? '#efd9b0' : '#fcefd6'; g.beginPath(); g.ellipse(rnd() * cv.width, rnd() * cv.height, 3 + rnd() * 9, 2 + rnd() * 4, 0, 0, 7); g.fill(); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = at(x, y), X = x * T, Y = y * T;
      if (v === PAVE || v === COL || v === FOUNT || v === WALL) {
        g.fillStyle = ['#e9d8b8', '#e4d1ad', '#eddfc3'][Math.floor(rnd() * 3)];
        g.fillRect(X + 1, Y + 1, T - 2, T - 2);
        if (rnd() < 0.2) { g.strokeStyle = '#cdb78f'; g.lineWidth = 2; g.beginPath(); g.moveTo(X + 8 + rnd() * 30, Y + 4); g.lineTo(X + 8 + rnd() * 30, Y + 25); g.lineTo(X + 8 + rnd() * 30, Y + 45); g.stroke(); }
        if (rnd() < 0.1) { g.fillStyle = '#b9c48a'; g.beginPath(); g.arc(X + rnd() * 50, Y + rnd() * 50, 5, 0, 7); g.fill(); }
      }
      if (v === WATER || v === DECK) { g.fillStyle = '#8fd0de'; g.fillRect(X, Y, T, T); if (rnd() < 0.35) { g.strokeStyle = '#c4e9f0'; g.lineWidth = 3; g.beginPath(); g.arc(X + 25, Y + 34, 12, 3.7, 5.7); g.stroke(); } }
    }
    g.fillStyle = '#fff6e0'; g.fillRect(6 * T - 6, 0, 9, cv.height);
    ship(g);
    // ściany od góry do dołu, żeby cień padał dobrze
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = at(x, y), X = x * T, Y = y * T;
      if (v === WALL) {
        const up = 6 + Math.floor(rnd() * 8);
        g.fillStyle = 'rgba(90,60,20,.18)'; g.fillRect(X + 4, Y + 6, T + 2, T + 2);
        g.fillStyle = '#a08a66'; g.fillRect(X, Y, T, T);
        g.fillStyle = '#cdb88f'; g.fillRect(X, Y - up, T, T - 8);
        g.strokeStyle = '#b29d75'; g.lineWidth = 2; g.strokeRect(X + 1, Y - up + 1, T - 2, T - 10);
        g.beginPath(); g.moveTo(X, Y - up + 20); g.lineTo(X + T, Y - up + 20); g.moveTo(X + 16 + rnd() * 18, Y - up); g.lineTo(X + 25, Y - up + 20); g.stroke();
        if (rnd() < 0.3) { g.fillStyle = '#8aa15a'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(X + rnd() * 50, Y - up + rnd() * 30, 4 + rnd() * 4, 0, 7); g.fill(); } }
      } else if (v === COL) {
        g.fillStyle = 'rgba(90,60,20,.2)'; g.beginPath(); g.arc(X + 29, Y + 30, 22, 0, 7); g.fill();
        g.fillStyle = '#a8946e'; g.beginPath(); g.arc(X + 25, Y + 25, 22, 0, 7); g.fill();
        g.fillStyle = '#ece0c6'; g.beginPath(); g.arc(X + 25, Y + 16, 19, 0, 7); g.fill();
        g.strokeStyle = '#c9b78f'; g.lineWidth = 3; g.beginPath(); g.arc(X + 25, Y + 16, 11, 0, 7); g.stroke();
      } else if (v === TREE) {
        g.fillStyle = 'rgba(60,60,20,.2)'; g.beginPath(); g.arc(X + 30, Y + 32, 24, 0, 7); g.fill();
        [['#6f8f45', 25, 27, 24], ['#86a856', 20, 19, 16], ['#97b966', 30, 15, 11]].forEach(([c, a, b, r]) => { g.fillStyle = c; g.beginPath(); g.arc(X + a, Y + b, r, 0, 7); g.fill(); });
      }
    }
    const fx = 23 * T, fy = 14 * T;
    g.fillStyle = '#a8946e'; g.beginPath(); g.arc(fx, fy + 4, 50, 0, 7); g.fill();
    g.fillStyle = '#e6d8b8'; g.beginPath(); g.arc(fx, fy - 2, 49, 0, 7); g.fill();
    g.fillStyle = '#8fd0de'; g.beginPath(); g.arc(fx, fy, 37, 0, 7); g.fill();
    g.fillStyle = '#e6d8b8'; g.beginPath(); g.arc(fx, fy - 4, 12, 0, 7); g.fill();
    return cv;
  }
  function ship(g) {
    g.fillStyle = '#7a4a21';
    g.beginPath(); g.moveTo(150, 455); g.quadraticCurveTo(232, 520, 214, 600); g.lineTo(214, 830); g.quadraticCurveTo(212, 880, 180, 892); g.lineTo(120, 892); g.quadraticCurveTo(88, 880, 86, 830); g.lineTo(86, 600); g.quadraticCurveTo(68, 520, 150, 455); g.fill();
    g.fillStyle = '#b9793d';
    g.beginPath(); g.moveTo(150, 478); g.quadraticCurveTo(214, 530, 201, 600); g.lineTo(201, 830); g.quadraticCurveTo(200, 868, 176, 878); g.lineTo(124, 878); g.quadraticCurveTo(100, 868, 99, 830); g.lineTo(99, 600); g.quadraticCurveTo(86, 530, 150, 478); g.fill();
    g.fillRect(200, 652, 104, 96);
    g.strokeStyle = '#9a6029'; g.lineWidth = 2;
    for (let y = 530; y < 875; y += 18) { g.beginPath(); g.moveTo(100, y); g.lineTo(200, y); g.stroke(); }
    for (let x = 216; x < 304; x += 18) { g.beginPath(); g.moveTo(x, 652); g.lineTo(x, 748); g.stroke(); }
    // żagiel z czaszką (na dziobie, nie zasłania pokładu)
    g.fillStyle = '#2b2118'; g.beginPath(); g.moveTo(84, 478); g.quadraticCurveTo(150, 452, 216, 478); g.lineTo(208, 560); g.quadraticCurveTo(150, 540, 92, 560); g.fill();
    g.fillStyle = '#fff'; g.font = '700 48px ' + EMO; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('☠', 150, 512);
  }
  function drawChest(g, x, y, k) {
    g.save(); g.translate(x, y); g.scale(k, k);
    g.fillStyle = 'rgba(60,40,10,.25)'; g.beginPath(); g.ellipse(2, 14, 19, 6, 0, 0, 7); g.fill();
    g.fillStyle = '#8a4f1d'; g.fillRect(-17, -2, 34, 16);
    g.fillStyle = '#b36a2b'; g.beginPath(); g.moveTo(-17, -2); g.quadraticCurveTo(-16, -16, 0, -16); g.quadraticCurveTo(16, -16, 17, -2); g.fill();
    g.fillStyle = '#ffc93c'; g.fillRect(-17, -4, 34, 4); g.fillRect(-12, -14, 4, 28); g.fillRect(8, -14, 4, 28); g.fillRect(-4, -5, 8, 9);
    g.restore();
  }
  const HOLD = { lift: 0, tilt: 0, sx: 1, sy: 1 };
  function drawMan(g, p, mine, time) {
    const x = p.rx, y = p.ry, a = p.pose || HOLD;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(60,40,10,.25)'; g.beginPath(); g.ellipse(x, y + 18, Math.max(5, 18 - a.lift * 0.4), 6, 0, 0, 7); g.fill();
    if (mine) { g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(x, y, 27, 0, 7); g.stroke(); g.strokeStyle = '#22a35a'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 27, 0, 7); g.stroke(); }
    // pirat zawsze wygląda jak pirat, poszukiwacz — tak, jak sobie wybrał
    const img = Q.skins.image(p.pirate ? 'pirat' : p.avatar);
    if (img.complete && img.naturalWidth) { g.save(); g.translate(x, y + 21 - a.lift); g.rotate(a.tilt); g.scale(a.sx, a.sy); g.drawImage(img, -25, -48, 50, 50); g.restore(); }
    if (p.carry) drawChest(g, x - a.tilt * 60, y - 40 - a.lift * 1.4, 0.95);
    if (p.shield) { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3; g.fillStyle = 'rgba(143,208,222,.28)'; g.beginPath(); g.arc(x, y - 2, 31 + Math.sin(time / 140) * 2, 0, 7); g.fill(); g.stroke(); }
    if (p.busy) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 24, y - 30, 13, 0, 7); g.fill(); g.fillStyle = '#ff7a00'; g.font = '900 18px Nunito, sans-serif'; g.fillText('?', x + 24, y - 29); }
    g.font = '900 14px Nunito, sans-serif'; g.lineWidth = 4; g.strokeStyle = p.pirate ? '#fff' : '#2b2118'; g.lineJoin = 'round';
    g.strokeText(p.name, x, y + 34); g.fillStyle = p.pirate ? '#d81e2c' : '#fff'; g.fillText(p.name, x, y + 34);   // pirat: czerwony nick, poszukiwacz: biały
    g.globalAlpha = 1;
  }
  // ====== żywa mapa: fale, fontanna, chmury, mewy, kurz, wybuchy (tylko wygląd) ======
  const SEA = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < 6; x++) if (at(x, y) === WATER && (x * 7 + y * 5) % 3 === 0) SEA.push([(x + 0.5) * T, (y + 0.5) * T]);
  function createLife() {
    const men = new Map(), boxes = new Map(), bits = [], rings = [], calm = Q.fx.calm, rnd = (a, b) => a + Math.random() * (b - a);
    let last = 0, ready = false;
    const bit = (x, y, o) => { if (!calm && bits.length < 260) bits.push(Object.assign({ x, y, vx: rnd(-60, 60), vy: rnd(-90, -10), g: 160, r: rnd(3, 6), t: 0, life: rnd(0.4, 0.8), c: '#e0c79a' }, o)); };
    const pop = (x, y, n, cs, v) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = rnd(0.3, 1) * v; bit(x, y, { vx: Math.cos(a) * q, vy: Math.sin(a) * q - 60, c: Q.pick(cs), r: rnd(3, 8), life: rnd(0.5, 1) }); } if (!calm) rings.push({ x, y, t: 0, c: cs[0] }); };
    const GOLD = ['#ffd93d', '#ffc93c', '#fff1b0'], DARK = ['#2b2118', '#d81e2c', '#ff7a00', '#8a7a68'], SKY = ['#ffffff', '#ffd27a', '#8fd0de'];
    function update(chests, ps, time) {
      const dt = Math.max(0, Math.min(0.05, (time - last) / 1000)); last = time;
      const seen = new Set();
      ps.forEach(p => {
        seen.add(p.n);
        let m = men.get(p.n);
        if (!m) { m = { x: p.rx, y: p.ry, walk: 0, v: 0, dir: 0, land: ready ? 0 : 1, pirate: p.pirate, carry: p.carry, dust: 0 }; men.set(p.n, m); if (ready) pop(p.rx, p.ry, 14, SKY, 170); }
        const dx = p.rx - m.x, dy = p.ry - m.y, d = Math.hypot(dx, dy), jump = d > 120;
        m.x = p.rx; m.y = p.ry;
        const v = jump || !dt ? 0 : Math.min(1, d / dt / 110);
        m.v += (v - m.v) * 0.25; m.dir += ((jump ? 0 : Math.max(-1, Math.min(1, dx / Math.max(0.5, d)))) * m.v - m.dir) * 0.2;
        m.walk += m.v * dt * 13; m.land = Math.min(1, m.land + dt * 2.6);
        if (m.pirate !== p.pirate) { m.pirate = p.pirate; m.land = 0; pop(p.rx, p.ry, 34, p.pirate ? DARK : SKY, 300); }
        if (m.carry !== p.carry) { m.carry = p.carry; pop(p.rx, p.ry - 30, 20, GOLD, 220); }
        m.dust += m.v * dt * 9;
        if (m.dust > 1) { m.dust = 0; bit(p.rx - dx, p.ry + 17, { vy: rnd(-26, -6), vx: rnd(-20, 20), g: 0, grow: 1 }); }
        if (p.carry && Math.random() < dt * 14) bit(p.rx + rnd(-18, 18), p.ry - 45, { c: Q.pick(GOLD), g: 70, vy: -20, star: 1 });
        if (calm) { p.pose = HOLD; return; }
        const step = Math.abs(Math.sin(m.walk)), idle = Math.sin(time / 420 + p.n) * 0.025 * (1 - m.v), q = m.land;
        const fall = (1 - q) * (1 - q), squash = q < 1 ? Math.sin(q * 12) * 0.28 * (1 - q) : 0;
        p.pose = { lift: step * 9 * m.v + fall * 46, tilt: m.dir * 0.16 + Math.sin(m.walk) * 0.1 * m.v, sx: 1 - idle + squash - step * 0.05 * m.v, sy: 1 + idle - squash + step * 0.07 * m.v };
      });
      men.forEach((m, n) => { if (!seen.has(n)) { men.delete(n); pop(m.x, m.y, 12, SKY, 150); } });
      const now = new Set(chests.map(c => c[0] + ',' + c[1]));
      chests.forEach(c => { const k = c[0] + ',' + c[1]; if (!boxes.has(k)) boxes.set(k, { x: c[0], y: c[1], t: ready ? 0 : 1, hit: !ready }); });
      boxes.forEach((b, k) => {
        if (!now.has(k)) { boxes.delete(k); pop(b.x, b.y, 24, GOLD, 240); return; }
        b.t = Math.min(1, b.t + dt * 1.7);
        if (b.t === 1 && !b.hit) { b.hit = true; for (let i = 0; i < 8; i++) bit(b.x + rnd(-16, 16), b.y + 12, { vy: rnd(-30, -5), vx: rnd(-70, 70), g: 0, grow: 1 }); }
      });
      if (chests.length || ps.length) ready = true;
      for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.t > b.life) bits.splice(i, 1); }
      for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt * 2) > 1) rings.splice(i, 1);
    }
    function under(g, time) {                // pod postaciami: fale, fontanna, bandera
      if (calm) return;
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.lineCap = 'round';
      SEA.forEach(([x, y]) => { const k = (time / 2600 + x * 0.013 + y * 0.021) % 1; g.globalAlpha = Math.sin(k * Math.PI) * 0.8; g.beginPath(); g.arc(x + k * 16 - 8, y + 10, 11, 3.7, 5.7); g.stroke(); });
      g.globalAlpha = 1;
      // piana na plaży
      g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(6 * T - 14, 0);
      for (let y = 0; y <= H * T; y += 20) g.lineTo(y >= 640 && y <= 760 ? 6 * T - 14 : 6 * T - 2 + Math.sin(y / 46 + time / 700) * 5 + Math.sin(time / 1300) * 4, y);
      g.lineTo(6 * T - 14, H * T); g.fill();
      const fx = 23 * T, fy = 14 * T;
      for (let i = 0; i < 3; i++) { const k = (time / 1800 + i / 3) % 1; g.globalAlpha = 1 - k; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(fx, fy, 13 + k * 22, 0, 7); g.stroke(); }
      for (let i = 0; i < 14; i++) { const k = (time / 900 + i / 14) % 1, a = i * 2.4; g.globalAlpha = 1 - k * 0.6; g.fillStyle = i % 2 ? '#fff' : '#c4e9f0'; g.beginPath(); g.arc(fx + Math.cos(a) * k * 27, fy - 12 - Math.sin(k * Math.PI) * 38 + k * 12, 3.4, 0, 7); g.fill(); }
      g.globalAlpha = 1;
      // czarna bandera na rufie
      g.strokeStyle = '#4a2b14'; g.lineWidth = 5; g.beginPath(); g.moveTo(150, 866); g.lineTo(150, 800); g.stroke();
      g.fillStyle = '#d81e2c'; g.beginPath(); g.moveTo(150, 800);
      for (let i = 0; i <= 8; i++) g.lineTo(150 + i * 5.5, 800 + Math.sin(time / 130 - i * 0.8) * i * 0.6);
      for (let i = 8; i >= 0; i--) g.lineTo(150 + i * 5.5, 826 + Math.sin(time / 130 - i * 0.8) * i * 0.6);
      g.fill();
    }
    function box(g, c, time, k) {            // skrzynia spada z nieba, odbija się i co jakiś czas błyska
      const b = boxes.get(c[0] + ',' + c[1]), t = b && !calm ? b.t : 1;
      const up = t < 0.5 ? (1 - t * 2) * (1 - t * 2) * 260 + (0.5 - t) * 120 : Math.abs(Math.sin((t - 0.5) * 12.57)) * 26 * (1 - t);
      const hop = Math.max(0, Math.sin(time / 480 + c[0])) * 4;
      if (up > 2) { g.fillStyle = 'rgba(60,40,10,.22)'; g.beginPath(); g.ellipse(c[0], c[1] + 14, 18 * t + 4, 5, 0, 0, 7); g.fill(); }
      drawChest(g, c[0], c[1] - up - (calm ? 0 : hop), k);
      const s = (time / 2400 + (c[0] * 7 + c[1] * 3) / 1000) % 1;
      if (!calm && t === 1 && s < 0.22) { const z = Math.sin(s / 0.22 * Math.PI) * 13 * k; g.save(); g.translate(c[0] + 11 * k, c[1] - 12 * k - hop); g.rotate(s * 5); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.7854, q = i % 2 ? z * 0.25 : z; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); g.restore(); }
    }
    function over(g, time) {                 // nad postaciami: kurz, wybuchy, cienie chmur, mewy
      if (calm) return;
      bits.forEach(b => { const k = b.t / b.life; g.globalAlpha = (1 - k) * (b.grow ? 0.6 : 1); g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, b.r * (b.grow ? 0.7 + k * 1.6 : 1 - k * 0.5), 0, 7); g.fill(); });
      rings.forEach(o => { g.globalAlpha = 1 - o.t; g.strokeStyle = o.c; g.lineWidth = 8 * (1 - o.t) + 1; g.beginPath(); g.arc(o.x, o.y, 12 + 60 * Math.sqrt(o.t), 0, 7); g.stroke(); });
      g.globalAlpha = 0.07; g.fillStyle = '#4a3413';
      for (let i = 0; i < 4; i++) { const x = (time * (0.016 + i * 0.004) + i * 620) % (W * T + 700) - 350, y = 180 + i * 330; g.beginPath(); g.ellipse(x, y, 190, 70, 0, 0, 7); g.ellipse(x + 110, y - 45, 110, 65, 0, 0, 7); g.ellipse(x - 90, y - 30, 90, 50, 0, 0, 7); g.fill(); }
      g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round';
      for (let i = 0; i < 3; i++) {
        const x = (time * 0.07 + i * 900) % (W * T + 500) - 250, y = 200 + i * 400 + Math.sin(time / 900 + i) * 60, f = Math.sin(time / 130 + i * 2) * 11;
        g.globalAlpha = 0.16; g.strokeStyle = '#4a3413'; g.beginPath(); g.moveTo(x - 10, y + 70 - f / 2); g.quadraticCurveTo(x + 6, y + 62, x + 12, y + 72); g.quadraticCurveTo(x + 18, y + 62, x + 34, y + 70 - f / 2); g.stroke();
        g.globalAlpha = 1; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(x - 24, y - f); g.quadraticCurveTo(x - 8, y - 9, x, y); g.quadraticCurveTo(x + 8, y - 9, x + 24, y - f); g.stroke();
      }
      g.lineCap = 'butt';
    }
    return { update, under, box, over };
  }
  function drawWorld(g, chests, ps, mineN, time, big, life) {
    life.update(chests, ps, time);
    g.drawImage(ground, 0, 0);
    life.under(g, time);
    chests.forEach(c => life.box(g, c, time, big ? 1.7 : 1.1));
    ps.slice().sort((a, b) => a.ry - b.ry).forEach(p => {
      g.save();
      if (big) { g.translate(p.rx, p.ry); g.scale(1.8, 1.8); g.translate(-p.rx, -p.ry); }   // na ekranie hosta postacie są większe
      drawMan(g, p, p.n === mineN, time);
      g.restore();
    });
    life.over(g, time);
  }
  function smooth(map, list, dt) {          // płynny ruch innych graczy
    const ids = new Set();
    list.forEach(p => {
      ids.add(p.n);
      const o = map.get(p.n), k = Math.min(1, dt * 12);
      if (!o || Math.hypot(o.rx - p.x, o.ry - p.y) > 300) { p.rx = p.x; p.ry = p.y; } else { p.rx = o.rx + (p.x - o.rx) * k; p.ry = o.ry + (p.y - o.ry) * k; }
      map.set(p.n, p);
    });
    map.forEach((v, n) => { if (!ids.has(n)) map.delete(n); });
    return [...map.values()];
  }
  function canvasFit(cv) {
    const d = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, hh = cv.clientHeight;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(hh * d)) { cv.width = Math.round(w * d); cv.height = Math.round(hh * d); }
    return { d, w, h: hh };
  }

  function hostView(el, get) {
    const cv = Q.h('canvas', { class: 'pi-host' }), info = Q.h('div', { class: 'pi-count' });
    el.append(info, cv);
    const pos = new Map(), life = createLife();
    let raf = 0, last = performance.now(), seen = '';
    loadFont('☠');
    (function frame(t) {
      raf = requestAnimationFrame(frame);
      const s = get(), f = canvasFit(cv), g = cv.getContext('2d'), k = f.w / (W * T) * f.d;
      g.setTransform(k, 0, 0, k, 0, 0);
      drawWorld(g, s.chests, smooth(pos, s.players, Math.min(0.1, (t - last) / 1000)), 0, t, true, life);
      last = t;
      if (s.count.join() !== seen) { seen = s.count.join(); info.replaceChildren(Q.h('span', { class: 's' }, '🧭 Poszukiwacze: ' + s.count[0]), Q.h('span', { class: 'p' }, '☠️ Piraci: ' + s.count[1])); }
    })(last);
    return () => cancelAnimationFrame(raf);
  }

  // ====== ekran gracza ======
  const ROLE = {
    s: { icon: '🧭', name: 'Poszukiwacz skarbów', tip: 'Zbieraj skrzynie i uciekaj przed piratami. Dotknij pirata niosącego skarb, a Twoje monety będą x2!' },
    p: { icon: '☠️', name: 'Pirat', tip: 'Łap poszukiwaczy albo zanieś skrzynię na statek. Za skarb na statku zostaniesz poszukiwaczem!' }
  };
  function start(ctx) {
    const h = ctx.h, net = ctx.net;
    const cv = h('canvas', { class: 'pi-canvas' }), mini = h('canvas', { class: 'pi-mini', width: W * 4, height: H * 4 });
    const role = h('div', { class: 'pi-role' }), stickEl = h('div', { class: 'pi-stick' }, h('i'));
    const hint = h('div', { class: 'pi-hint' }, 'Ruch: strzałki lub WASD, a na telefonie przesuwaj palcem');
    ctx.root.classList.add('pi-root');
    ctx.root.append(cv, mini, role, stickEl, hint);

    const self = { n: 0, team: 's', state: '', x: 0, y: 0, carry: false };
    const names = new Map(), pos = new Map(), keys = new Set(), life = createLife();
    let others = [], chests = [], stick = null, asking = false, first = true, offerNow = null, raf = 0, last = performance.now(), sentAt = 0, sentX = 0, sentY = 0, dead = false;

    const setRole = () => { role.className = 'pi-role ' + self.team; role.replaceChildren(h('b', {}, ROLE[self.team].icon + ' ' + ROLE[self.team].name)); };

    // okna (karta roli, pytanie, skrzynki) idą po kolei
    let queue = Promise.resolve();
    const enqueue = fn => { queue = queue.then(() => (dead ? null : fn())).catch(e => console.error(e)); };
    const overlay = (...kids) => { const o = h('div', { class: 'pi-over' }, h('div', { class: 'pi-card' }, ...kids)); ctx.root.append(o); return o; };

    // --- samouczek: pytanie na początku gry, potem 5 animowanych plansz ---
    const man = (x, y, o) => { const w = Math.sin(performance.now() / 75); return Object.assign({ rx: x, ry: y, name: '', avatar: ctx.me.avatar, pirate: false, pose: Q.fx.calm ? null : { lift: Math.abs(w) * 8, tilt: w * 0.09, sx: 1, sy: 1 } }, o); };
    const foe = { name: 'Pirat', avatar: 'lis', pirate: true };
    const LESSONS = [
      { title: '🎮 Jak chodzić', text: 'Na komputerze: strzałki albo WASD. Na telefonie: przesuwaj palcem po mapie.',
        draw: (g, t) => drawMan(g, man(230 + Math.cos(t * 1.6) * 130, 95 + Math.sin(t * 3.2) * 38, { name: 'Ty' }), true, 0) },
      { title: '📦 Zbieraj skrzynie', text: 'Wejdź w skrzynię i wybierz 1 z 3 zakrytych opcji. Potem odpowiedz na pytanie i wracasz na mapę. Wygrywa ten, kto ma najwięcej monet. Uwaga na dynamit: wyrzuca Cię do piratów!',
        draw: (g, t) => { const k = t % 3; if (k < 1.5) drawChest(g, 300, 95, 1.6); else big(g, '+100', 300, 80 - (k - 1.5) * 18, '#22a35a'); drawMan(g, man(90 + Math.min(1, k / 1.5) * 170, 95, { name: 'Ty' }), true, 0); } },
      { title: '☠️ Uciekaj przed piratami', text: 'Jak pirat Cię dotknie, sam stajesz się piratem. Potem odpowiadasz na pytanie i wracasz na mapę.',
        draw: (g, t) => { const k = t % 3.2, c = Math.min(1, k / 1.8); drawMan(g, man(50 + c * 210, 95, foe), false, 0); drawMan(g, man(170 + c * 128, 95, { name: 'Ty', pirate: c >= 1 }), true, 0); } },
      { title: '🚢 Jesteś piratem?', text: 'Łap poszukiwaczy (+' + CFG.catchBonus + ' monet) albo zanieś skrzynię na statek. Za skarb na statku dostajesz monety i znowu jesteś poszukiwaczem.',
        draw: (g, t) => { g.fillStyle = '#8fd0de'; g.fillRect(0, 0, 130, 190); g.fillStyle = '#7a4a21'; g.fillRect(20, 20, 90, 150); g.fillStyle = '#b9793d'; g.fillRect(28, 28, 74, 134); g.fillRect(100, 72, 70, 46); const k = Math.min(1, (t % 3) / 2.2); drawMan(g, man(390 - k * 322, 95, { name: 'Ty', pirate: true, carry: true }), true, 0); } },
      { title: '✨ Odbij skarb', text: 'Widzisz pirata, który niesie skrzynię? Dotknij go jako poszukiwacz, a Twoje monety będą x2!',
        draw: (g, t) => { const k = t % 3, c = Math.min(1, k / 1.5); drawMan(g, man(330 - c * 60, 95, Object.assign({ carry: c < 1 }, foe)), false, 0); drawMan(g, man(70 + c * 158, 95, { name: 'Ty' }), true, 0); if (c >= 1) big(g, 'x2', 228, 52 - (k - 1.5) * 14, '#22a35a'); } }
    ];
    function big(g, text, x, y, color) {
      g.font = '900 34px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.lineWidth = 7; g.strokeStyle = '#fff'; g.strokeText(text, x, y); g.fillStyle = color; g.fillText(text, x, y);
    }
    const askTutorial = () => new Promise(done => {
      const end = v => { o.remove(); done(v); };
      const o = overlay(h('div', { class: 'big-emoji' }, '☠️'), h('h2', {}, 'Chcesz samouczek?'),
        h('p', { class: 'muted' }, 'Krótko pokażę zasady gry.' + (ctx.solo ? '' : ' Uwaga: czas gry już leci.')),
        h('div', { class: 'btn-row' }, h('button', { class: 'btn big', onclick: () => end(true) }, 'Tak, pokaż'), h('button', { class: 'btn big ghost', onclick: () => end(false) }, 'Nie, gram!')));
    });
    const tutorial = () => new Promise(done => {
      let i = 0, tr = 0, t0 = performance.now();
      const d = Math.min(2, window.devicePixelRatio || 1);
      const pic = h('canvas', { class: 'pi-lesson', width: 460 * d, height: 190 * d }), title = h('h2'), text = h('p'), dots = h('div', { class: 'pi-dots' }), row = h('div', { class: 'btn-row' });
      const o = overlay(title, pic, text, dots, row);
      const end = () => { cancelAnimationFrame(tr); o.remove(); done(); };
      function show() {
        const l = LESSONS[i], lastOne = i === LESSONS.length - 1;
        t0 = performance.now();
        title.replaceChildren(h('span', {}, l.title)); text.textContent = l.text;
        dots.replaceChildren(...LESSONS.map((_, k) => h('i', { class: k === i ? 'on' : '' })));
        row.replaceChildren(...[
          i ? h('button', { class: 'btn ghost', onclick: () => { i--; show(); } }, 'Wstecz') : null,
          h('button', { class: 'btn big', onclick: () => { if (lastOne) end(); else { i++; show(); } } }, lastOne ? 'Gramy!' : 'Dalej'),
          lastOne ? null : h('button', { class: 'btn ghost', onclick: end }, 'Pomiń')].filter(Boolean));
      }
      (function loop(t) {
        if (dead) return;
        tr = requestAnimationFrame(loop);
        const g = pic.getContext('2d');
        g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#f7e6c6'; g.fillRect(0, 0, 460, 190);
        LESSONS[i].draw(g, Math.max(0, t - t0) / 1000);
      })(t0);
      show();
    });

    async function quizFlow(why, quick) {
      if (first) {
        ctx.pause(true);
        if (await askTutorial()) await tutorial();
        ctx.pause(false);
        if (dead) return;
      }
      if (!quick || first) await roleCard(why);
      first = false;
      while (!dead) { const a = await ctx.ask(); if (a.correct) break; }
      asking = false;
      if (!dead) net.send({ k: 'ready' });
    }
    async function roleCard(why) {
      const r = ROLE[self.team];
      const o = overlay(h('div', {}, Q.skins.el(self.team === 'p' ? 'pirat' : ctx.me.avatar, '', true)), why ? h('p', { class: 'pi-why' }, why) : null,
        h('h2', {}, r.icon + ' ' + (first ? 'Jesteś: ' : 'Teraz: ') + r.name), h('p', {}, r.tip), h('p', { class: 'muted' }, 'Odpowiedz dobrze na pytanie, żeby wejść na mapę.'));
      o.firstChild.classList.add('role');
      Q.fx.burstEl(o.firstChild, { n: 40, power: 640, colors: self.team === 'p' ? ['#2b2118', '#d81e2c', '#ff7a00'] : Q.fx.ORANGE });
      await ctx.sleep(first ? 4000 : 2600);
      o.remove();
    }

    function showOffer(of) {
      return new Promise(done => {
        if (of.cancel) return done();
        const row = h('div', { class: 'sk-row' });
        const o = overlay(h('h2', {}, of.ship ? '🚢 Skarb na statku! Wybierz jedną:' : '📦 Otwierasz skrzynię! Wybierz jedną:'), row);
        let sent = false;
        const bs = [0, 1, 2].map(i => h('button', { class: 'sk-chest', onclick: () => { if (sent || of.res) return; sent = true; net.send({ k: 'pick', id: of.id, i }); } }, h('span', { class: 'sk-icon' }, '📦')));
        row.append(...bs);
        of.show = () => {
          if (of.cancel) { o.remove(); return done(); }
          const r = of.res;
          bs.forEach((b, i) => {             // odsłania się tylko wybrana
            b.disabled = true;
            if (i !== r.i) return b.classList.add('other');
            b.replaceChildren(h('span', { class: 'sk-icon' }, r.icon), h('span', { class: 'sk-label' }, r.label));
            b.classList.add('picked', r.good ? 'good' : 'bad');
          });
          const hit = bs[r.i], c = Q.fx.center(hit);
          if (/Dynamit/.test(r.label)) { Q.fx.flash('boom'); Q.fx.quake(ctx.root, 26); Q.fx.smoke(c.x, c.y, 26); Q.fx.burst(c.x, c.y, { n: 60, power: 900, colors: ['#ff5a1f', '#ffd93d', '#2b2118'] }); }
          else if (r.good) Q.fx.burst(c.x, c.y, { n: 40, power: 560, up: 300, kinds: ['coin', 'coin', 'star'], colors: Q.fx.GOLD, size: [12, 22] });
          setTimeout(() => { o.remove(); done(); }, 1400);
        };
        if (of.res) of.show();
      });
    }

    net.onMsg(m => {
      if (dead) return;
      if (m.k === 's') {
        chests = m.c;
        others = m.p.map(a => { const i = names.get(a[0]) || ['?', 'lis']; return { n: a[0], name: a[0] === self.n ? ctx.me.name : i[0], avatar: i[1], x: a[1], y: a[2], pirate: !!a[3], carry: !!a[4], shield: !!a[5], busy: !!a[6] }; });
        const mine = others.find(p => p.n === self.n);
        self.carry = !!(mine && mine.carry);
      } else if (m.k === 'r') {
        names.clear(); m.p.forEach(a => names.set(a[0], [a[1], a[2]]));
      } else if (m.k === 'c') ctx.setScore(m.coins);
      else if (m.k === 'msg') ctx.toast(m.text, m.kind);
      else if (m.k === 'tp') { self.x = m.x; self.y = m.y; }
      else if (m.k === 'offer') {
        self.state = 'pick'; offerNow = { id: m.id, ship: m.ship }; const of = offerNow; enqueue(() => showOffer(of));
      } else if (m.k === 'res') {
        const of = offerNow;
        if (!of || of.id !== m.id) return;
        if (m.cancel) of.cancel = true; else of.res = m;
        if (of.show) of.show();
      } else if (m.k === 'you') {
        if (self.n && self.team !== m.team) { Q.fx.flash(m.team === 'p' ? 'bad' : 'good'); Q.fx.quake(ctx.root, 14); }
        self.n = m.n; self.team = m.team; self.state = m.state; self.x = m.x; self.y = m.y;
        setRole();
        if (m.state === 'quiz') {
          self.carry = false;
          if (!asking) { asking = true; enqueue(() => quizFlow(m.why, m.quick)); } else if (m.why) ctx.toast(m.why);
        }
      }
    });

    // --- sterowanie ---
    const KEY = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
    const typing = e => e.target && /INPUT|TEXTAREA/.test(e.target.tagName);
    const down = e => { const k = KEY[e.code]; if (!k || typing(e)) return; if (self.state === 'play') e.preventDefault(); keys.add(k); hint.remove(); };
    const up = e => { const k = KEY[e.code]; if (k) keys.delete(k); };
    const blur = () => { keys.clear(); stick = null; stickEl.classList.remove('on'); };
    document.addEventListener('keydown', down); document.addEventListener('keyup', up); window.addEventListener('blur', blur);
    cv.onpointerdown = e => {
      e.preventDefault(); hint.remove();
      try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      const b = cv.getBoundingClientRect();
      stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
      stickEl.style.left = (e.clientX - b.left) + 'px'; stickEl.style.top = (e.clientY - b.top) + 'px';
      stickEl.firstChild.style.transform = ''; stickEl.classList.add('on');
    };
    cv.onpointermove = e => {
      if (!stick || stick.id !== e.pointerId) return;
      const dx = e.clientX - stick.x, dy = e.clientY - stick.y, d = Math.hypot(dx, dy), k = d > 45 ? 45 / d : 1;
      stick.dx = d > 8 ? dx * k / 45 : 0; stick.dy = d > 8 ? dy * k / 45 : 0;
      stickEl.firstChild.style.transform = 'translate(' + dx * k + 'px,' + dy * k + 'px)';
    };
    cv.onpointerup = cv.onpointercancel = e => { if (stick && stick.id === e.pointerId) { stick = null; stickEl.classList.remove('on'); } };

    function move(dt) {
      if (self.state !== 'play') return;
      let dx = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), dy = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0);
      if (!dx && !dy && stick) { dx = stick.dx; dy = stick.dy; }
      const d = Math.hypot(dx, dy);
      if (d) {
        const v = (self.carry ? CFG.speed.carry : CFG.speed[self.team]) * dt / Math.max(1, d);
        slide(self, dx * v, dy * v);
      }
      const t = performance.now();
      if (t - sentAt > 70 && (self.x !== sentX || self.y !== sentY || t - sentAt > 500)) { sentAt = t; sentX = self.x; sentY = self.y; net.send({ k: 'm', x: Math.round(self.x), y: Math.round(self.y) }); }
    }

    function frame(t) {
      if (dead) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.06, (t - last) / 1000);
      last = t;
      move(dt);
      if (!ground) return;
      const f = canvasFit(cv), g = cv.getContext('2d'), k = Math.max(0.7, f.w / 1150, f.h / 680);
      const vw = f.w / k, vh = f.h / k;
      const cam = (p, v, max) => (v >= max ? (max - v) / 2 : Math.max(0, Math.min(max - v, p - v / 2)));
      const cx = cam(self.x, vw, W * T), cy = cam(self.y, vh, H * T);
      const ps = smooth(pos, others.map(p => Object.assign({}, p)), dt);
      const mine = ps.find(p => p.n === self.n);
      if (mine) { mine.rx = self.x; mine.ry = self.y; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#8fd0de'; g.fillRect(0, 0, cv.width, cv.height);
      g.setTransform(k * f.d, 0, 0, k * f.d, -cx * k * f.d, -cy * k * f.d);
      drawWorld(g, chests, ps, self.n, t, false, life);
      if (self.carry) {                      // strzałka do statku
        const a = Math.atan2(SHIP.y - self.y, SHIP.x - self.x);
        g.save(); const far = 62 + Math.abs(Math.sin(t / 220)) * 12; g.translate(self.x + Math.cos(a) * far, self.y + Math.sin(a) * far); g.rotate(a);
        g.fillStyle = '#ff7a00'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(16, 0); g.lineTo(-10, -13); g.lineTo(-4, 0); g.lineTo(-10, 13); g.closePath(); g.stroke(); g.fill(); g.restore();
      }
      // minimapa
      const m = mini.getContext('2d'), z = 4 / T;
      m.drawImage(ground, 0, 0, mini.width, mini.height);
      const dot = (x, y, r, c) => { m.fillStyle = c; m.beginPath(); m.arc(x * z, y * z, r, 0, 7); m.fill(); };
      chests.forEach(c => dot(c[0], c[1], 3, '#a85f00'));
      ps.forEach(p => { if (p.n !== self.n) dot(p.x, p.y, 3, p.pirate ? '#2b2118' : '#ff7a00'); });
      if (self.state === 'play' || self.state === 'pick') { dot(self.x, self.y, 5, '#fff'); dot(self.x, self.y, 3.5, '#22a35a'); }
    }
    setTimeout(() => hint.remove(), 14000);
    loadFont('☠');
    raf = requestAnimationFrame(frame);
    net.send({ k: 'hello' });

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', down); document.removeEventListener('keyup', up); window.removeEventListener('blur', blur);
      ctx.root.classList.remove('pi-root');
    };
  }

  Q.registerMode({
    id: 'piraci', name: 'Piraci', icon: '☠️', color: '#2b2118', unit: 'monet', author: 'tpraglowski',
    desc: 'Ruiny starożytnego miasta, skarby i dwie drużyny. Zbieraj skrzynie, uciekaj przed piratami albo łap poszukiwaczy!',
    world: createWorld, start,
    _test: { reach, LAND, at, SOLID, fits, CFG }
  });
})();
