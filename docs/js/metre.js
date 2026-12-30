// ---------- 平仄與韻 ----------
const TN = new Map();
const RH = new Map();
{
  for (const c of SM.tone.z) {
    TN.set(c, 'z');
  }
  SM.tone.p.forEach((s, g) => {
    for (const c of s) {
      TN.set(c, 'p');
      RH.set(c, [...(RH.get(c) || []), g]);
    }
  });
  SM.tone.b.forEach((s, g) => {
    for (const c of s) {
      TN.set(c, 'b');
      RH.set(c, [...(RH.get(c) || []), g]);
    }
  });
}
const GN = [...SM.tone.n];
const tone = (c) => TN.get(c) || '?';
const rhy = (c) => RH.get(c) || [];
const fit = (c, w) => {
  const t = tone(c);
  return t === w || t === 'b' || t === '?';
};
const HZ = /[㐀-䶿一-鿿]/;
const han = (s) => [...s].filter((c) => HZ.test(c)).join('');
const inv = (w) => (w === 'p' ? 'z' : 'p');
const ZH = { p: '平', z: '仄' };
// 五言四種律句，t 是第二字，e 是末字；七言在前面加兩個字，平仄相反
function lineErr(s, t, e) {
  const n = s.length;
  const o = n - 5;
  const er = [];
  const wn = [];
  const need = (i, w) => {
    if (!fit(s[i], w)) {
      er.push([i, w]);
    }
  };
  if (o) {
    need(1, inv(t));
  }
  need(o + 1, t);
  const four = e === 'p' ? (t === 'p' ? 'z' : 'p') : t === 'p' ? 'z' : 'p';
  const alt =
    t === 'p' && e === 'z' && !fit(s[o + 3], 'z') && fit(s[o + 3], 'p') && fit(s[o + 2], 'z');
  if (!alt) {
    need(o + 3, four);
  }
  need(o + 4, e);
  if (t === 'p' && e === 'p' && tone(s[o]) === 'z' && tone(s[o + 2]) === 'z') {
    wn.push([o + 1, '孤平：這句除了韻腳只剩一個平聲']);
  }
  if (
    t === 'z' &&
    e === 'p' &&
    tone(s[o + 2]) === 'p' &&
    tone(s[o + 3]) === 'p' &&
    tone(s[o + 4]) === 'p'
  ) {
    wn.push([o + 2, '三平尾：最後三個字都是平聲']);
  }
  return { er, wn };
}
function metre(L) {
  let best = null;
  const f = L[0].slice(-1);
  const ends = fit(f, 'p') && fit(f, 'z') ? ['z', 'p'] : [tone(f) === 'p' ? 'p' : 'z'];
  for (const e1 of ends) {
    for (const t1 of ['p', 'z']) {
      let t = t1;
      let sum = 0;
      const rows = L.map((s, i) => {
        if (i) {
          t = i % 2 ? inv(t) : t;
        }
        const e = i % 2 ? 'p' : i ? 'z' : e1;
        const r = lineErr(s, t, e);
        sum += r.er.length * 2 + r.wn.length;
        return r;
      });
      if (!best || sum < best.sum) {
        best = { sum, rows };
      }
    }
  }
  return best;
}
function rhyme(L) {
  const ev = L.filter((_, i) => i % 2).map((s) => s.slice(-1));
  const cnt = {};
  ev.forEach((c) => rhy(c).forEach((g) => (cnt[g] = (cnt[g] || 0) + 1)));
  const g = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
  return {
    ev,
    g: g === undefined ? -1 : +g,
    ok: g === undefined ? 0 : cnt[g],
    bad: ev.filter((c) => !rhy(c).includes(+g)),
    dup: ev.filter((c, i) => ev.indexOf(c) !== i),
  };
}
