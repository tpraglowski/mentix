// MENTIX — ekrany, host / gracz (PeerJS), uruchamianie trybów gry.
(function () {
  'use strict';
  const { h, shuffle, fmt, fx } = Q;
  const app = document.getElementById('app');
  const PREFIX = 'quizolandia-v1-';
  const DURATIONS = [2, 3, 5, 7, 10];

  // ---------- ekrany ----------
  let screenCleanups = [];
  let enterT = 0;
  function enter(dx, dy) {                  // animowane wejście nowego ekranu
    app.style.setProperty('--dx', dx + 'px'); app.style.setProperty('--dy', dy + 'px');
    app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter');
    clearTimeout(enterT); enterT = setTimeout(() => app.classList.remove('enter'), 1500);
  }
  function screen(...nodes) {
    document.body.classList.remove('dash', 'playing');
    screenCleanups.forEach(f => { try { f(); } catch (e) { console.error(e); } });
    screenCleanups = [];
    app.replaceChildren(...nodes.filter(n => n != null && n !== false));
    window.scrollTo(0, 0);
    enter(0, 26);
  }
  const onLeave = fn => screenCleanups.push(fn);
  // motyw kolorów strony na czas gry (np. niebieski w KuponeŻach); null = zwykły pomarańczowy
  const BLUE = ['#1f6fff', '#5fb0ff', '#ffd93d', '#9ccbff', '#0b49c9', '#ffffff'], WARM = fx.ORANGE.slice();
  function setTheme(id) {
    id = id === 'kupon' ? id : '';
    if ((document.body.dataset.theme || '') === id) return;
    document.body.dataset.theme = id;
    fx.ORANGE.splice(0, fx.ORANGE.length, ...(id ? BLUE : WARM));
    if (id && !fx.calm) { const w = h('div', { class: 'kz-wave', 'aria-hidden': 'true' }); document.body.append(w); setTimeout(() => w.remove(), 950); }
  }

  // sesja sieciowa (host albo gracz) — przeżywa zmianę ekranów
  let session = null;
  function endSession() {
    if (session) { const s = session; session = null; try { s.dispose(); } catch (e) { console.error(e); } }
  }

  document.getElementById('logo').onclick = e => { e.preventDefault(); go('odkrywaj'); };

  const btn = (label, onclick, cls) => h('button', { class: 'btn ' + (cls || ''), onclick }, label);
  const back = fn => h('button', { class: 'back', onclick: fn }, '← Wróć');
  function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); el.focus(); }
  const mmss = ms => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const pytan = n => n + ' ' + (n === 1 ? 'pytanie' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) ? 'pytania' : 'pytań');
  const joinUrl = pin => location.origin + location.pathname.replace(/index\.html$/, '') + '?pin=' + pin;
  function qrSvg(text) {
    if (typeof qrcode === 'undefined') return null;
    const qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    const box = document.createElement('div');
    box.innerHTML = qr.createSvgTag({ cellSize: 8, margin: 2, scalable: true });
    return box.firstElementChild;
  }
  function showBigQr(pin) {
    const svg = qrSvg(joinUrl(pin));
    if (!svg) return;
    const ov = h('div', { class: 'qr-big', onclick: () => ov.remove() },
      h('div', { class: 'qr-big-card' },
        h('div', { class: 'qr-big-code' }, svg),
        h('div', { class: 'big-pin' }, pin.slice(0, 3) + ' ' + pin.slice(3)),
        h('p', { class: 'muted' }, 'Zeskanuj aparatem w telefonie · kliknij, żeby zamknąć')));
    document.body.append(ov);
    onLeave(() => ov.remove());
  }
  const findMode = id => Q.modes.find(m => m.id === id);
  let me = loadMe();
  function loadMe() {
    try { const v = JSON.parse(localStorage.getItem('qzl_me') || 'null'); if (v && v.name) { if (!Q.skins.valid(v.avatar)) v.avatar = Q.skins.random(); return v; } } catch (e) {}
    return { name: '', avatar: Q.skins.random() };
  }
  function saveMe() { try { localStorage.setItem('qzl_me', JSON.stringify(me)); } catch (e) {} }

  // ---------- panel z menu (Graj / Odkrywaj / Kreator / Moje zestawy / Ulubione / Admin) ----------
  const SECTIONS = [
    { id: 'graj', label: 'Graj', icon: '🎮', fn: () => play() },
    { id: 'odkrywaj', label: 'Odkrywaj', icon: '🧭', fn: () => discover() },
    { id: 'kreator', label: 'Kreator zestawów', icon: '✏️', fn: () => editQuiz(null) },
    { id: 'moje', label: 'Moje zestawy', icon: '🗂️', fn: () => mySets() },
    { id: 'ulubione', label: 'Ulubione', icon: '⭐', fn: () => favorites() },
    { id: 'admin', label: 'Admin', icon: '🛡️', fn: () => adminPanel(), admin: true },
    { id: 'konto', label: 'Konto', icon: '👤', fn: () => accountScreen(), hidden: true }
  ];
  let current = 'odkrywaj';
  let cloudApi = null;                 // API bazy (cloud.js) albo null
  const isAdmin = () => !!(cloudApi && cloudApi.isAdmin);
  const account = () => (cloudApi && cloudApi.account) || null;
  const side = document.getElementById('side');
  function drawSide() {
    side.replaceChildren(...SECTIONS.filter(sec => !sec.hidden && (!sec.admin || isAdmin())).map(sec => h('a', {
      href: '#' + sec.id, class: 'side-link' + (sec.id === current ? ' on' : '') + (sec.admin ? ' admin-link' : ''), 'data-id': sec.id,
      onclick: e => { e.preventDefault(); go(sec.id); }
    }, h('span', { class: 'side-icon' }, sec.icon), h('span', { class: 'side-label' }, sec.label))));
  }
  drawSide();
  function go(id) {
    endSession();
    let sec = SECTIONS.find(x => x.id === id) || SECTIONS[1];
    if (sec.admin && !isAdmin()) sec = SECTIONS[1];
    sec.fn();
  }
  function home() { go(current); }
  let shownId = '';
  function dash(id, ...nodes) {
    const same = shownId === id && document.body.classList.contains('dash');
    const at = x => SECTIONS.findIndex(q => q.id === x), dir = Math.sign(at(id) - at(shownId));
    setTheme(null);
    screen(...nodes);
    // odświeżenie tej samej strony bez ruchu, inna sekcja wjeżdża z tej strony, po której leży w menu
    if (same) app.classList.remove('enter'); else enter(dir * 80, dir ? 0 : 26);
    shownId = id;
    current = id;
    document.body.classList.add('dash');
    side.querySelectorAll('.side-link').forEach(a => a.classList.toggle('on', a.dataset.id === id));
    if (location.hash !== '#' + id) history.replaceState(null, '', location.pathname + '#' + id);
  }

  // ---------- konto: przycisk w górnym pasku ----------
  const acctBox = document.getElementById('acct');
  function drawAcct() {
    if (!cloudApi) { acctBox.replaceChildren(); return; }
    const a = account();
    acctBox.replaceChildren(a
      ? h('button', { class: 'acct-btn', onclick: () => go('konto') },
        h('span', { class: 'acct-ic' }, '👤'), h('span', { class: 'acct-name' }, a.login),
        a.role === 'admin' ? h('span', { class: 'acct-role' }, '🛡️ Admin') : null)
      : h('button', { class: 'acct-btn login', onclick: () => go('konto') }, h('span', { class: 'acct-ic' }, '👤'), h('span', { class: 'acct-name' }, 'Zaloguj się')));
  }

  // ---------- Graj: dołączanie do gry ----------
  function play() {
    const pin = h('input', { class: 'pin-input', inputmode: 'numeric', maxlength: '7', placeholder: 'PIN gry', autocomplete: 'off' });
    const join = () => { const v = pin.value.replace(/\D/g, ''); if (v.length !== 6) return shake(pin); joinScreen(v); };
    pin.onkeydown = e => { if (e.key === 'Enter') join(); };
    dash('graj',
      h('section', { class: 'hero' },
        h('div', { class: 'big-emoji' }, '🎮'),
        h('h1', {}, 'Dołącz do ', h('span', { class: 'accent' }, 'gry'), '!'),
        h('p', { class: 'lead' }, 'Wpisz PIN, który pokazuje host — albo zeskanuj jego kod QR telefonem.'),
        h('div', { class: 'join-card' }, pin, btn('Dołącz', join, 'big'))),
      h('div', { class: 'play-hint' },
        h('span', { class: 'side-icon' }, '🧭'),
        h('span', {}, 'Chcesz sam poprowadzić grę? Wybierz zestaw w ', h('a', { href: '#odkrywaj', onclick: e => { e.preventDefault(); go('odkrywaj'); } }, 'Odkrywaj'), ' i kliknij „Hostuj”.')));
    setTimeout(() => pin.focus(), 50);
  }

  // ulubione (w tej przeglądarce)
  const FKEY = 'qzl_favs_v1';
  function favs() { try { const v = JSON.parse(localStorage.getItem(FKEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  const isFav = id => favs().includes(id);
  function toggleFav(id) {
    const f = favs(); const i = f.indexOf(id);
    if (i >= 0) f.splice(i, 1); else f.push(id);
    try { localStorage.setItem(FKEY, JSON.stringify(f)); } catch (e) {}
    return i < 0;
  }
  function favButton(q, cls, onChange) {
    const b = h('button', { class: cls, title: 'Dodaj do ulubionych / usuń' });
    const paint = () => {
      const on = isFav(q.id);
      b.classList.toggle('on', on);
      b.replaceChildren(h('span', { class: 'fav-icon' }, '⭐'));
      if (cls.includes('btn')) b.append(on ? ' W ulubionych' : ' Do ulubionych');
    };
    b.onclick = e => { e.stopPropagation(); if (toggleFav(q.id)) fx.burstEl(b, { n: 18, power: 280, kinds: ['star'], colors: fx.GOLD }); cacheFav(q); paint(); if (onChange) onChange(); };
    paint();
    return b;
  }

  // ---------- wspólna baza: zestawy (publiczne + konta) ----------
  const newSetId = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const isOwn = q => Q.quizzes.loadOwn().some(x => x.id === q.id);
  let remoteSets = [];            // ostatnio pobrane publiczne zestawy z bazy
  const FCACHE = 'qzl_fav_cache_v1';
  function favCache() { try { const v = JSON.parse(localStorage.getItem(FCACHE) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function cacheFav(q) {
    const c = favCache();
    if (isFav(q.id) && q.remote) c[q.id] = q; else delete c[q.id];
    try { localStorage.setItem(FCACHE, JSON.stringify(c)); } catch (e) {}
  }
  function notify(text, kind) {
    let box = document.getElementById('notes');
    if (!box) { box = h('div', { id: 'notes', class: 'notes' }); document.body.append(box); }
    const n = h('div', { class: 'note ' + (kind || '') }, text);
    box.append(n);
    setTimeout(() => n.remove(), 3500);
  }
  const authorName = () => (account() ? account().login : me.name) || '';
  // czy zestaw powinien być w bazie: z kontem — każdy; bez konta — tylko publiczny
  const belongsInCloud = rec => !!account() || rec.visibility !== 'private';
  function markCloud(id, ok) {
    const own = Q.quizzes.loadOwn(); const x = own.find(o => o.id === id);
    if (x) { x.cloud = ok; Q.quizzes.saveOwn(own); }
  }
  async function syncSet(rec, quiet) {
    const cloud = await Q.cloudReady;
    const want = belongsInCloud(rec);
    if (!cloud) { if (want) { markCloud(rec.id, false); if (!quiet) notify('⚠️ Brak połączenia z bazą — zestaw zapisany tylko na tym urządzeniu.', 'bad'); } return false; }
    try {
      if (want) {
        await cloud.save(rec, authorName());
        markCloud(rec.id, true);
        if (!quiet && rec.visibility === 'public') fx.confetti(90);
        if (!quiet) notify(rec.visibility === 'public' ? '🌍 Zestaw opublikowany — widzą go wszyscy w Odkrywaj.' : '☁️ Zestaw zapisany na Twoim koncie (prywatny).', 'good');
      } else { await cloud.remove(rec.id); markCloud(rec.id, false); }
      return true;
    } catch (e) {
      console.warn('MENTIX sync:', e);
      if (want) markCloud(rec.id, false);
      if (!quiet) notify('⚠️ Nie udało się wysłać zestawu do bazy (' + (e.code || e.message) + '). Zapisany na tym urządzeniu.', 'bad');
      return false;
    }
  }
  // pobiera zestawy z konta i łączy z lokalnymi (nowszy wygrywa)
  async function pullMine() {
    if (!account()) return;
    let list;
    try { list = await cloudApi.listMine(); } catch (e) { console.warn('MENTIX listMine:', e); return; }
    const own = Q.quizzes.loadOwn();
    const byId = new Map(own.map(x => [x.id, x]));
    const remoteIds = new Set(list.map(r => r.id));
    for (const r of list) {
      const l = byId.get(r.id);
      if (!l || (r.updatedAt || 0) > (l.updatedAt || 0)) {
        byId.set(r.id, { id: r.id, title: r.title, desc: r.desc, emoji: r.emoji, visibility: r.visibility, questions: r.questions, updatedAt: r.updatedAt, cloud: true });
      }
    }
    // zestaw był w bazie, a już go tam nie ma = usunięty na innym urządzeniu
    for (const [id, x] of byId) if (x.cloud === true && !remoteIds.has(id)) byId.delete(id);
    Q.quizzes.saveOwn([...byId.values()].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)));
  }
  function resync() {
    Q.quizzes.loadOwn().filter(x => x.cloud !== true && belongsInCloud(x)).forEach(x => syncSet(x, true));
  }
  // zmiana konta (start, logowanie, rejestracja, wylogowanie)
  let prevUid = null, prevAccount = null;
  async function onAuth(c) {
    const acc = c.account;
    const registered = acc && !prevAccount && prevUid === c.uid;    // gość właśnie założył konto
    const guestSets = registered ? Q.quizzes.loadOwn() : null;
    Q.quizzes.setUser(acc ? c.uid : null);
    if (registered && guestSets.length) {
      // zestawy gościa przechodzą na nowe konto
      const mine = Q.quizzes.loadOwn(); const ids = new Set(mine.map(x => x.id));
      Q.quizzes.saveOwn(mine.concat(guestSets.filter(x => !ids.has(x.id)).map(x => Object.assign({}, x, { cloud: false }))));
      Q.quizzes.clearGuest();
    }
    prevUid = c.uid; prevAccount = acc;
    drawAcct(); drawSide();
    if (acc) await pullMine();
    resync();
    // odśwież widok panelu (nie przerywamy gry ani kreatora)
    if (document.body.classList.contains('dash') && !session && ['odkrywaj', 'moje', 'ulubione', 'admin', 'konto', 'graj'].includes(current)) go(current);
  }
  Q.cloudReady.then(c => {
    cloudApi = c;
    if (!c) return;
    c.onChange(onAuth);
    onAuth(c);
  });

  // cenzura: autor widzi swoją nazwę normalnie, inni — z gwiazdkami
  const isMine = q => !q.remote || !!(cloudApi && q.ownerUid && q.ownerUid === cloudApi.uid);
  const titleOf = q => (isMine(q) ? q.title : Q.censor(q.title, true));
  const descOf = q => (isMine(q) ? q.desc : Q.censor(q.desc, true));
  const authorOf = q => (q.author ? (isMine(q) ? q.author : Q.censor(q.author)) : 'anonim');

  function setCard(q, onFavChange) {
    return h('div', { class: 'set-card' },
      h('button', { class: 'set-main', onclick: () => setDetail(q) },
        h('span', { class: 'set-emoji' }, q.emoji || '📝'),
        h('strong', { class: 'set-title' }, titleOf(q)),
        q.desc ? h('span', { class: 'set-desc' }, descOf(q)) : null,
        h('span', { class: 'muted small' }, pytan(q.questions.length) + (q.builtin ? ' · wbudowany' : q.remote ? ' · autor: ' + authorOf(q) : ' · twój'),
          q.visibility === 'private' ? h('span', { class: 'badge' }, '🔒 Prywatny') : null,
          !q.builtin && !q.remote && q.visibility !== 'private' && q.cloud === false ? h('span', { class: 'badge warn', title: 'Nie udało się wysłać do wspólnej bazy — spróbuję ponownie przy następnym wejściu' }, '⚠️ tylko lokalnie') : null)),
      favButton(q, 'fav', onFavChange),
      h('div', { class: 'set-actions' },
        btn('Hostuj', () => pickMode(q, 'host'), 'small'),
        btn('Solo', () => pickMode(q, 'solo'), 'small ghost')));
  }
  const emptyBox = (icon, text, sub, action) => h('div', { class: 'empty' },
    h('div', { class: 'big-emoji' }, icon), h('p', {}, text), sub ? h('p', { class: 'muted' }, sub) : null, action);

  let discoverCat = '';                       // wybrana kategoria zostaje po powrocie z gry
  function discover() {
    let all = [];
    const local = () => Q.quizzes.all().filter(q => q.questions && q.questions.length && q.visibility !== 'private');
    const merge = () => {
      const l = local(); const ids = new Set(l.map(q => q.id));
      all = l.concat(remoteSets.filter(r => !ids.has(r.id) && r.questions.length));
    };
    merge();
    const search = h('input', { class: 'search', type: 'search', placeholder: 'Szukaj zestawu…', autocomplete: 'off' });
    const grid = h('div', { class: 'set-grid' });
    const status = h('p', { class: 'muted small cloud-status' }, '⏳ Ładuję publiczne zestawy…');
    Q.cloudReady.then(cloud => cloud ? cloud.listPublic() : Promise.reject(new Error('offline'))).then(list => {
      remoteSets = list;
      if (!grid.isConnected) return;
      merge(); draw();
      status.textContent = '🌍 Publiczne zestawy wszystkich graczy: ' + list.length;
    }).catch(e => {
      console.warn('MENTIX listPublic:', e);
      if (grid.isConnected) status.textContent = '⚠️ Nie udało się wczytać publicznych zestawów innych graczy (' + (e.code || e.message) + ').';
    });
    const flat = s => String(s || '').toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const cats = Q.sets.cats.concat({ id: 'gracze', name: 'Zestawy graczy', icon: '👥' }), chips = h('div', { class: 'chips cat-chips' });
    const catOf = q => (q.builtin && q.cat) || 'gracze', nameOf = id => cats.find(c => c.id === id).name;
    const setCat = id => { discoverCat = id; search.value = ''; draw(); window.scrollTo({ top: 0 }); };
    const draw = () => {
      const words = flat(search.value).split(/\s+/).filter(Boolean), by = id => all.filter(q => catOf(q) === id);
      chips.replaceChildren(...[{ id: '', name: 'Wszystkie', icon: '✨' }].concat(cats).filter(c => !c.id || by(c.id).length).map(c =>
        h('button', { class: 'chip' + (!words.length && discoverCat === c.id ? ' on' : ''), onclick: () => setCat(c.id) }, c.icon + ' ' + c.name + ' ', h('small', {}, c.id ? by(c.id).length : all.length))));
      const on = chips.querySelector('.on'); if (on) chips.scrollLeft = on.offsetLeft - chips.offsetLeft - 20;   // telefon: pasek przewija się do wybranej
      if (words.length || (discoverCat && by(discoverCat).length)) {          // szukanie albo jedna kategoria
        const list = words.length ? all.filter(q => { const t = flat(titleOf(q) + ' ' + q.desc + ' ' + nameOf(catOf(q))); return words.every(w => t.includes(w)); }) : by(discoverCat);
        grid.className = 'set-grid';
        grid.replaceChildren(...(list.length ? list.map(q => setCard(q)) : [h('p', { class: 'muted' }, 'Nic nie znaleziono.')]));
        return;
      }
      grid.className = 'cat-list';                                            // wszystko: po kilka z każdej kategorii
      grid.replaceChildren(...cats.filter(c => by(c.id).length).map(c => {
        const list = by(c.id);
        return h('section', {}, h('div', { class: 'cat-head' }, h('h3', {}, c.icon + ' ' + c.name), list.length > 4 ? btn('Zobacz wszystkie (' + list.length + ')', () => setCat(c.id), 'small ghost') : null),
          h('div', { class: 'set-grid' }, list.slice(0, 4).map(q => setCard(q))));
      }));
    };
    search.oninput = draw;
    draw();
    dash('odkrywaj',
      h('div', { class: 'page-head' }, h('h2', {}, 'Odkrywaj'), search),
      h('p', { class: 'muted' }, 'Wybierz zestaw pytań — zagraj solo albo zahostuj grę dla znajomych.'),
      chips,
      status,
      grid,
      h('p', { class: 'foot muted' }, 'Tryby gry: ', Q.modes.filter(m => !m.adminOnly).map(m => m.icon + ' ' + m.name).join(' · ')));
  }

  function favorites() {
    const f = favs();
    const local = Q.quizzes.all();
    const ids = new Set(local.map(q => q.id));
    const cache = favCache();
    const list = local.concat(Object.values(cache).filter(q => !ids.has(q.id)))
      .filter(q => f.includes(q.id) && q.questions && q.questions.length && (q.visibility !== 'private' || isOwn(q)));
    dash('ulubione',
      h('div', { class: 'page-head' }, h('h2', {}, 'Ulubione')),
      list.length
        ? h('div', { class: 'set-grid' }, list.map(q => setCard(q, favorites)))
        : emptyBox('⭐', 'Nie masz jeszcze ulubionych zestawów.', 'Kliknij gwiazdkę przy zestawie, żeby go tu dodać.', btn('Przejdź do Odkrywaj', () => go('odkrywaj'))));
  }

  function mySets() {
    const own = Q.quizzes.loadOwn();
    dash('moje',
      h('div', { class: 'page-head' }, h('h2', {}, 'Moje zestawy'),
        h('div', { class: 'btn-row left tight' }, btn('+ Nowy zestaw', () => go('kreator')), btn('Importuj (JSON)', importQuiz, 'ghost'))),
      own.length
        ? h('div', { class: 'set-grid' }, own.map(q => {
          const c = setCard(q);
          c.append(h('div', { class: 'set-tools' },
            btn('Edytuj', () => editQuiz(q), 'small ghost'),
            btn('Eksport', () => exportQuiz(q), 'small ghost'),
            btn('Usuń', () => {
              if (!confirm('Usunąć zestaw „' + q.title + '”?')) return;
              Q.quizzes.saveOwn(Q.quizzes.loadOwn().filter(x => x.id !== q.id));
              if (q.cloud !== false && cloudApi) cloudApi.remove(q.id).catch(e => console.warn(e));
              mySets();
            }, 'small danger')));
          return c;
        }))
        : emptyBox('🗂️', 'Nie masz jeszcze własnych zestawów.', null, btn('Stwórz pierwszy zestaw', () => go('kreator'))),
      h('p', { class: 'muted small' }, account()
        ? 'Zestawy zapisują się na Twoim koncie. Zaloguj się na innym urządzeniu, a też tam będą.'
        : 'Bez konta zestawy zapisują się tylko w tej przeglądarce. Załóż konto, żeby mieć je na każdym urządzeniu.'));
  }

  function setDetail(q) {
    const backTo = current;
    const copy = () => editQuiz(Object.assign(JSON.parse(JSON.stringify(q)), { id: null, builtin: false, title: titleOf(q) + ' (kopia)', desc: descOf(q) }));
    dash(current,
      back(() => go(backTo)),
      h('div', { class: 'set-hero' },
        h('span', { class: 'set-emoji big' }, q.emoji || '📝'),
        h('div', { class: 'grow' },
          h('h2', {}, titleOf(q)),
          q.desc ? h('p', { class: 'set-desc big' }, descOf(q)) : null,
          h('p', { class: 'muted' }, pytan(q.questions.length) + (q.builtin ? ' · wbudowany' : q.remote ? ' · autor: ' + authorOf(q) : ' · twój') + (q.visibility === 'private' ? ' · 🔒 prywatny' : ' · 🌍 publiczny')),
          h('div', { class: 'btn-row left tight' },
            btn('Hostuj', () => pickMode(q, 'host'), 'big'),
            btn('Solo', () => pickMode(q, 'solo'), 'big ghost'),
            favButton(q, 'btn ghost fav-btn'),
            isOwn(q) ? btn('Edytuj', () => editQuiz(q), 'ghost') : btn('Kopiuj i edytuj', copy, 'ghost'),
            q.remote && !isOwn(q) && isAdmin() ? btn('🛡️ Usuń (admin)', () => adminDelete(q, () => go(backTo)), 'danger') : null))),
      h('ol', { class: 'q-preview' }, q.questions.map(x => {
        const t = Q.qtypes.typeOf(x);
        return h('li', {},
          h('div', { class: 'q-prev-type' }, t.icon + ' ' + t.name),
          h('b', {}, x.q),
          h('div', { class: 'q-prev-ans' }, t.preview(x)));
      })));
  }

  // ---------- wybór trybu ----------
  function pickMode(quiz, purpose) {
    let dur = Number(localStorage.getItem('qzl_dur')) || 3;
    const chips = h('div', { class: 'chips' });
    function drawChips() {
      chips.replaceChildren(...DURATIONS.map(d => h('button', {
        class: 'chip' + (d === dur ? ' on' : ''),
        onclick: () => { dur = d; try { localStorage.setItem('qzl_dur', d); } catch (e) {} drawChips(); }
      }, d + ' min')));
    }
    drawChips();
    setTheme(null);
    const modes = Q.modes.filter(m => (!m.adminOnly || isAdmin()) && (!m.hostOnly || purpose === 'host'));
    const startWith = mode => purpose === 'host'
      ? hostGame(quiz, mode, dur * 60000)
      : playSolo(quiz, mode, dur * 60000);
    screen(
      back(home),
      h('h2', {}, (quiz.emoji || '📝') + ' ' + titleOf(quiz) + ' — wybierz tryb gry'),
      h('div', { class: 'row' }, h('span', { class: 'label' }, 'Czas gry:'), chips),
      modes.length
        ? h('div', { class: 'cards modes' }, modes.map(m =>
          h('button', { class: 'card mode-card', style: { '--mc': m.color || '#ff7a00' }, onclick: () => startWith(m) },
            h('span', { class: 'card-emoji' }, m.icon),
            h('strong', {}, m.title ? m.title() : m.name),
            h('span', { class: 'muted' }, m.desc),
            m.adminOnly ? h('span', { class: 'author' }, '🔒 widzi tylko admin') : null,
            m.author ? h('span', { class: 'author' }, 'autor: ' + m.author) : null
          )))
        : h('p', {}, 'Brak trybów gry — dodaj plik w folderze modes/.')
    );
  }

  // ---------- rozgrywka (wspólna dla solo i multiplayer) ----------
  // o: { quiz, mode, durationMs, introMs, me, solo, onScore(score), onTimeUp(score), getBoard() }
  // durationMs liczy się razem z introMs (animacją wejścia w tryb)
  function playGame(o) {
    let score = 0, ended = false, timerId = 0, modeCleanup = null, intro = null, lastSec = 99;
    const endFns = [];
    const unit = o.mode.unit || 'pkt';
    const scoreEl = h('b', {}, '0');
    const introMs = o.introMs > 700 ? o.introMs : 0, gameMs = o.durationMs - introMs;
    const timeEl = h('b', {}, mmss(gameMs));
    const root = h('div', { class: 'mode-root' });
    const toasts = h('div', { class: 'toasts' });
    const scoreBox = h('span', { class: 'g-score' }, scoreEl, ' ' + unit);
    screen(h('div', { class: 'game' },
      h('div', { class: 'g-bar' },
        h('span', { class: 'g-me' }, Q.skins.el(o.me.avatar, '', true), ' ' + o.me.name),
        h('span', { class: 'g-mode' }, o.mode.icon + ' ' + o.mode.name),
        h('span', { class: 'g-time' }, '⏱ ', timeEl),
        scoreBox
      ),
      root, toasts
    ));
    document.body.classList.add('playing');
    let endsAt = Date.now() + o.durationMs, pausedAt = 0;
    // pauza zegara — tylko solo (w grze online czas liczy host)
    function pause(on) {
      if (!o.solo || ended) return;
      if (on && !pausedAt) pausedAt = Date.now();
      else if (!on && pausedAt) { endsAt += Date.now() - pausedAt; pausedAt = 0; }
    }

    let deck = [];
    const nextQ = () => { if (!deck.length) deck = shuffle(o.quiz.questions.slice()); return deck.pop(); };

    function setScore(n) {
      n = Math.max(0, Math.round(Number(n) || 0));
      if (ended || n === score) return;
      const diff = n - score;
      fx.count(scoreEl, score, n, diff > 0 ? 900 : 500);
      score = n;
      scoreBox.classList.remove('gain', 'loss'); void scoreBox.offsetWidth; scoreBox.classList.add(diff > 0 ? 'gain' : 'loss');
      if (diff > 0) fx.flyCoins(fx.center(root), scoreBox, Math.min(14, 5 + Math.round(Math.log2(diff + 1)))); else fx.flash('bad');
      if (o.onScore) o.onScore(score);
    }
    function toast(text, kind) {
      const t = h('div', { class: 'toast ' + (kind || '') }, text);
      toasts.append(t);
      setTimeout(() => t.remove(), 1800);
    }

    let keyHandler = null;
    function ask() {
      if (ended) return new Promise(() => {});
      return new Promise(resolve => {
        const q = nextQ();
        const type = Q.qtypes.typeOf(q);
        const t0 = performance.now();
        const card = h('div', { class: 'q-card' },
          type.id !== 'choice' ? h('div', { class: 'q-type' }, type.icon + ' ' + type.name) : null,
          h('div', { class: 'q-text' }, fx.words(q.q)));
        const ov = h('div', { class: 'q-overlay' }, card);
        let done = false;
        const api = {
          isDone: () => done || ended,
          lock: () => { if (done || ended) return false; done = true; document.removeEventListener('keydown', keyHandler); return true; },
          done: correct => {
            const timeMs = performance.now() - t0;
            card.append(h('div', { class: 'q-feedback ' + (correct ? 'ok' : 'bad') },
              correct ? '✔ Dobrze!' : '✘ Źle! Poprawna odpowiedź: ' + type.answer(q)));
            fx.flash(correct ? 'good' : 'bad');
            if (correct) fx.burstEl(card.querySelector('.right') || card, { n: 34, power: 520 }); else fx.quake(card, 14);
            setTimeout(() => { ov.classList.add('gone'); setTimeout(() => ov.remove(), fx.calm ? 0 : 220); if (!ended) resolve({ correct, timeMs, question: q }); }, correct ? 650 : (type.id === 'order' ? 2600 : 1800));
          }
        };
        let r;
        try { r = type.play(q, api); }
        catch (e) { console.error(e); r = { el: h('p', { class: 'error' }, 'Błąd w pytaniu.') }; setTimeout(() => { if (api.lock()) api.done(false); }, 800); }
        card.append(r.el);
        keyHandler = e => { if (r.key && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) r.key(e); };
        document.addEventListener('keydown', keyHandler);
        root.append(ov);
      });
    }

    const ctx = {
      root, quiz: o.quiz, me: o.me, solo: !!o.solo, unit,
      net: o.net || null,       // łączność ze wspólnym światem (tylko tryby z world)
      get ended() { return ended; },
      ask, toast, setScore, pause,
      addScore: n => setScore(score + n),
      getScore: () => score,
      timeLeft: () => Math.max(0, endsAt - Date.now()),
      onEnd: fn => endFns.push(fn),
      leaderboard: () => (o.getBoard ? o.getBoard() : []),
      randInt: Q.randInt, pick: Q.pick, shuffle: Q.shuffle, sleep: Q.sleep, h: Q.h, fmt
    };

    function stop() {
      if (ended) return false;
      ended = true;
      clearInterval(timerId);
      if (intro) intro.stop();
      document.body.classList.remove('playing');
      document.removeEventListener('keydown', keyHandler);
      endFns.forEach(f => { try { f(); } catch (e) { console.error(e); } });
      if (typeof modeCleanup === 'function') { try { modeCleanup(); } catch (e) { console.error(e); } }
      if (o.net && o.net.close) o.net.close();
      return true;
    }
    function timeUp() {
      if (!stop()) return;
      fx.flash('boom');
      root.replaceChildren(h('div', { class: 'center-box' },
        h('div', { class: 'big-emoji' }, '⏰'),
        h('h2', {}, 'Koniec czasu!'),
        h('p', {}, 'Twój wynik: ', h('b', {}, fmt(score) + ' ' + unit))));
      if (o.onTimeUp) o.onTimeUp(score, root);
    }
    const tick = () => { if (pausedAt) return; const left = endsAt - Date.now(), sec = Math.ceil(left / 1000);
      timeEl.textContent = mmss(Math.max(0, Math.min(gameMs, left)));
      if (left <= 10000) timeEl.classList.add('hurry');
      if (sec > 0 && sec <= 10 && sec < lastSec) { lastSec = sec; fx.lastSeconds(sec, root); }
      if (left <= 0) timeUp();
    };
    timerId = setInterval(tick, 250);
    onLeave(stop);

    const begin = () => {
      if (ended) return;
      try { modeCleanup = o.mode.start(ctx); }
      catch (e) { console.error(e); root.append(h('p', { class: 'error' }, 'Błąd w trybie gry „' + o.mode.name + '”: ' + e.message)); }
    };
    if (introMs) {
      intro = fx.intro(o.mode, o.me, introMs, o.solo);
      intro.done.then(() => { if (o.solo) endsAt = Date.now() + gameMs; begin(); });   // pominięte wejście nie zabiera czasu
    } else begin();

    return { stop: timeUp, getScore: () => score };
  }

  // solo w trybie ze wspólnym światem: świat działa w tej samej karcie (z botami)
  function localNet(quiz, mode, durationMs) {
    let handler = null, open = true;
    const world = mode.world({
      quiz, durationMs, solo: true, setScore() {},
      send: (id, m) => { if (id === 'me') queueMicrotask(() => { if (open && handler) handler(m); }); }
    });
    world.join('me', { name: me.name, avatar: me.avatar });
    return { view: world.view, send: m => { if (open) world.msg('me', m); }, onMsg: fn => { handler = fn; }, close: () => { open = false; world.stop(); } };
  }

  function playSolo(quiz, mode, durationMs) {
    endSession();
    if (!me.name) me.name = 'Ty';
    playGame({
      quiz, mode, durationMs: durationMs + fx.INTRO, introMs: fx.INTRO, me, solo: true,
      net: mode.world ? localNet(quiz, mode, durationMs) : null,
      onTimeUp(score, root) {
        const k = 'qzl_best_' + quiz.id + '_' + mode.id;
        let best = 0; try { best = Number(localStorage.getItem(k)) || 0; } catch (e) {}
        const rec = score > best;
        if (rec) { try { localStorage.setItem(k, score); } catch (e) {} fx.confetti(); }
        root.firstChild.append(
          h('p', { class: rec ? 'record' : 'muted' }, rec ? '🏆 Nowy rekord!' : 'Rekord: ' + fmt(best) + ' ' + (mode.unit || 'pkt')),
          h('div', { class: 'btn-row' },
            btn('Zagraj jeszcze raz', () => playSolo(quiz, mode, durationMs), 'big'),
            btn('Inny tryb', () => pickMode(quiz, 'solo'), 'ghost'),
            btn('Strona główna', home, 'ghost')));
      }
    });
  }

  // ---------- wyniki ----------
  function podium(ranking, unit, myName) {
    const top = ranking.slice(0, 3);
    const order = [1, 0, 2].filter(i => top[i]);
    const medals = ['🥇', '🥈', '🥉'], AT = [2200, 1100, 200];
    const scores = [];
    const box = h('div', { class: 'results' },
      h('div', { class: 'podium' }, order.map(i => h('div', { class: 'pod p' + (i + 1) + (top[i].name === myName ? ' mine' : '') },
        i === 0 ? h('div', { class: 'pod-crown', 'aria-hidden': 'true' }, '👑') : null,
        h('div', { class: 'pod-ava' }, Q.skins.el(top[i].avatar, '', true)),
        h('div', { class: 'pod-name' }, top[i].name),
        h('div', { class: 'pod-score' }, scores[i] = h('span', {}, fmt(top[i].score)), ' ' + unit),
        h('div', { class: 'pod-block' }, medals[i])))),
      ranking.length > 3 ? h('ol', { class: 'rank-list', start: '4' }, ranking.slice(3).map((p, n) =>
        h('li', { class: p.name === myName ? 'mine' : '', style: { '--n': Math.min(n, 12) } }, Q.skins.el(p.avatar), ' ' + p.name, h('b', {}, fmt(p.score))))) : null
    );
    // trzecie miejsce, drugie, a na końcu zwycięzca: korona, konfetti i fajerwerki
    const alive = () => box.isConnected;
    order.forEach(i => {
      setTimeout(() => { if (alive()) fx.count(scores[i], 0, top[i].score, 800); }, AT[i] + 600);
      setTimeout(() => { if (alive()) fx.burstEl(box.querySelector('.p' + (i + 1) + ' .pod-ava'), { n: i ? 20 : 50, power: i ? 340 : 640 }); }, AT[i] + 760);
    });
    setTimeout(() => { if (alive()) { fx.confetti(170); fx.fireworks(7, alive); } }, AT[0] + 900);
    return box;
  }

  // ---------- HOST ----------
  function hostGame(quiz, mode, durationMs) {
    endSession();
    if (typeof Peer === 'undefined') { alert('Nie udało się wczytać biblioteki do gry online (PeerJS). Sprawdź internet i odśwież stronę.'); return; }
    if (mode.prepare && !mode.prepare(quiz).length) { alert('W tym zestawie nie ma pytań, które pasują do trybu ' + mode.name + '.'); return; }
    if (mode.duration) durationMs = mode.duration(quiz);
    setTheme(mode.theme);
    const S = session = { role: 'host', peer: null, players: new Map(), phase: 'lobby', world: null, endsAt: 0, playAt: 0, intro: null, timer: 0, boardTimer: 0, drawT: 0, pin: '' };
    S.dispose = () => {
      clearInterval(S.timer); clearInterval(S.boardTimer); clearTimeout(S.drawT);
      if (S.world) S.world.stop();
      if (S.intro) S.intro.stop();
      S.players.forEach(p => { try { p.conn.send({ t: 'hostLeft' }); p.conn.close(); } catch (e) {} });
      try { S.peer && S.peer.destroy(); } catch (e) {}
    };
    const unit = mode.unit || 'pkt';
    const openTitle = Q.censor(quiz.title, true);   // ekran hosta i telefony graczy widzą wszyscy
    const players = () => [...S.players.values()].filter(p => !p.left);
    const ranking = () => players().map(p => ({ name: p.name, avatar: p.avatar, score: p.score })).sort((a, b) => b.score - a.score);
    const send = (conn, msg) => { try { if (conn.open) conn.send(msg); } catch (e) { console.warn(e); } };
    const broadcast = msg => players().forEach(p => send(p.conn, msg));
    const startMsg = () => ({ t: 'start', quiz: { id: quiz.id, title: openTitle, questions: mode.prepare ? [] : quiz.questions }, modeId: mode.id, remainingMs: Math.max(0, S.endsAt - Date.now()), introMs: Math.max(0, S.playAt - Date.now()) });

    let view = () => {};
    const redraw = () => { if (S.drawT) return; S.drawT = setTimeout(() => { S.drawT = 0; if (session === S) view(); }, 80); };

    // --- lobby ---
    const pinEl = h('div', { class: 'big-pin' }, '······');
    const status = h('p', { class: 'muted' }, 'Tworzę grę…');
    const list = h('div', { class: 'lobby-players' });
    const count = h('span', {}, '0');
    const qrBox = h('button', { class: 'qr-box', title: 'Powiększ kod QR', onclick: () => S.pin && showBigQr(S.pin) },
      h('div', { class: 'qr-code' }), h('span', {}, 'Zeskanuj, żeby dołączyć'));
    const startBtn = btn('Start ▶', startGame, 'big');
    startBtn.disabled = true;
    const site = location.host + location.pathname.replace(/index\.html$/, '');
    screen(
      back(home),
      h('div', { class: 'lobby' },
        h('div', { class: 'lobby-head' },
          h('div', { class: 'lobby-pin' }, h('p', { class: 'muted' }, 'Wejdź na ', h('b', {}, site), ' i wpisz PIN:'), pinEl, status),
          qrBox,
          h('div', { class: 'lobby-info' },
            h('div', {}, (quiz.emoji || '📝') + ' ', h('b', {}, openTitle)),
            h('div', {}, mode.icon + ' ', h('b', {}, mode.title ? mode.title() : mode.name)),
            mode.lobbyInfo ? h('div', {}, '❓ ', h('b', {}, mode.lobbyInfo(quiz))) : h('div', {}, '⏱ ', h('b', {}, mmss(durationMs))),
            h('div', {}, '👥 Graczy: ', h('b', {}, count)),
            startBtn)),
        list,
        h('p', { class: 'muted small' }, 'Kliknij gracza, żeby go usunąć z gry.')
      )
    );
    // żetony graczy zostają na miejscu: animuje się tylko ten, kto wszedł albo zmienił skina
    const chips = new Map();
    const waiting = h('div', { class: 'waiting' }, h('span', { class: 'dots' }), 'Czekamy na graczy…');
    view = () => {
      const ps = players();
      if (count.textContent !== String(ps.length)) { count.textContent = ps.length; fx.anim(count.parentNode, [{ transform: 'none' }, { transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 350 }); }
      startBtn.disabled = !ps.length;
      fx.flip(() => list.querySelectorAll('.player-chip'), () => {
        chips.forEach((c, p) => { if (!ps.includes(p)) { fx.burstEl(c.el, { n: 14, power: 260 }); c.el.remove(); chips.delete(p); } });
        ps.forEach(p => {
          let c = chips.get(p);
          if (!c) {
            c = { el: h('button', { class: 'player-chip', title: 'Usuń z gry', onclick: () => kick(p) }), avatar: '' };
            chips.set(p, c); list.append(c.el);
            const el = c.el; setTimeout(() => { if (el.isConnected) fx.burstEl(el, { n: 18, power: 300 }); }, 480);
          }
          if (c.avatar !== p.avatar) {
            const first = !c.avatar, pic = Q.skins.el(p.avatar, '', ps.length <= 40);   // przy tłumie skiny stoją, żeby nie zacinało
            c.avatar = p.avatar; c.el.replaceChildren(pic, ' ' + p.name);
            if (!first) fx.anim(pic, [{ transform: 'scale(.2) rotate(-200deg)' }, { transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 500 });
          }
        });
        if (ps.length) waiting.remove(); else list.append(waiting);
      });
    };
    view();

    function kick(p) {
      if (!confirm('Usunąć gracza ' + p.name + '?')) return;
      send(p.conn, { t: 'kicked' });
      S.players.delete(p.conn.peer);
      setTimeout(() => { try { p.conn.close(); } catch (e) {} }, 300);
      redraw();
    }

    function open(attempt) {
      const pin = String(100000 + Math.floor(Math.random() * 900000));
      const peer = new Peer(PREFIX + pin, { debug: 1 });
      S.peer = peer;
      peer.on('open', () => {
        if (session !== S) return;
        S.pin = pin;
        pinEl.setAttribute('aria-label', pin);
        pinEl.replaceChildren(...[...pin].flatMap((d, i) => [i === 3 ? ' ' : '', h('i', { style: { animationDelay: i * 90 + 'ms' } }, d)]));
        status.textContent = 'Gra gotowa — czekamy na graczy.';
        const svg = qrSvg(joinUrl(pin));
        if (svg) qrBox.firstChild.replaceChildren(svg); else qrBox.remove();
      });
      peer.on('error', err => {
        if (session !== S) return;
        console.warn('PeerJS host:', err.type, err);
        if (err.type === 'unavailable-id' && attempt < 5) { peer.destroy(); open(attempt + 1); }
        else if (['network', 'server-error', 'socket-error', 'socket-closed', 'browser-incompatible', 'unavailable-id'].includes(err.type)) status.textContent = '⚠️ Problem z połączeniem (' + err.type + '). Odśwież stronę i spróbuj ponownie.';
      });
      peer.on('disconnected', () => { if (session === S && !peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch (e) {} }, 1000); });
      peer.on('connection', conn => {
        conn.on('data', msg => onMsg(conn, msg));
        conn.on('close', () => {
          const p = S.players.get(conn.peer);
          if (!p || p.conn !== conn) return;
          if (S.phase === 'lobby') S.players.delete(conn.peer); else { p.left = true; if (S.world) S.world.leave(conn.peer); }
          redraw();
        });
      });
    }
    open(0);

    function onMsg(conn, msg) {
      if (session !== S || !msg || typeof msg !== 'object') return;
      if (msg.t === 'join') {
        if (S.phase === 'end') return send(conn, { t: 'refused', why: 'Ta gra już się skończyła.' });
        const name = String(msg.name || '').replace(/\s+/g, ' ').trim().slice(0, 16) || 'Gracz';
        const taken = players().some(p => p.raw.toLowerCase() === name.toLowerCase() && p.conn.peer !== conn.peer);
        if (taken) return send(conn, { t: 'refused', why: 'Nick „' + name + '” jest już zajęty — wybierz inny.' });
        const avatar = Q.skins.valid(msg.avatar) ? msg.avatar : Q.skins.random();
        // wszyscy (host, topka, inni gracze) widzą nick po cenzurze, tylko sam gracz — taki, jaki wpisał
        const clean = Q.censor(name);
        let shown = clean;
        for (let i = 2; players().some(p => p.name.toLowerCase() === shown.toLowerCase() && p.conn.peer !== conn.peer); i++) shown = clean + ' ' + i;
        S.players.set(conn.peer, { name: shown, raw: name, avatar, score: 0, conn });
        send(conn, { t: 'joined', name, shown, quizTitle: openTitle, modeName: mode.icon + ' ' + mode.name, theme: mode.theme });
        if (S.phase === 'game') { if (S.world) S.world.join(conn.peer, { name: shown, avatar }); send(conn, startMsg()); }
        redraw();
      } else if (msg.t === 'avatar') {
        const p = S.players.get(conn.peer);
        if (p && S.phase === 'lobby' && Q.skins.valid(msg.avatar)) { p.avatar = msg.avatar; redraw(); }
      } else if (msg.t === 'score') {
        const p = S.players.get(conn.peer);
        if (p && S.phase === 'game' && !S.world) { p.score = Math.max(0, Math.min(1e12, Math.round(Number(msg.score) || 0))); redraw(); }
      } else if (msg.t === 'w') {
        const p = S.players.get(conn.peer);
        if (p && !p.left && S.world && S.phase === 'game' && msg.m && typeof msg.m === 'object') S.world.msg(conn.peer, msg.m);
      }
    }

    // --- gra ---
    function startGame() {
      if (!players().length) return;
      S.phase = 'game';
      S.playAt = Date.now() + fx.INTRO;
      S.endsAt = S.playAt + durationMs;
      if (mode.world) {
        // wspólny świat: host liczy wszystko, gracze tylko się ruszają
        S.world = mode.world({
          quiz, durationMs, solo: false, finish: () => finish(),
          send: (id, m) => { const p = S.players.get(id); if (p && !p.left) send(p.conn, { t: 'w', m }); },
          setScore: (id, n) => { const p = S.players.get(id); if (p) { p.score = Math.max(0, Math.min(1e12, Math.round(n))); redraw(); } }
        });
        shuffle([...S.players.entries()].filter(([, p]) => !p.left)).forEach(([id, p]) => S.world.join(id, { name: p.name, avatar: p.avatar }));
      }
      broadcast(startMsg());
      const timeEl = h('div', { class: 'host-time' }, mmss(durationMs));
      const board = h('div', { class: 'board' });
      S.intro = fx.intro(mode, { avatar: Q.pick(players()).avatar }, fx.INTRO, false);
      let lastSec = 99;
      const stage = h('div', { class: 'host-stage' });
      const smallPin = h('span', { class: 'small-pin' }, 'PIN: ' + S.pin);
      const gameEl = h('div', { class: 'host-game' },
        h('div', { class: 'host-top' },
          h('div', {}, h('b', {}, mode.icon + ' ' + mode.name), ' · ' + openTitle, ' · ', smallPin),
          timeEl,
          btn('Zakończ teraz', () => { if (confirm('Zakończyć grę teraz?')) finish(); }, 'ghost'))
        , S.world && S.world.view ? h('div', { class: 'host-world' }, stage, board) : board);
      screen(gameEl);
      document.body.classList.add('playing');
      if (S.world && S.world.view) onLeave(S.world.view(stage));
      // wiersze rankingu zostają te same i płynnie się wyprzedzają
      const rows = new Map();
      view = () => {
        const ps = players().sort((x, y) => y.score - x.score);
        const max = Math.max(1, ...ps.map(p => p.score));
        fx.flip(() => board.children, () => {
          rows.forEach((w, p) => { if (!ps.includes(p)) { w.el.remove(); rows.delete(p); } });
          ps.forEach((p, i) => {
            let w = rows.get(p);
            if (!w) {
              w = { pos: h('span', { class: 'board-pos' }), bar: h('i'), num: h('span', {}, fmt(p.score)), score: p.score, i };
              w.el = h('div', { class: 'board-row' }, w.pos, h('span', { class: 'board-ava' }, Q.skins.el(p.avatar)),
                h('span', { class: 'board-name' }, p.name), h('span', { class: 'board-bar' }, w.bar), h('b', { class: 'board-score' }, w.num, ' ' + unit));
              rows.set(p, w);
            }
            w.pos.textContent = i + 1;
            w.bar.style.width = (p.score / max * 100) + '%';
            if (w.score !== p.score) { fx.count(w.num, w.score, p.score, 500); w.score = p.score; }
            if (i < w.i) { const el = w.el; el.classList.add('up'); setTimeout(() => el.classList.remove('up'), 700); }
            w.i = i;
            if (board.children[i] !== w.el) board.insertBefore(w.el, board.children[i] || null);
          });
        });
      };
      view();
      S.timer = setInterval(() => {
        const left = S.endsAt - Date.now();
        timeEl.textContent = mmss(Math.max(0, Math.min(durationMs, left)));
        if (left <= 10000) timeEl.classList.add('hurry');
        const sec = Math.ceil(left / 1000);
        if (sec > 0 && sec <= 10 && sec < lastSec) { lastSec = sec; fx.lastSeconds(sec, gameEl); }
        if (left <= 0) finish();
      }, 250);
      S.boardTimer = setInterval(() => broadcast({ t: 'board', top: ranking().slice(0, 10) }), 2000);
    }

    function finish() {
      if (S.phase !== 'game') return;
      S.phase = 'end';
      clearInterval(S.timer); clearInterval(S.boardTimer);
      if (S.intro) S.intro.stop();
      if (S.world) S.world.stop();
      const r = ranking();
      broadcast({ t: 'end', ranking: r, unit });
      view = () => {};
      screen(h('div', { class: 'end-screen' },
        h('h1', {}, '🏁 Koniec gry!'),
        r.length ? podium(r, unit) : h('p', {}, 'Nikt nie zagrał.'),
        h('div', { class: 'btn-row' },
          btn('Zagraj ponownie', () => hostGame(quiz, mode, durationMs), 'big'),
          btn('Inny tryb', () => { endSession(); pickMode(quiz, 'host'); }, 'ghost'),
          btn('Strona główna', home, 'ghost'))));
    }
  }

  // ---------- GRACZ ----------
  function joinScreen(pin, error) {
    endSession();
    setTheme(null);
    const name = h('input', { class: 'name-input', maxlength: '16', placeholder: 'Twój nick', value: me.name || (account() ? account().login : ''), autocomplete: 'off' });
    const go = () => {
      const n = name.value.replace(/\s+/g, ' ').trim();
      if (!n) return shake(name);
      me.name = n.slice(0, 16); saveMe();
      connect(pin);
    };
    name.onkeydown = e => { if (e.key === 'Enter') go(); };
    screen(
      back(home),
      h('div', { class: 'join-box' },
        h('p', { class: 'muted' }, 'Gra PIN ', h('b', {}, pin)),
        h('h2', {}, 'Kim jesteś?'),
        error ? h('p', { class: 'error' }, error) : null,
        name,
        btn('Wchodzę! 🚀', go, 'big wide join-go'),
        h('p', { class: 'muted small' }, 'Wygląd wybierzesz w poczekalni.'))
    );
    setTimeout(() => name.focus(), 50);
  }

  function connect(pin) {
    endSession();
    if (typeof Peer === 'undefined') { joinScreen(pin, 'Nie udało się wczytać biblioteki do gry online. Sprawdź internet i odśwież stronę.'); return; }
    const S = session = { role: 'player', peer: null, conn: null, phase: 'connecting', game: null, board: [], sendT: 0, dirty: false, score: 0 };
    S.dispose = () => { clearTimeout(S.sendT); clearTimeout(S.to); try { S.peer && S.peer.destroy(); } catch (e) {} };
    const fail = why => { if (session !== S) return; const p = S.phase; endSession(); if (p === 'end') return; joinScreen(pin, why); };

    screen(h('div', { class: 'center-box' }, h('div', { class: 'big-emoji spin' }, '🍊'), h('h2', {}, 'Łączę z grą ' + pin + '…')));

    S.to = setTimeout(() => { if (S.phase === 'connecting') fail('Nie udało się połączyć z grą o PIN-ie ' + pin + '. Sprawdź PIN.'); }, 15000);
    const peer = new Peer({ debug: 1 });
    S.peer = peer;
    peer.on('open', () => {
      if (session !== S) return;
      const conn = peer.connect(PREFIX + pin, { reliable: true, serialization: 'json' });
      S.conn = conn;
      conn.on('open', () => { if (session !== S) return; conn.send({ t: 'join', name: me.name, avatar: me.avatar }); });
      conn.on('data', onMsg);
      conn.on('close', () => { if (S.phase !== 'end') fail('Połączenie z hostem zostało przerwane.'); });
    });
    peer.on('error', err => {
      console.warn('PeerJS gracz:', err.type, err);
      if (err.type === 'peer-unavailable') fail('Nie ma gry o PIN-ie ' + pin + '.');
      else if (S.phase === 'connecting' || ['network', 'server-error', 'socket-error', 'browser-incompatible'].includes(err.type)) fail('Problem z połączeniem (' + err.type + ').');
    });

    function sendScore() {
      if (S.sendT) { S.dirty = true; return; }
      try { S.conn.send({ t: 'score', score: S.score }); } catch (e) {}
      S.sendT = setTimeout(() => { S.sendT = 0; if (S.dirty) { S.dirty = false; sendScore(); } }, 300);
    }

    function onMsg(msg) {
      if (session !== S || !msg || typeof msg !== 'object') return;
      if (msg.t === 'refused') fail(msg.why || 'Host nie wpuścił Cię do gry.');
      else if (msg.t === 'kicked') fail('Host usunął Cię z gry.');
      else if (msg.t === 'hostLeft') fail('Host zamknął grę.');
      else if (msg.t === 'joined') {
        S.phase = 'lobby';
        clearTimeout(S.to);
        me.name = msg.name;
        setTheme(msg.theme);
        S.shown = msg.shown || msg.name;      // tak widzą mnie inni (nick po cenzurze)
        const preview = h('button', { class: 'skin-big', title: 'Kliknij mnie!', onclick: () => fx.trick(preview.firstChild) }, Q.skins.el(me.avatar, '', true));
        const avas = h('div', { class: 'avatars' }), cols = h('div', { class: 'skin-colors' });
        const setSkin = a => {
          if (a === me.avatar) return;
          me.avatar = a; saveMe();
          drawAvas();
          const now = Q.skins.parse(a), tint = Q.skins.colors[now.color] || Q.skins.natural(now.id);
          fx.burstEl(preview, { n: 30, power: 420, colors: [tint, tint, '#ffd93d'] });
          try { S.conn.send({ t: 'avatar', avatar: a }); } catch (e) {}
        };
        const drawAvas = () => {
          const now = Q.skins.parse(me.avatar);
          preview.replaceChildren(Q.skins.el(me.avatar, '', true));
          avas.replaceChildren(...Q.skins.list.map(id => h('button', {
            class: 'ava' + (id === now.id ? ' on' : ''), title: Q.skins.name(id), 'aria-label': Q.skins.name(id),
            onclick: () => { if (id !== now.id) setSkin(id); }
          }, Q.skins.el(id === now.id ? me.avatar : id, '', id === now.id))));
          cols.replaceChildren(...Q.skins.colors.map((c, k) => h('button', {
            class: 'skin-color' + (k === now.color ? ' on' : ''), title: k ? 'Kolor ' + k : 'Kolor naturalny', 'aria-label': k ? 'Kolor ' + k : 'Kolor naturalny',
            style: { background: c || Q.skins.natural(now.id) }, onclick: () => setSkin(Q.skins.make(now.id, k))
          }, k ? null : '★')));
        };
        drawAvas();
        screen(h('div', { class: 'join-box lobby-wait' },
          preview,
          h('h2', {}, 'Jesteś w grze, ' + me.name + '!'),
          h('p', { class: 'muted' }, String(msg.quizTitle || ''), ' · ', String(msg.modeName || '')),
          h('p', { class: 'waiting' }, h('span', { class: 'dots' }), 'Czekamy, aż host wystartuje…'),
          h('p', { class: 'label' }, 'Wybierz swój wygląd:'),
          avas,
          h('p', { class: 'label' }, 'I kolor:'),
          cols));
      } else if (msg.t === 'start') {
        const mode = findMode(msg.modeId);
        if (!mode) { fail('Nie znam trybu gry „' + msg.modeId + '”. Odśwież stronę.'); return; }
        const quiz = msg.quiz;
        if (!quiz || !Array.isArray(quiz.questions) || (!quiz.questions.length && !mode.prepare)) { fail('Host wysłał pusty quiz.'); return; }
        S.phase = 'game';
        S.unit = mode.unit || 'pkt';
        S.game = playGame({
          quiz, mode, me, durationMs: Number(msg.remainingMs) || 60000, introMs: Math.min(fx.INTRO, Number(msg.introMs) || 0),
          net: mode.world ? { send: m => { try { S.conn.send({ t: 'w', m }); } catch (e) {} }, onMsg: fn => { S.onWorld = fn; }, close: () => { S.onWorld = null; } } : null,
          onScore: s => { S.score = s; if (!mode.world) sendScore(); },
          getBoard: () => S.board.slice(),
          onTimeUp: (s, root) => { root.firstChild.append(h('p', { class: 'waiting' }, h('span', { class: 'dots' }), 'Czekamy na wyniki…')); }
        });
      } else if (msg.t === 'w') {
        if (S.onWorld && msg.m) S.onWorld(msg.m);
      } else if (msg.t === 'board') {
        if (Array.isArray(msg.top)) S.board = msg.top;
      } else if (msg.t === 'end') {
        if (S.game) S.game.stop();
        S.phase = 'end';
        const r = Array.isArray(msg.ranking) ? msg.ranking : [];
        const place = r.findIndex(p => p.name === S.shown) + 1;
        const unit = msg.unit || S.unit || 'pkt';
        screen(h('div', { class: 'end-screen' },
          h('h1', { class: 'reveal' }, place === 1 ? '🏆 Wygrałeś!' : '🏁 Koniec gry!'),
          place ? h('p', { class: 'lead reveal' }, 'Twoje miejsce: ', h('b', {}, place + ' / ' + r.length)) : null,
          podium(r, unit, S.shown),
          h('div', { class: 'btn-row' }, btn('Strona główna', home, 'big'))));
        setTimeout(() => { if (session === S) endSession(); }, 1500);
      }
    }
  }

  // ---------- konto: logowanie / rejestracja / profil ----------
  function authError(e) {
    const c = (e && e.code) || '';
    if (c === 'bad-login') return 'Login: 3–16 znaków — tylko małe litery a–z, cyfry i _.';
    if (/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c)) return 'Zły login albo hasło.';
    if (/email-already-in-use|credential-already-in-use|account-exists/.test(c)) return 'Ten login jest już zajęty — wybierz inny.';
    if (/weak-password/.test(c)) return 'Hasło musi mieć co najmniej 6 znaków.';
    if (/operation-not-allowed/.test(c)) return 'Logowanie hasłem nie jest jeszcze włączone w Firebase (Authentication → Sign-in method → Email/Password).';
    if (/too-many-requests/.test(c)) return 'Za dużo prób — spróbuj za chwilę.';
    if (/network-request-failed/.test(c)) return 'Brak połączenia z internetem.';
    return 'Coś poszło nie tak (' + (c || (e && e.message)) + ').';
  }

  function accountScreen(mode) {
    if (!cloudApi) {
      dash('konto', h('h2', {}, 'Konto'), emptyBox('⚠️', 'Brak połączenia z bazą.', 'Sprawdź internet i odśwież stronę.', null));
      return;
    }
    const a = account();
    if (a) {
      dash('konto',
        h('h2', {}, 'Twoje konto'),
        h('div', { class: 'acct-card' },
          h('div', { class: 'acct-ava' }, '👤'),
          h('div', { class: 'grow' },
            h('h3', {}, a.login),
            h('p', { class: 'muted' }, a.role === 'admin' ? '🛡️ Administrator' : 'Zwykłe konto'),
            h('p', { class: 'muted small' }, 'Twoje zestawy (także prywatne) są zapisane na koncie — po zalogowaniu zobaczysz je na każdym urządzeniu.')),
          h('div', { class: 'btn-row left tight' },
            btn('Moje zestawy', () => go('moje'), 'ghost'),
            a.role === 'admin' ? btn('🛡️ Panel admina', () => go('admin'), 'ghost') : null,
            btn('Wyloguj się', async () => {
              try { await cloudApi.logout(); notify('Wylogowano.', 'good'); } catch (e) { notify(authError(e), 'bad'); }
            }))));
      return;
    }
    mode = mode === 'register' ? 'register' : 'login';
    const reg = mode === 'register';
    const login = h('input', { class: 'name-input', maxlength: '16', placeholder: 'Login', autocomplete: 'username', autocapitalize: 'off', spellcheck: 'false' });
    const pw = h('input', { class: 'name-input', type: 'password', placeholder: 'Hasło', autocomplete: reg ? 'new-password' : 'current-password' });
    const pw2 = reg ? h('input', { class: 'name-input', type: 'password', placeholder: 'Powtórz hasło', autocomplete: 'new-password' }) : null;
    const msg = h('p', { class: 'error' });
    const send = btn(reg ? 'Załóż konto' : 'Zaloguj się', submit, 'big wide');
    login.oninput = () => { const v = login.value.toLowerCase().replace(/[^a-z0-9_]/g, ''); if (v !== login.value) login.value = v; msg.textContent = ''; };
    [login, pw, pw2].forEach(i => { if (i) i.onkeydown = e => { if (e.key === 'Enter') submit(); }; });
    async function submit() {
      const l = login.value.trim().toLowerCase();
      if (!cloudApi.validLogin(l)) { msg.textContent = authError({ code: 'bad-login' }); return shake(login); }
      if (pw.value.length < 6) { msg.textContent = 'Hasło musi mieć co najmniej 6 znaków.'; return shake(pw); }
      if (reg && pw.value !== pw2.value) { msg.textContent = 'Hasła się różnią.'; return shake(pw2); }
      send.disabled = true; send.textContent = reg ? 'Zakładam konto…' : 'Loguję…';
      try {
        if (reg) await cloudApi.register(l, pw.value); else await cloudApi.login(l, pw.value);
        notify(reg ? '🎉 Konto założone — witaj, ' + l + '!' : 'Zalogowano jako ' + l + '.', 'good');
        go('moje');
      } catch (e) {
        console.warn('MENTIX auth:', e);
        msg.textContent = authError(e);
        send.disabled = false; send.textContent = reg ? 'Załóż konto' : 'Zaloguj się';
      }
    }
    dash('konto',
      h('div', { class: 'join-box auth-box' },
        h('div', { class: 'auth-tabs' },
          h('button', { class: 'auth-tab' + (reg ? '' : ' on'), onclick: () => accountScreen('login') }, 'Logowanie'),
          h('button', { class: 'auth-tab' + (reg ? ' on' : ''), onclick: () => accountScreen('register') }, 'Rejestracja')),
        h('h2', {}, reg ? 'Załóż konto' : 'Zaloguj się'),
        login, pw, pw2, msg, send,
        h('p', { class: 'muted small' }, reg
          ? 'Login: 3–16 znaków (małe litery, cyfry, _). Twoje dotychczasowe zestawy z tego urządzenia przejdą na nowe konto.'
          : 'Zestawy zrobione bez logowania zostają na tym urządzeniu jako zestawy gościa.')));
    setTimeout(() => login.focus(), 50);
  }

  // ---------- panel administratora ----------
  async function adminDelete(q, after) {
    if (!confirm('Usunąć zestaw „' + q.title + '” (autor: ' + (q.author || 'anonim') + ') dla wszystkich?')) return;
    try {
      await cloudApi.adminDeleteSet(q.id);
      remoteSets = remoteSets.filter(r => r.id !== q.id);
      notify('Zestaw usunięty.', 'good');
      if (after) after();
    } catch (e) { notify('Nie udało się usunąć (' + (e.code || e.message) + ').', 'bad'); }
  }

  function adminPanel() {
    if (!isAdmin()) { go('odkrywaj'); return; }
    const users = h('div', { class: 'admin-list' }, h('p', { class: 'muted' }, '⏳ Wczytuję…'));
    const sets = h('div', { class: 'admin-list' }, h('p', { class: 'muted' }, '⏳ Wczytuję…'));
    dash('admin',
      h('h2', {}, '🛡️ Panel administratora'),
      h('h3', {}, 'Użytkownicy'), users,
      h('h3', {}, 'Publiczne zestawy'), sets);
    const fail = (box, e) => box.replaceChildren(h('p', { class: 'error' }, 'Błąd: ' + (e.code || e.message) + (/permission/.test(e.code || '') ? ' — czy reguły bazy są opublikowane?' : '')));
    cloudApi.listUsers().then(list => {
      if (!users.isConnected) return;
      const me = cloudApi.uid;
      users.replaceChildren(...(list.length ? list.map(u => h('div', { class: 'admin-row' },
        h('span', { class: 'acct-ic' }, '👤'),
        h('strong', { class: 'grow' }, u.login, u.uid === me ? ' (Ty)' : ''),
        h('span', { class: 'badge' + (u.role === 'admin' ? ' admin' : '') }, u.role === 'admin' ? '🛡️ Admin' : 'Użytkownik'),
        Q.censor(u.login) !== u.login ? h('span', { class: 'badge warn' }, '⚠️ brzydki login') : null,
        u.uid === me || u.boot ? h('span', { class: 'muted small' }, u.boot ? 'główny admin' : '') :
          btn(u.role === 'admin' ? 'Odbierz admina' : 'Daj admina', async () => {
            const role = u.role === 'admin' ? 'user' : 'admin';
            if (!confirm((role === 'admin' ? 'Dać rolę administratora: ' : 'Odebrać rolę administratora: ') + u.login + '?')) return;
            try { await cloudApi.setRole(u.uid, role); notify('Zmieniono rolę: ' + u.login, 'good'); adminPanel(); }
            catch (e) { notify('Nie udało się (' + (e.code || e.message) + ').', 'bad'); }
          }, 'small ghost')
      )) : [h('p', { class: 'muted' }, 'Brak kont.')]));
    }).catch(e => fail(users, e));
    cloudApi.listPublic().then(list => {
      if (!sets.isConnected) return;
      remoteSets = list;
      sets.replaceChildren(...(list.length ? list.map(q => h('div', { class: 'admin-row' },
        h('span', { class: 'set-emoji small-ic' }, q.emoji),
        h('div', { class: 'grow' }, h('strong', {}, q.title), h('div', { class: 'muted small' }, pytan(q.questions.length) + ' · autor: ' + (q.author || 'anonim'))),
        Q.censor(q.title, true) !== q.title || Q.censor(q.desc, true) !== (q.desc || '') ? h('span', { class: 'badge warn' }, '⚠️ brzydka nazwa lub opis') : null,
        btn('Podgląd', () => setDetail(q), 'small ghost'),
        btn('Usuń', () => adminDelete(q, adminPanel), 'small danger')
      )) : [h('p', { class: 'muted' }, 'Nie ma jeszcze publicznych zestawów.')]));
    }).catch(e => fail(sets, e));
  }

  // ---------- eksport / import / kreator zestawów ----------
  function exportQuiz(q) {
    const data = JSON.stringify({ title: q.title, desc: q.desc || '', emoji: q.emoji, visibility: q.visibility || 'public', questions: q.questions }, null, 2);
    const a = h('a', { href: URL.createObjectURL(new Blob([data], { type: 'application/json' })), download: (q.title || 'quiz').replace(/[^\wąćęłńóśźżĄĆĘŁŃÓŚŹŻ -]/g, '') + '.json' });
    document.body.append(a); a.click(); a.remove();
  }
  function importQuiz() {
    const inp = h('input', { type: 'file', accept: '.json,application/json' });
    inp.onchange = () => {
      const f = inp.files[0]; if (!f) return;
      f.text().then(txt => {
        const d = JSON.parse(txt);
        const qs = (d.questions || []).map(Q.qtypes.clean).filter(x => x && typeof x === 'object');
        if (!qs.length) throw new Error('brak pytań');
        const own = Q.quizzes.loadOwn();
        own.unshift({ id: newSetId(), title: String(d.title || 'Zaimportowany zestaw').slice(0, 60), desc: String(d.desc || '').slice(0, 300), emoji: String(d.emoji || '📝').slice(0, 4), visibility: d.visibility === 'private' ? 'private' : 'public', questions: qs });
        Q.quizzes.saveOwn(own); mySets();
        syncSet(own[0]);
      }).catch(e => alert('To nie jest poprawny plik quizu (' + e.message + ').'));
    };
    inp.click();
  }

  const COVER_ICONS = ['📝', '🧠', '🌍', '✖️', '➗', '📐', '🔬', '🧪', '📚', '🎨', '🎵', '⚽', '🏰', '🐾', '💻', '🚀', '🗺️', '🧮', '🌱', '⭐'];

  function editQuiz(orig) {
    const editing = !!(orig && orig.id);
    const quiz = orig ? JSON.parse(JSON.stringify(orig)) : { id: null, title: '', desc: '', emoji: '📝', visibility: 'public', questions: [] };
    if (quiz.visibility !== 'private') quiz.visibility = 'public';
    if (quiz.desc == null) quiz.desc = '';
    quiz.questions = (quiz.questions || []).map(q => Object.assign({ type: 'choice' }, q));
    delete quiz.builtin;
    const section = editing ? 'moje' : 'kreator';
    const leave = () => { if (confirm('Wyjść bez zapisywania?')) mySets(); };
    const steps = n => h('div', { class: 'steps' },
      h('span', { class: 'step ' + (n === 1 ? 'on' : 'done') }, h('b', {}, '1'), ' Szczegóły'),
      h('span', { class: 'step-line' }),
      h('span', { class: 'step' + (n === 2 ? ' on' : '') }, h('b', {}, '2'), ' Pytania'));

    if (editing) stepQuestions(); else stepDetails();

    // ----- krok 1: nazwa, opis, ikonka, widoczność -----
    function stepDetails() {
      const title = h('input', { class: 'title-input', maxlength: '60', placeholder: 'np. Ułamki — klasa 5', value: quiz.title });
      const desc = h('textarea', { class: 'desc-input', rows: '3', maxlength: '300', placeholder: 'O czym jest ten zestaw? (opcjonalnie)', value: quiz.desc });
      const iconPrev = h('div', { class: 'cover-prev' }, quiz.emoji);
      const icons = h('div', { class: 'cover-icons' });
      const drawIcons = () => icons.replaceChildren(...COVER_ICONS.map(ic => h('button', {
        class: 'cover-ic' + (ic === quiz.emoji ? ' on' : ''),
        onclick: () => { quiz.emoji = ic; iconPrev.textContent = Q.mono(ic); drawIcons(); }
      }, ic)));
      drawIcons();
      const vis = h('div', { class: 'vis-opts' });
      const visOpt = (v, ic, name, txt) => h('button', {
        class: 'vis-opt' + (quiz.visibility === v ? ' on' : ''),
        onclick: () => { quiz.visibility = v; drawVis(); }
      }, h('span', { class: 'vis-ic' }, ic), h('strong', {}, name), h('span', { class: 'muted small' }, txt));
      const drawVis = () => vis.replaceChildren(
        visOpt('public', '🌍', 'Publiczny', 'Widoczny w Odkrywaj.'),
        visOpt('private', '🔒', 'Prywatny', 'Tylko w Moich zestawach — nadal możesz go hostować.'));
      drawVis();
      const msg = h('p', { class: 'error' });
      const keep = () => { quiz.title = title.value.trim(); quiz.desc = desc.value.trim(); };
      const next = () => {
        keep();
        if (!quiz.title) { msg.textContent = 'Podaj nazwę zestawu.'; return shake(title); }
        stepQuestions();
      };
      title.oninput = () => { msg.textContent = ''; };
      title.onkeydown = e => { if (e.key === 'Enter') next(); };
      dash(section,
        editing ? back(leave) : null,
        h('h2', {}, editing ? 'Edytuj zestaw' : 'Kreator zestawów'),
        steps(1),
        h('div', { class: 'creator-card' },
          h('div', { class: 'creator-grid' },
            h('div', { class: 'creator-main' },
              h('label', { class: 'field' }, h('span', { class: 'label' }, 'Nazwa zestawu'), title),
              h('label', { class: 'field' }, h('span', { class: 'label' }, 'Opis'), desc),
              h('div', { class: 'field' }, h('span', { class: 'label' }, 'Widoczność'), vis)),
            h('div', { class: 'field creator-side' }, h('span', { class: 'label' }, 'Ikonka zestawu'), iconPrev, icons))),
        msg,
        h('div', { class: 'btn-row left' }, btn('Dalej: pytania →', next, 'big')));
      setTimeout(() => title.focus(), 50);
    }

    // ----- krok 2: pytania różnych typów -----
    function stepQuestions() {
      const list = h('div', { class: 'q-edit-list' });
      const msg = h('p', { class: 'error' });
      const swap = (a, b) => { const qs = quiz.questions; [qs[a], qs[b]] = [qs[b], qs[a]]; draw(); };
      function draw() {
        list.replaceChildren(...(quiz.questions.length ? quiz.questions.map((q, i) => {
          const type = Q.qtypes.typeOf(q);
          const sel = h('select', { class: 'type-select', title: 'Typ pytania', onchange: e => { quiz.questions[i] = Q.qtypes.convert(q, e.target.value); draw(); } },
            Q.qtypes.list.map(t => h('option', { value: t.id, selected: t.id === type.id }, t.name)));
          return h('div', { class: 'q-edit' },
            h('div', { class: 'q-edit-head' },
              h('b', { class: 'q-no' }, i + 1),
              h('span', { class: 'type-ic' }, type.icon), sel,
              h('span', { class: 'grow' }),
              h('button', { class: 'mini', title: 'W górę', disabled: i === 0, onclick: () => swap(i, i - 1) }, '↑'),
              h('button', { class: 'mini', title: 'W dół', disabled: i === quiz.questions.length - 1, onclick: () => swap(i, i + 1) }, '↓'),
              h('button', { class: 'mini', title: 'Duplikuj', onclick: () => { quiz.questions.splice(i + 1, 0, JSON.parse(JSON.stringify(q))); draw(); } }, '⧉'),
              h('button', { class: 'mini danger', title: 'Usuń pytanie', onclick: () => {
                if (Q.qtypes.isEmpty(q) || confirm('Usunąć pytanie ' + (i + 1) + '?')) { quiz.questions.splice(i, 1); draw(); }
              } }, '🗑')),
            h('textarea', { rows: '2', maxlength: '200', placeholder: type.id === 'tf' ? 'Zdanie do oceny, np. „Wieloryb to ryba.”' : 'Treść pytania', value: q.q, oninput: e => { q.q = e.target.value; } }),
            type.edit(q, draw));
        }) : [h('div', { class: 'empty' }, h('p', {}, 'Nie ma jeszcze pytań.'), h('p', { class: 'muted' }, 'Wybierz poniżej typ pierwszego pytania.'))]));
      }
      const addQ = id => {
        quiz.questions.push(Q.qtypes.get(id).blank());
        draw();
        setTimeout(() => { const t = list.lastChild && list.lastChild.querySelector('textarea'); if (t) { t.focus(); t.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, 0);
      };
      function save() {
        const clean = [];
        for (let i = 0; i < quiz.questions.length; i++) {
          const q = quiz.questions[i];
          if (Q.qtypes.isEmpty(q)) continue;
          const r = Q.qtypes.clean(q);
          if (typeof r === 'string') {
            msg.textContent = 'Pytanie ' + (i + 1) + ': ' + r + '.';
            if (list.children[i]) list.children[i].scrollIntoView({ block: 'center', behavior: 'smooth' });
            return;
          }
          clean.push(r);
        }
        if (!clean.length) { msg.textContent = 'Dodaj co najmniej jedno pytanie.'; return; }
        const own = Q.quizzes.loadOwn();
        const rec = { id: quiz.id || newSetId(), title: quiz.title, desc: quiz.desc, emoji: quiz.emoji, visibility: quiz.visibility, questions: clean, updatedAt: Date.now() };
        const idx = own.findIndex(x => x.id === rec.id);
        if (idx >= 0) own[idx] = rec; else own.unshift(rec);
        if (Q.quizzes.saveOwn(own)) { mySets(); syncSet(rec); }
      }
      draw();
      dash(section,
        h('button', { class: 'back', onclick: stepDetails }, '← Wróć do szczegółów'),
        h('h2', {}, editing ? 'Edytuj zestaw' : 'Kreator zestawów'),
        steps(2),
        h('div', { class: 'set-summary' },
          h('span', { class: 'set-emoji' }, quiz.emoji),
          h('div', { class: 'grow' },
            h('strong', {}, quiz.title),
            h('div', { class: 'muted small' }, (quiz.visibility === 'private' ? '🔒 Prywatny' : '🌍 Publiczny') + (quiz.desc ? ' · ' + quiz.desc : ''))),
          btn('✏️ Szczegóły', stepDetails, 'small ghost')),
        list,
        h('div', { class: 'add-q' },
          h('p', { class: 'label' }, 'Dodaj pytanie:'),
          h('div', { class: 'type-tiles' }, Q.qtypes.list.map(t => h('button', { class: 'type-tile', onclick: () => addQ(t.id) },
            h('span', { class: 'type-tile-ic' }, t.icon), h('strong', {}, t.name), h('span', { class: 'muted small' }, t.desc))))),
        msg,
        h('div', { class: 'btn-row left save-row' }, btn('💾 Zapisz zestaw', save, 'big'), editing ? btn('Anuluj', leave, 'ghost') : null));
    }
  }

  // start: ?pin=123456 w adresie od razu otwiera dołączanie
  const urlPin = (new URLSearchParams(location.search).get('pin') || '').replace(/\D/g, '');
  const startHash = location.hash.slice(1);
  if (location.search) history.replaceState(null, '', location.pathname);
  if (urlPin.length === 6) joinScreen(urlPin); else go(SECTIONS.some(x => x.id === startHash) ? startHash : 'odkrywaj');
})();
