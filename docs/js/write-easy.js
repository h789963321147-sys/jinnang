// ---------- 寫詩：平仄和韻先排好，選詞填進去 ----------
let EZ = null;
let TBL = null;
const FREE = 'x';
function ezNew(n, keepTopic) {
  const [to, sd] = keepTopic && EZ ? [EZ.to, EZ.sd] : TOP[(Math.random() * TOP.length) | 0];
  const g = keepTopic && EZ ? EZ.g : RG[(Math.random() * RG.length) | 0];
  let t = Math.random() < 0.5 ? 'p' : 'z';
  const e1 = n === 7 ? 'p' : 'z';
  const rows = [0, 1, 2, 3].map((i) => {
    if (i) {
      t = i % 2 ? inv(t) : t;
    }
    const e = i % 2 ? 'p' : i ? 'z' : e1;
    const o = n - 5;
    const need = Array(n).fill(FREE);
    if (o) {
      need[1] = inv(t);
    }
    need[o + 1] = t;
    need[o + 3] = inv(t);
    need[o + 4] = e;
    if (t === 'p' && e === 'p') {
      need[o] = 'p';
    }
    if (t === 'z' && e === 'p') {
      need[o + 2] = 'z';
    }
    return { need, e, cut: Math.random() < 0.5, s: [] };
  });
  EZ = { n, to, sd, g, rows, act: [0, 0], pg: 0, q: '' };
  rows.forEach(ezCut);
  ezDraw();
}
function ezCut(r) {
  const n = r.need.length;
  const L = n === 7 ? [2, 2] : [2];
  let p = 0;
  r.s = [...L, ...(r.cut ? [2, 1] : [1, 2])].map((l) => {
    const s = { p, l, w: '' };
    p += l;
    return s;
  });
}
const ezText = () => EZ.rows.map((r) => r.s.map((s) => s.w).join(''));
function ezFit(w, ri, s) {
  const r = EZ.rows[ri];
  if ([...w].length !== s.l) {
    return '字數不合';
  }
  for (let i = 0; i < s.l; i++) {
    const d = r.need[s.p + i];
    if (d !== FREE && !fit(w[i], d)) {
      return `「${w[i]}」這裡要${ZH[d]}聲`;
    }
  }
  if (s.p + s.l === EZ.n && r.e === 'p') {
    const c = w[s.l - 1];
    if (!rhy(c).includes(EZ.g)) {
      return `「${c}」不在「${GN[EZ.g]}」韻裡`;
    }
    if (EZ.rows.some((q, i) => i !== ri && q.e === 'p' && q.s[q.s.length - 1].w.slice(-1) === c)) {
      return `「${c}」已經當過韻腳了`;
    }
  }
  return '';
}
function ezWords(ri, si) {
  const { n } = EZ;
  const r = EZ.rows[ri];
  const s = r.s[si];
  const A = DB.A;
  const D = DB.D;
  const Ls = DB.L[n];
  if (!TBL) {
    TBL = new Uint8Array(65536);
    for (const [c, v] of TN) {
      TBL[c.charCodeAt(0)] = v === 'p' ? 1 : v === 'z' ? 2 : 3;
    }
  }
  const want = [...Array(s.l)].map((_, i) => {
    const d = r.need[s.p + i];
    return d === 'p' ? 1 : d === 'z' ? 2 : 3;
  });
  const end = s.p + s.l === n && r.e === 'p';
  const rh = end
    ? new Set([...RH].filter(([c, v]) => v.includes(EZ.g)).map(([c]) => c.charCodeAt(0)))
    : null;
  const fl = new Uint8Array(65536);
  for (const c of EZ.sd) {
    fl[c.charCodeAt(0)] = 1;
  }
  const pw = si ? r.s[si - 1].w : '';
  const nw = r.s[si + 1] ? r.s[si + 1].w : '';
  const pc = pw ? fold(pw.slice(-1)).charCodeAt(0) : 0;
  const nc = nw ? fold(nw[0]).charCodeAt(0) : 0;
  const M = new Map();
  const l = s.l;
  const p = s.p;
  for (let k = 0; k < Ls.length; k++) {
    const o = Ls[k] + p;
    const a = D.charCodeAt(o);
    if (!(TBL[a] & want[0])) {
      continue;
    }
    let b = 0;
    if (l === 2) {
      b = D.charCodeAt(o + 1);
      if (!(TBL[b] & want[1])) {
        continue;
      }
    }
    if (rh && !rh.has(l === 2 ? b : a)) {
      continue;
    }
    let th = 0;
    for (let i = 0; i < n; i++) {
      th |= fl[D.charCodeAt(Ls[k] + i)];
    }
    const key = a * 65536 + b;
    let m = M.get(key);
    if (!m) {
      M.set(key, (m = [0, 0, 0]));
    }
    m[0]++;
    m[1] += th;
    if (pc && A[o - 1] === pc) {
      m[2]++;
    }
    if (nc && A[o + l] === nc) {
      m[2]++;
    }
  }
  const used = new Set(ezText().join(''));
  for (const c of s.w) {
    used.delete(c);
  }
  const R = [];
  for (const [k, m] of M) {
    if (m[0] < (l === 2 ? 4 : 12)) {
      continue;
    }
    const w =
      String.fromCharCode(Math.floor(k / 65536)) + (l === 2 ? String.fromCharCode(k % 65536) : '');
    if (
      (l === 2 && w[0] === w[1] && m[0] < 20) ||
      [...w].some((c) => used.has(c)) ||
      ezFit(w, ri, s)
    ) {
      continue;
    }
    const own = [...w].some((c) => fl[c.charCodeAt(0)]) ? 2.2 : 1;
    R.push([w, (own * (m[1] + m[2] * 6 + 0.2)) / Math.pow(m[0] + 14, 0.55)]);
  }
  return R.sort((a, b) => b[1] - a[1])
    .slice(0, 96)
    .map((x) => x[0]);
}
function ezNext() {
  const all = [];
  EZ.rows.forEach((r, i) => r.s.forEach((s, j) => all.push([i, j, s.w])));
  const k = all.findIndex((a) => a[0] === EZ.act[0] && a[1] === EZ.act[1]);
  const z = [...all.slice(k + 1), ...all.slice(0, k + 1)].find((a) => !a[2]);
  if (z) {
    EZ.act = [z[0], z[1]];
  }
  EZ.pg = 0;
}
function ezPut(w) {
  EZ.rows[EZ.act[0]].s[EZ.act[1]].w = w;
  ezNext();
  ezDraw();
}
function ezDraw() {
  const box = $('#ezb');
  if (!DB.ready) {
    box.innerHTML = '<p class="lead">九萬首詩還在打開，馬上好。</p>';
    return;
  }
  const [ri, si] = EZ.act;
  const s = EZ.rows[ri].s[si];
  const r = EZ.rows[ri];
  const full = EZ.rows.every((q) => q.s.every((z) => z.w));
  const cand =
    EZ.cands && EZ.ck === [ri, si, ezText()].join()
      ? EZ.cands
      : ((EZ.ck = [ri, si, ezText()].join()), (EZ.cands = ezWords(ri, si)));
  const per = 18;
  const pages = Math.max(1, Math.ceil(cand.length / per));
  const show = cand.slice((EZ.pg % pages) * per, (EZ.pg % pages) * per + per);
  const nd = (d) => (d === FREE ? '<i class="tf"></i>' : `<i class="t${d}"></i>`);
  const num = '一二三四'[ri];
  box.innerHTML = `<div class="ezt"><p>題目：<b>${EZ.to}</b>　押「${GN[EZ.g]}」韻</p><div class="acts"><button id="z5" aria-pressed="${EZ.n === 5}">五個字</button><button id="z7" aria-pressed="${EZ.n === 7}">七個字</button><button id="zt">換題目</button></div></div>
 <div class="cols"><div><div class="paper ez">${EZ.rows.map((q, i) => `<div class="er">${q.s.map((z, j) => `<button class="slot ${i === ri && j === si ? 'cur' : ''} ${z.w ? 'has' : ''}" style="--l:${z.l};${z.w ? st(i * 3 + j * 2 + 1) : ''}" data-i="${i}" data-j="${j}" aria-label="第 ${i + 1} 句第 ${z.p + 1} 字${z.w ? '，' + z.w : '，空的'}">${[...Array(z.l)].map((_, k) => `<span><b>${z.w[k] || ''}</b>${nd(q.need[z.p + k])}</span>`).join('')}</button>`).join('')}<button class="cut" data-i="${i}" aria-label="第 ${i + 1} 句換斷句" title="換斷句">⇄</button></div>`).join('')}<p class="key"><i class="tp"></i>要平聲　<i class="tz"></i>要仄聲　<i class="tf"></i>都可以　⇄ 換斷句</p></div>${full ? '<div id="old"></div>' : ''}</div>
 <div class="pick"><p>第${num}句，選${s.l === 1 ? '一個字' : '一個詞'}${s.p + s.l === EZ.n && r.e === 'p' ? '，這裡是韻腳' : ''}</p><div class="chips">${show.map((w) => `<button class="chip w" data-w="${w}">${w}</button>`).join('') || '<span class="lead">這一格找不到適合的詞，按 ⇄ 換個斷句試試。</span>'}</div><div class="acts"><button id="zm" ${pages < 2 ? 'disabled' : ''}>換一批</button><button id="zc" ${s.w ? '' : 'disabled'}>清掉這格</button></div>
 <form id="zf"><input id="zq" value="${esc(EZ.q)}" placeholder="查一個字，或自己打一個詞" aria-label="查字典" autocomplete="off" maxlength="4"><button>查</button></form><p id="zmsg" role="status"></p><div id="zd"></div></div></div>`;
  $$('.slot').forEach(
    (b) =>
      (b.onclick = () => {
        EZ.act = [+b.dataset.i, +b.dataset.j];
        EZ.pg = 0;
        ezDraw();
      }),
  );
  $$('.cut').forEach(
    (b) =>
      (b.onclick = () => {
        const q = EZ.rows[+b.dataset.i];
        const n = q.s.length;
        const k = q.s.slice(0, n - 2).map((x) => x.w);
        q.cut = !q.cut;
        ezCut(q);
        k.forEach((w, i) => (q.s[i].w = w));
        EZ.act = [+b.dataset.i, n - 2];
        EZ.pg = 0;
        ezDraw();
      }),
  );
  $$('.chip.w').forEach((b) => (b.onclick = () => ezPut(b.dataset.w)));
  $('#zm').onclick = () => {
    EZ.pg++;
    ezDraw();
  };
  $('#zc').onclick = () => {
    s.w = '';
    ezDraw();
  };
  $('#z5').onclick = () => ezNew(5, 1);
  $('#z7').onclick = () => ezNew(7, 1);
  $('#zt').onclick = () => ezNew(EZ.n);
  $('#zf').onsubmit = (e) => {
    e.preventDefault();
    EZ.q = han($('#zq').value);
    ezLook();
  };
  if (EZ.q) {
    ezLook();
  }
  if (full) {
    const L = ezText();
    older(L, null, null, false);
    const a = $('#old .acts');
    a.insertAdjacentHTML('beforeend', '<button id="zh">拿去難的那邊改</button>');
    $('#old').insertAdjacentHTML(
      'afterbegin',
      '<h3>寫好了，自己念一次</h3><p class="lead">簡單版的平仄和韻一定是對的，所以不打分數。哪個詞不像你想說的，點它就能換。</p>',
    );
    $('#zh').onclick = () => {
      $('#ta').value = zh(L.join('\n'));
      level('hard');
    };
  }
}
function ezLook() {
  const q = EZ.q;
  const [ri, si] = EZ.act;
  const s = EZ.rows[ri].s[si];
  const m = $('#zmsg');
  const d = $('#zd');
  m.innerHTML = '';
  d.innerHTML = '';
  if (!q) {
    return;
  }
  if (q.length === s.l) {
    const no = ezFit(q, ri, s);
    m.innerHTML = no
      ? `${esc(no)}，換一格或換個字。`
      : `可以用：<button class="ln" id="zu">把「${esc(q)}」填進去</button>`;
    if (!no) {
      $('#zu').onclick = () => {
        EZ.q = '';
        ezPut(q);
      };
    }
  } else if (q.length > 1) {
    m.textContent = `這一格要${s.l === 1 ? '一個字' : '兩個字'}。`;
  }
  if (q.length === 1) {
    d.innerHTML = dict(q, s.l === 2 ? (w) => !ezFit(w, ri, s) : null);
    $$('#zd .chip').forEach((b) => {
      if (s.l === 2) {
        b.onclick = () => {
          EZ.q = '';
          ezPut(b.dataset.w);
        };
      } else {
        const x = document.createElement('span');
        x.className = 'chip';
        x.innerHTML = b.innerHTML;
        b.replaceWith(x);
      }
    });
  }
}
function level(k) {
  ME.lv = k;
  save();
  $$('#lv button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.l === k));
  $('#hardb').hidden = k !== 'hard';
  $('#ezb').hidden = k === 'hard';
  if (k === 'hard') {
    $('#ezb').innerHTML = '';
    check();
  } else {
    $('#res').innerHTML = '';
    clearTimeout(check.t);
    EZ
      ? ezDraw()
      : DB.ready
        ? ezNew(5)
        : ($('#ezb').innerHTML = '<p class="lead">九萬首詩還在打開，馬上好。</p>');
  }
}
