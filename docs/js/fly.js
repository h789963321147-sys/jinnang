// ---------- 飛花令 ----------
let FY = { ch: '月', mode: 'me', log: [], used: new Set(), turn: 0, hint: null };
const pool = (ch, o) => {
  const f = fold(ch);
  const r = [];
  (o === 'known' ? DB.known.map((x) => [x, 1]) : DB.cite).forEach(([p, k]) => {
    const a = lineAt(p);
    const b = lineAt(p + a.length + 1);
    [a, b].forEach((s, i) => {
      if (fold(s).includes(f) && !FY.used.has(fold(s))) {
        r.push({ s, a, b, o: p, k });
      }
    });
  });
  return r;
};
const hl = (s, ch) =>
  [...s].map((c) => (fold(c) === fold(ch) ? `<mark>${c}</mark>` : esc(c))).join('');
function flyReset(ch) {
  FY = { ...FY, ch, log: [], used: new Set(), turn: 0, hint: null };
  flyDraw();
  const i = $('#fi');
  i && i.focus({ preventScroll: true });
}
function flyDraw() {
  const box = $('#fy');
  if (!DB.ready) {
    box.innerHTML = '<p class="lead">九萬首詩還在打開，馬上好。</p>';
    return;
  }
  const me = FY.log.filter((x) => x.w === 'me' && !x.help).length;
  box.innerHTML = `<div class="chars">${[...'月花春風雪酒江山夜人雲秋'].map((c) => `<button class="tile ${fold(c) === fold(FY.ch) ? 'on' : ''}" data-c="${c}" style="${st('月花春風雪酒江山夜人雲秋'.indexOf(c))}"><span>${c}</span></button>`).join('')}<input id="fc" maxlength="1" placeholder="其他" aria-label="自己選一個字"></div>
 <div class="modes"><button data-m="me" aria-pressed="${FY.mode === 'me'}">我跟你對</button><button data-m="two" aria-pressed="${FY.mode === 'two'}">和朋友玩，當裁判</button><span>${FY.mode === 'me' ? `你接了 ${me} 句${ME.best[FY.ch] ? `，「${FY.ch}」最高 ${ME.best[FY.ch]} 句` : ''}` : `輪到${FY.turn ? '乙' : '甲'}`}</span></div>
 <div id="log">${FY.log.length ? FY.log.map((x) => `<div class="say ${x.w === 'me' || x.w === '甲' ? 'r' : ''}"><p>${x.h}</p><small>${x.by}</small></div>`).join('') : `<p class="lead">說一句有「${FY.ch}」的詩。唐詩、宋詞、詩經到漢魏六朝都算，宋詩只收了比較有名的。</p>`}</div>
 <p id="fmsg" role="status"></p><form id="ff"><input id="fi" autocomplete="off" enterkeyhint="send" placeholder="有「${FY.ch}」的一句" aria-label="輸入一句詩"><button class="go">送出</button></form><div class="acts"><button id="help">${FY.hint ? '直接告訴我' : '給一點提示'}</button><button id="re">重來</button></div>`;
  $$('.chars .tile').forEach((b) => (b.onclick = () => flyReset(b.dataset.c)));
  $('#fc').onchange = (e) => {
    const c = han(e.target.value)[0];
    c && flyReset(c);
  };
  $$('#fly .modes button').forEach(
    (b) =>
      (b.onclick = () => {
        FY.mode = b.dataset.m;
        flyReset(FY.ch);
      }),
  );
  $('#ff').onsubmit = (e) => {
    e.preventDefault();
    flySay($('#fi').value);
  };
  $('#help').onclick = flyHelp;
  $('#re').onclick = () => flyReset(FY.ch);
  const l = $('#log');
  l.scrollTop = l.scrollHeight;
}
const fmsg = (t) => {
  $('#fmsg').innerHTML = t;
};
function flySay(v) {
  v = String(v).slice(0, 60);
  const f = fold(FY.ch);
  let seg = v.split(/[^㐀-䶿一-鿿]+/).filter(Boolean);
  if (!seg.length) {
    return;
  }
  seg = seg.flatMap((s) =>
    s.length === 10 || s.length === 14 ? [s.slice(0, s.length / 2), s.slice(s.length / 2)] : [s],
  );
  const s = seg.find((x) => fold(x).includes(f));
  if (!s) {
    return fmsg(`這句裡面沒有「${FY.ch}」。`);
  }
  if (s.length < 3) {
    return fmsg('太短了，至少說完一句。');
  }
  if (FY.used.has(fold(s))) {
    return fmsg('這句說過了，換一句。');
  }
  const o = find(s);
  if (o < 0) {
    const k = nearest(s);
    if (k && k.m >= s.length - 2) {
      return (
        fmsg(
          `沒有找到一模一樣的。你是不是要說「<button class="ln" id="fix">${esc(lineAt(k.o))}</button>」？`,
        ),
        ($('#fix').onclick = () => {
          $('#fi').value = lineAt(k.o);
          flySay(lineAt(k.o));
        })
      );
    }
    return fmsg('我這裡找不到這句。可能是元明清的詩、比較冷的宋詩，或是記錯了兩三個字。');
  }
  const x = src(o);
  FY.used.add(fold(s));
  FY.hint = null;
  FY.log.push({
    w: FY.mode === 'me' ? 'me' : FY.turn ? '乙' : '甲',
    h: hl(lineAt(o), FY.ch),
    by: (FY.mode === 'two' ? (FY.turn ? '乙：' : '甲：') : '') + esc(`${x.by}〈${x.ti}〉`),
  });
  if (FY.mode === 'two') {
    FY.turn ^= 1;
    return (flyDraw(), $('#fi').focus({ preventScroll: true }));
  }
  const n = FY.log.filter((z) => z.w === 'me' && !z.help).length;
  if (n > (ME.best[FY.ch] || 0)) {
    ME.best[FY.ch] = n;
    save();
  }
  reply();
  flyDraw();
  $('#fi').focus({ preventScroll: true });
}
function reply() {
  let p = pool(FY.ch);
  if (!p.length) {
    p = pool(FY.ch, 'known');
  }
  if (!p.length) {
    return FY.log.push({ w: 'you', h: '我想不出來了，這個字你贏。', by: '' });
  }
  const c = p[(Math.random() * p.length) | 0];
  const x = src(c.o);
  FY.used.add(fold(c.s));
  FY.log.push({
    w: 'you',
    h: hl(c.a, FY.ch) + '，' + hl(c.b, FY.ch) + '。',
    by: esc(`${x.by}〈${x.ti}〉`),
  });
}
function flyHelp() {
  if (!FY.hint) {
    let p = pool(FY.ch, 'known').filter((x) => x.s.length > 4);
    if (!p.length) {
      p = pool(FY.ch);
    }
    if (!p.length) {
      return fmsg('這個字我也沒有提示了。');
    }
    FY.hint = p[(Math.random() * p.length) | 0];
    const h = FY.hint;
    const x = src(h.o);
    const k = Math.ceil(h.s.length / 2) - 1;
    $('#help').textContent = '直接告訴我';
    return fmsg(`「${h.s.slice(0, k)}${'＿'.repeat(h.s.length - k)}」，${esc(x.by)}寫的。`);
  }
  const h = FY.hint;
  const x = src(h.o);
  FY.hint = null;
  FY.used.add(fold(h.s));
  FY.log.push({
    w: FY.mode === 'me' ? 'me' : FY.turn ? '乙' : '甲',
    help: 1,
    h: hl(h.a, FY.ch) + '，' + hl(h.b, FY.ch) + '。',
    by: esc(`${x.by}〈${x.ti}〉`) + '（這句是提示，不算分）',
  });
  if (FY.mode === 'me') {
    reply();
  } else {
    FY.turn ^= 1;
  }
  flyDraw();
}
