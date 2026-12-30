// ---------- 拼句 ----------
let RD;
let PZ;
function round() {
  const un = SM.pz.map((_, i) => i).filter((i) => !ME.seen.includes(i));
  let p = shuf(un);
  if (p.length < 10) {
    ME.seen = [];
    p = [...p, ...shuf(SM.pz.map((_, i) => i).filter((i) => !p.includes(i)))];
  }
  const f = p.filter((i) => SM.pz[i][0].length === 5);
  const s = p.filter((i) => SM.pz[i][0].length === 7);
  RD = {
    q: [...f.slice(0, 5), ...s.slice(0, 10 - Math.min(5, f.length))].slice(0, 10),
    i: 0,
    sc: [],
  };
  deal();
}
function deal() {
  if (RD.i >= RD.q.length) {
    return done();
  }
  const p = SM.pz[RD.q[RD.i]];
  const seg = p[1].split('/');
  PZ = {
    up: p[0],
    seg,
    low: seg.join(''),
    by: p[3],
    ti: p[4],
    dy: p[5],
    bk: p[6],
    note: p[7],
    rh: p[8],
    put: [],
    tone: PZ && PZ.tone,
    tl: shuf([...seg, ...p[2].split(' ')]).map((w, i) => ({ w, c: (i * 3 + RD.i) % 10 })),
  };
  drawPz();
}
function drawPz() {
  const n = PZ.up.length;
  const cur = PZ.put.map((i) => PZ.tl[i].w).join('');
  const left = n - cur.length;
  const g = [...PZ.up];
  const cell = [...Array(n)].map((_, i) => `<span>${cur[i] ? esc(cur[i]) : ''}</span>`).join('');
  $('#pz').innerHTML =
    `<div class="top"><p><b>第 ${RD.i + 1} 張</b>，共 ${RD.q.length} 張</p><p>這句押「${PZ.rh}」韻</p></div><div class="desk"><div class="pair">${slip(PZ.up, RD.i + 4, 'big')}<div class="slip big blank" aria-label="你拼的下句：${cur || '空的'}">${cell}</div></div>
 <div class="side"><p class="lead">右邊是古人的上句。用下面的詩箋，拼出你覺得最好的下句。</p><div class="tiles">${PZ.tl
   .map((t, i) => {
     const on = PZ.put.includes(i);
     return `<button class="tile ${on ? 'on' : ''}" data-i="${i}" style="${st(t.c)}" ${!on && t.w.length > left ? 'disabled' : ''} aria-pressed="${on}">${[...t.w].map((c) => `<span>${c}${PZ.tone ? `<small>${{ p: '平', z: '仄', b: '兩讀', '?': '' }[tone(c)]}</small>` : ''}</span>`).join('')}</button>`;
   })
   .join('')}</div>
 <div class="acts"><button class="go" id="open" ${left ? 'disabled' : ''}>翻開古人的</button><button id="undo" ${PZ.put.length ? '' : 'disabled'}>退一張</button><button id="tn">${PZ.tone ? '藏起平仄' : '看平仄'}</button></div></div></div>`;
  $$('.tile').forEach(
    (b) =>
      (b.onclick = () => {
        const i = +b.dataset.i;
        const k = PZ.put.indexOf(i);
        k >= 0 ? PZ.put.splice(k, 1) : PZ.put.push(i);
        drawPz();
      }),
  );
  $('#undo').onclick = () => {
    PZ.put.pop();
    drawPz();
  };
  $('#tn').onclick = () => {
    PZ.tone = !PZ.tone;
    drawPz();
  };
  $('#open').onclick = reveal;
}
function judge(up, s, rh) {
  const n = s.length;
  let ok = true;
  for (let i = 1; i < n; i += 2) {
    const t = tone(up[i]);
    if (t === 'p' || t === 'z') {
      if (!fit(s[i], inv(t))) {
        ok = false;
      }
    }
  }
  return { pz: ok && fit(s[n - 1], 'p'), yun: rhy(s[n - 1]).includes(GN.indexOf(rh)) };
}
function reveal() {
  const s = PZ.put.map((i) => PZ.tl[i].w).join('');
  const n = s.length;
  const hit = [...s].map((c, i) => c === PZ.low[i]);
  const m = hit.filter(Boolean).length;
  const j = judge(PZ.up, s, PZ.rh);
  const sc = m === n ? 100 : Math.round((66 * m) / n) + (j.pz ? 17 : 0) + (j.yun ? 17 : 0);
  RD.sc.push(sc);
  ME.seen.push(RD.q[RD.i]);
  save();
  const say =
    m === n
      ? '跟古人想到一起了'
      : m >= n * 0.6
        ? '很接近，中間差了一念'
        : j.pz && j.yun
          ? '你走了另一條路，而且走得通'
          : j.yun
            ? '韻押上了，平仄還要再順一下'
            : '這次和古人離得比較遠';
  const col = (RD.i * 3 + 7) % 10;
  $('#pz').innerHTML =
    `<div class="top"><p><b>第 ${RD.i + 1} 張</b>，共 ${RD.q.length} 張</p><p>押「${PZ.rh}」韻</p></div><div class="desk"><div class="pair three">${slip(PZ.up, RD.i + 4, 'big')}<figure>${slip(PZ.low, 3, 'big flip', hit)}<figcaption>古人</figcaption></figure><figure>${slip(s, 9, 'big', hit)}<figcaption>你</figcaption></figure></div>
 <div class="side"><div class="score"><strong>${sc}</strong><div><h2>${say}</h2><p>重合 ${m} 個字，共 ${n} 個。平仄${j.pz ? '合' : '不合'}，${j.yun ? '押韻' : '沒押到韻'}。</p></div></div><p class="note">${esc(PZ.note)}</p><p class="by">${PZ.dy}・${esc(PZ.by)}${PZ.ti && !/^句/.test(PZ.ti) ? `〈${esc(PZ.ti)}〉` : '，只留下零散的句子'}。${
   PZ.bk.length > 1
     ? `至少 ${PZ.bk.length} 本詩話抄過它：${PZ.bk
         .slice(0, 4)
         .map((b) => `《${b}》`)
         .join('')}${PZ.bk.length > 4 ? '等' : ''}`
     : ''
 }</p>
 <div class="acts"><button class="go" id="next">${RD.i + 1 < RD.q.length ? '下一張' : '看今天的成績'}</button><button id="keep">收進錦囊</button>${m < n ? '<button id="keep2">我的這句也收</button>' : ''}</div></div></div>`;
  $('#next').onclick = () => {
    RD.i++;
    deal();
  };
  const by = `${PZ.dy}・${PZ.by}`;
  $('#keep').onclick = (e) => keep({ text: PZ.up + '，' + PZ.low + '。', by }, e.target);
  if ($('#keep2')) {
    $('#keep2').onclick = (e) =>
      keep({ text: PZ.up + '，' + s + '。', by: '上句 ' + PZ.by + '，下句 我' }, e.target);
  }
}
function done() {
  const a = Math.round(RD.sc.reduce((x, y) => x + y, 0) / RD.sc.length);
  $('#pz').innerHTML =
    `<div class="fin"><div class="score"><strong>${a}</strong><div><h2>${a >= 80 ? '你和古人的默契很好' : a >= 55 ? '手感出來了' : '先不管分數，讀過十聯好句子了'}</h2><p>十張平均。每張：${RD.sc.join('、')}</p></div></div><div class="acts"><button class="go" id="again">再來十張</button><button id="towrite">換我自己寫</button></div></div>`;
  $('#again').onclick = round;
  $('#towrite').onclick = () => tab('write');
}
