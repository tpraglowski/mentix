// MENTIX — cenzura nicków. Q.censor('Super brzydkieslowo') -> 'Super ************'
// Q.censor(tekst, true) — do nazw i opisów zestawów: przepuszcza słowa szkolne (historia, biologia, łacina).
// Zasłania tylko brzydkie słowo, reszta nicku zostaje. Łapie też sztuczki: k.u.r…, 1 zamiast i, powtórzone litery, "k u r…".
(function () {
  'use strict';
  // początki/środki słów — wystarczy, że są gdzieś w nicku (bez polskich znaków)
  const STEMS = ['kurw', 'dupie', 'dupci', 'dupecz', 'jebi', 'jebu', 'gowna', 'gownem', 'gowien', 'kurwa', 'kurwi', 'kurwo', 'kurwy', 'kurew', 'kurva', 'kurfa', 'qrwa', 'qurwa', 'chuj', 'huj', 'pizd', 'pierdol', 'pierdal', 'spierd', 'jeban', 'jebac', 'jebie', 'jebny', 'jebna', 'jebaj', 'zjeb', 'wyjeb', 'pojeb', 'ujeb', 'przyjeb', 'kutas', 'cwel', 'dziwk', 'dupa', 'dupy', 'dupsk', 'dupek', 'gowno', 'gowni', 'skurw', 'zasran', 'posran', 'cipka', 'cipsk', 'debil', 'downie', 'frajer', 'szmaciarz', 'pedofil', 'pedzio', 'ruchac', 'ruchan', 'czarnuch', 'porno', 'penis', 'wagina',
    'fuck', 'shit', 'bitch', 'biatch', 'asshole', 'pussy', 'cunt', 'nigger', 'nigga', 'faggot', 'whore', 'slut', 'dickhead', 'motherf', 'wanker', 'retard', 'hitler'];
  // tylko jako osobne słowo (bo są częścią zwykłych słów, np. "szuka")
  const WORDS = ['dupo', 'dupe', 'suke', 'cipie', 'idioci', 'idioty', 'idiotow', 'kretyni', 'kretynka', 'pedale', 'pedalow', 'suka', 'suko', 'suki', 'cipa', 'cipo', 'cipe', 'cipy', 'pedal', 'pedaly', 'ciota', 'cioty', 'cioto', 'fiut', 'fiuty', 'szmata', 'szmato', 'jebac', 'jeb', 'jebs', 'idiota', 'idiotka', 'idioto', 'kretyn', 'sex', 'seks', 'sexy', 'ass', 'dick', 'cock', 'cum', 'fag', 'rape', 'nazi', 'porn', 'wtf', 'stfu', 'jprdl', 'kys'];
  // zwykłe słowa i nazwiska, które przypadkiem zawierają coś z listy
  const OK = ['thuja', 'yamashita', 'takashita', 'shiitake', 'shitake', 'scunthorpe', 'penisola', 'ishita', 'akshita', 'harshita'];

  const SCHOOL = ['hitler', 'nazi', 'penis', 'wagina', 'sex', 'seks', 'rape', 'cum', 'retard'];

  const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i', '€': 'e', ł: 'l' };
  const plain = ch => { const l = ch.toLowerCase(), b = LEET[l] || l.normalize('NFD')[0]; return b.length === 1 ? b : '\u0001'; };
  const letter = ch => ch !== undefined && /\p{L}/u.test(ch);
  // 'nigga' -> n+ i+ g{2,} a+, a między literami mogą być kropki, kreski itp.
  function rx(word, sep) {
    const parts = [];
    for (const m of word.replace(/ /g, '').matchAll(/(.)\1*/g)) parts.push(m[0].length > 1 ? m[1] + '(?:' + sep + m[1] + '){' + (m[0].length - 1) + ',}' : m[1] + '(?:' + sep + m[1] + ')*');
    return new RegExp(parts.join(sep), 'g');
  }
  const GLUE = '[^a-z0-9 ]{0,2}';
  const rules = [].concat(
    STEMS.map(w => ({ w, r: rx(w, GLUE) })), WORDS.map(w => ({ w, r: rx(w, GLUE), word: true })),
    STEMS.concat(WORDS).map(w => ({ w, r: rx(w, ' +'), word: true })));      // "k u r …"
  const okRules = OK.map(w => new RegExp(w, 'g'));

  Q.censor = function (name, school) {
    const chars = Array.from(String(name || '').normalize('NFC'));
    const text = chars.map(plain).join('');
    const bad = new Array(chars.length).fill(false), safe = bad.slice();
    okRules.forEach(r => { for (const m of text.matchAll(r)) for (let i = 0; i < m[0].length; i++) safe[m.index + i] = true; });
    rules.forEach(({ w, r, word }) => {
      if (school && SCHOOL.includes(w)) return;
      for (const m of text.matchAll(r)) {
        let a = m.index, b = a + m[0].length;
        if (safe[a] || !chars.slice(a, b).some(letter)) continue;        // same cyfry to nie słowo
        if (word && (letter(chars[a - 1]) || letter(chars[b]))) continue;
        while (!word && letter(chars[b]) && chars[b] === chars[b].toLowerCase()) b++;   // końcówka słowa
        for (let i = a; i < b; i++) if (chars[i] !== ' ') bad[i] = true;
      }
    });
    return chars.map((ch, i) => (bad[i] ? '*' : ch)).join('');
  };
})();
