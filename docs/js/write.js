// ---------- 寫詩：自己寫 ----------
const TOP = [
  ['下班路上的雨', '雨歸暮燈濕路晚寒'],
  ['便利商店半夜的燈', '燈夜寒門影獨眠月'],
  ['想說又沒有說出口的話', '心語言思默寄愁書'],
  ['捷運窗戶裡的自己', '窗影鏡顏人暮塵客'],
  ['冬天第一口熱湯', '冬寒雪火爐暖酒炊'],
  ['做事做到很晚，走廊沒有人', '夜廊靜燈孤月更影'],
  ['朋友傳來的一張照片', '友書故寄別山舊笑'],
  ['雪地上的腳印', '雪跡寒行白孤路鴻'],
  ['沒有趕上的那班車', '車去遲路遠塵別晚'],
  ['舊書裡夾著的紙', '書舊頁字塵葉故墨'],
  ['夏天的雷', '雷雲雨夏電急山風'],
  ['搬家那天的空房間', '空堂舊門塵去寂燕'],
  ['一個人看海', '海潮浪天孤帆遠獨'],
  ['很久沒有聯絡的人', '別書年故夢雁遠憶'],
  ['山上的星星', '星山夜天河露高寒'],
  ['颱風前的天空', '風雲天暮急飛雨黑'],
  ['清晨的菜市場', '曉市菜露人雞早煙'],
  ['貓在曬太陽', '日暖睡閒庭花簾晝'],
  ['失眠', '眠夜枕更漏燈蟲月'],
  ['快要過年', '年歲臘梅新爆酒歸'],
  ['睡在旁邊的書', '書睡枕燈夢卷夜閒'],
  ['走錯路，看到花', '花迷路徑忽香春溪'],
];
const RG = [0, 3, 4, 10, 14, 13, 15, 19, 20, 21, 22, 24, 25, 9];
let LAST = '';
function check() {
  if (ME.lv !== 'hard') {
    return;
  }
  const raw = $('#ta').value;
  ME.draft = raw;
  save();
  const L = raw
    .split(/[\n，。！？、；,.!?;]+/)
    .map(han)
    .filter(Boolean);
  const out = $('#res');
  if (!L.length) {
    out.innerHTML =
      '<p class="lead">先寫一句就好。會邊寫邊標平仄，寫滿四句就幫你查格律和押韻。</p>';
    return;
  }
  const n = L[0].length;
  const reg =
    (L.length === 4 || L.length === 8) && (n === 5 || n === 7) && L.every((s) => s.length === n);
  const m = reg ? metre(L) : null;
  const ry = L.length > 1 && L.length % 2 === 0 ? rhyme(L) : null;
  const rows = L.map((s, i) => {
    const er = m ? new Map(m.rows[i].er) : new Map();
    return `<div class="row">${[...s].map((c, k) => `<button class="ch ${er.has(k) ? 'bad' : ''}" data-c="${c}"><b>${c}</b><i class="t${tone(c) === '?' ? 'q' : tone(c)}"></i></button>`).join('')}</div>`;
  }).join('');
  const msg = [];
  if (m) {
    m.rows.forEach((r, i) => {
      r.er.forEach(([k, w]) =>
        msg.push(`第 ${i + 1} 句的「${L[i][k]}」是${ZH[inv(w)]}聲，這裡要${ZH[w]}聲。`),
      );
      r.wn.forEach((w) => msg.push(`第 ${i + 1} 句${w[1]}。`));
    });
  }
  if (ry) {
    if (ry.g >= 0) {
      if (ry.bad.length) {
        msg.push(`押的是「${GN[ry.g]}」韻，但「${ry.bad.join('」「')}」不在這個韻裡。`);
      }
      if (ry.dup.length) {
        msg.push(`「${ry.dup[0]}」用了兩次當韻腳。`);
      }
    } else {
      msg.push('雙數句的最後一個字都不是平聲，近體詩通常押平聲韻。');
    }
  }
  if (!reg) {
    msg.push(
      L.length < 4
        ? `現在 ${L.length} 句。寫滿四句，每句一樣五個字或七個字，就會查格律。`
        : '每句字數不一樣，當作自由的寫，不查格律。',
    );
  } else if (!msg.length) {
    msg.push('平仄、黏對、押韻全部都合。');
  }
  out.innerHTML = `<div class="paper">${rows}<p class="key"><i class="tp"></i>平　<i class="tz"></i>仄　<i class="tb"></i>兩讀　點一個字，看古人怎麼接</p></div><div id="join"></div><ul class="msg">${msg.map((x) => `<li>${x}</li>`).join('')}</ul><div id="old"></div>`;
  $$('.ch').forEach((b) => (b.onclick = () => join(b.dataset.c)));
  LAST = L.join('|');
  clearTimeout(check.t);
  check.t = setTimeout(() => older(L, m, ry, reg), 450);
}
const dot = (x) => `<i class="t${tone(x) === '?' ? 'q' : tone(x)}"></i>`;
function dict(c, ok) {
  const a = around(c);
  const t = tone(c);
  const g = rhy(c);
  const f = (w, x) => `<button class="chip" data-w="${w}">${w}${dot(x)}</button>`;
  const F = ok || (() => true);
  const A1 = a.a.filter((x) => F(c + x));
  const B1 = a.b.filter((x) => F(x + c));
  const ex = shuf(
    DB.cite.filter(([p]) => {
      const s = lineAt(p);
      return fold(s).includes(fold(c)) || fold(lineAt(p + s.length + 1)).includes(fold(c));
    }),
  ).slice(0, 2);
  return `<div class="join"><p><b class="copyf">${c}</b>${{ p: '平聲', z: '仄聲', b: '平仄兩讀', '?': '我這裡沒有它的平仄' }[t]}${g.length ? `，押「${g.map((x) => GN[x]).join('」「')}」韻` : ''}　<a href="https://www.moedict.tw/${encodeURIComponent(c)}" target="_blank" rel="noopener noreferrer">看萌典的解釋</a>　<a href="https://www.zdic.net/hant/${encodeURIComponent(c)}" target="_blank" rel="noopener noreferrer">漢典</a></p>${ok && !A1.length && !B1.length ? '<p>和它連在一起的常用詞，平仄都不合這一格。</p>' : `<p>古人把「${c}」放在前面</p><div>${A1.map((x) => f(c + x, x)).join('') || '很少這樣用'}</div><p>古人把「${c}」放在後面</p><div>${B1.map((x) => f(x + c, x)).join('') || '很少這樣用'}</div>`}${
    ex.length
      ? `<p>怎麼用的</p>${ex
          .map(([p]) => {
            const s = lineAt(p);
            const z = src(p);
            return `<p class="ex">${hl(s, c)}，${hl(lineAt(p + s.length + 1), c)}。<small>${esc(z.by)}</small></p>`;
          })
          .join('')}`
      : ''
  }</div>`;
}
function join(c) {
  if (!DB.ready) {
    return;
  }
  $('#join').innerHTML = dict(c);
  $$('#join .chip').forEach((b) => (b.onclick = () => ins(b.dataset.w)));
}
function ins(w) {
  w = zh(w);
  const t = $('#ta');
  const s = t.selectionStart ?? t.value.length;
  t.value = t.value.slice(0, s) + w + t.value.slice(t.selectionEnd ?? s);
  t.focus();
  t.selectionStart = t.selectionEnd = s + w.length;
  check();
}
function older(L, m, ry, reg) {
  const box = $('#old');
  if (!box || !L.length) {
    return;
  }
  if (!DB.ready) {
    box.innerHTML = '<p class="lead">九萬首詩還在打開，等一下就可以比對。</p>';
    return;
  }
  const ws = [];
  L.forEach((s) => {
    const n = s.length;
    const add = (i) => {
      const w = s.slice(i, i + 2);
      if (w.length === 2 && !ws.some((x) => x.w === w)) {
        ws.push({ w, ...count(w) });
      }
    };
    if (n === 5 || n === 7) {
      for (let i = 0; i < n - 3; i += 2) {
        add(i);
      }
      const a = s.slice(n - 3, n - 1);
      const b = s.slice(n - 2);
      const ca = count(a).n;
      const cb = count(b).n;
      add(ca >= cb ? n - 3 : n - 2);
    } else {
      for (let i = 0; i + 1 < n; i += 2) {
        add(i);
      }
    }
  });
  const used = ws.filter((x) => x.n);
  const nw = ws.filter((x) => !x.n);
  let best = null;
  const same = [];
  L.forEach((s, i) => {
    const e = find(s);
    if (e >= 0 && s.length > 4) {
      same.push([s, e]);
    }
    const k = nearest(s);
    if (k && (!best || k.m / s.length > best.r)) {
      best = { r: k.m / s.length, m: k.m, s, o: k.o };
    }
  });
  const by = (o) => {
    const x = src(o);
    return `${x.by}〈${x.ti}〉`;
  };
  const g = m
    ? Math.max(0, 50 - m.rows.reduce((a, r) => a + r.er.length * 7 + r.wn.length * 5, 0))
    : 0;
  const y = ry && ry.ev.length ? Math.round((20 * ry.ok) / ry.ev.length) : 0;
  const o = ws.length ? Math.round((30 * used.length) / ws.length) : 0;
  box.innerHTML = `${
    reg
      ? `<div class="score"><strong>${g + y + o}</strong><div><p class="bars">${[
          ['格律', g, 50],
          ['押韻', y, 20],
          ['古意', o, 30],
        ]
          .map(
            (z) =>
              `<span><em>${z[0]}</em><u><s style="width:${(z[1] / z[2]) * 100}%"></s></u>${z[1]}／${z[2]}</span>`,
          )
          .join('')}</p></div></div>`
      : ''
  }
 ${same.length ? `<p class="note">「${esc(same[0][0])}」這句，${esc(by(same[0][1]))}已經寫過了，一字不差。</p>` : ''}
 ${nw.length ? `<h3>這幾個詞，九萬首裡沒有人用過</h3><p class="chips">${nw.map((x) => `<span class="chip new">${esc(x.w)}</span>`).join('')}</p><p class="lead">可能是你發明的，也可能是不通。自己念一次就知道。</p>` : ws.length ? '<h3>你用的每個詞，古人都用過</h3>' : ''}
 ${
   used.length
     ? `<h3>和古人重合的詞</h3><p class="chips">${used
         .sort((a, b) => a.n - b.n)
         .map(
           (x) =>
             `<span class="chip" title="${esc(by(x.first))}">${esc(x.w)}<small>${x.n >= 5000 ? '5000 次以上' : x.n + ' 次'}</small></span>`,
         )
         .join('')}</p>`
     : ''
 }
 ${best && best.m >= 3 ? `<h3>和你最像的一句</h3><p class="like">你寫「${mark(best.s, DB.D.substr(best.o, best.s.length))}」</p><p class="like">古人寫「${mark(DB.D.substr(best.o, best.s.length), best.s)}」<small>${esc(by(best.o))}</small></p>` : ''}
 <div class="acts"><button class="go" id="kp">收進錦囊</button></div>`;
  $('#kp').onclick = (e) =>
    keep({ text: L.map((s, i) => s + (i % 2 ? '。' : '，')).join(''), by: '我', me: 1 }, e.target);
}
const mark = (a, b) =>
  [...a].map((c, i) => (fold(c) === fold(b[i] || '') ? `<mark>${c}</mark>` : c)).join('');
function idea() {
  const g = RG[(Math.random() * RG.length) | 0];
  $('#idea').innerHTML =
    `<p>題目：<b>${TOP[(Math.random() * TOP.length) | 0][0]}</b></p><p>韻腳用「${GN[g]}」韻，點一下就放進去：</p><div class="chips">${[...SM.top[g].slice(0, 22)].map((c) => `<button class="chip" data-c="${c}">${c}</button>`).join('')}</div>`;
  $$('#idea .chip').forEach((b) => (b.onclick = () => ins(b.dataset.c)));
}
