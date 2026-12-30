// ---------- 共用的零件：存檔、簡體顯示、換分頁 ----------
const $ = (q) => document.querySelector(q);
const $$ = (q) => [...document.querySelectorAll(q)];
const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
  );
const COL = [
  ['#b3263e', '#fff'],
  ['#f2a9ae', '#33212a'],
  ['#f0805a', '#33212a'],
  ['#f3c63f', '#33212a'],
  ['#1f5673', '#fff'],
  ['#8fc1d4', '#33212a'],
  ['#2f6b4f', '#fff'],
  ['#a9cf9b', '#33212a'],
  ['#4fa08b', '#33212a'],
  ['#dfe6ec', '#33212a'],
];
const st = (i) => {
  const c = COL[i % 10];
  return `--c:${c[0]};--t:${c[1]}`;
};
document.getElementById('wait').remove();
// 存在瀏覽器裡的東西也可能被改過，讀進來先檢查型別和長度，不對的就丟掉
let ME = { kept: [], seen: [], best: {}, draft: '', lv: 'easy' };
{
  const S = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
  let m = {};
  try {
    m = JSON.parse(localStorage.getItem('jinnang')) || {};
  } catch (e) {}
  if (Array.isArray(m.kept)) {
    ME.kept = m.kept
      .filter((k) => k && typeof k.text === 'string')
      .slice(0, 2000)
      .map((k) => ({ text: S(k.text, 400), by: S(k.by, 60), ...(k.me ? { me: 1 } : {}) }));
  }
  if (Array.isArray(m.seen)) {
    ME.seen = m.seen.filter((i) => Number.isInteger(i) && i >= 0 && i < SM.pz.length);
  }
  if (m.best && typeof m.best === 'object') {
    for (const k of Object.keys(m.best).slice(0, 500)) {
      if (HZ.test(k) && [...k].length === 1 && Number.isInteger(m.best[k])) {
        ME.best[k] = m.best[k];
      }
    }
  }
  ME.draft = S(m.draft, 600);
  if (m.lv === 'hard') {
    ME.lv = 'hard';
  }
  ME.sc = typeof m.sc === 'boolean' ? m.sc : /^zh-(cn|sg|hans)/i.test(navigator.language || '');
}
// 简体显示：只換畫面上的字，比對和平仄照舊用繁體算
const TS = new Map([...SM.ts[0]].map((c, i) => [c, [...SM.ts[1]][i]]));
const zh = (s) => (ME.sc ? [...s].map((c) => TS.get(c) || c).join('') : s);
const save = () => {
  try {
    localStorage.setItem('jinnang', JSON.stringify(ME));
  } catch (e) {}
  $('#bagn').textContent = ME.kept.length;
};
const shuf = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const slip = (s, i, cls = '', mk) =>
  `<div class="slip ${cls}" style="${st(i)}">${[...s].map((c, k) => `<span class="${mk && mk[k] ? 'hit' : ''}">${esc(c)}</span>`).join('')}</div>`;
const keep = (o, b) => {
  if (!ME.kept.some((x) => x.text === o.text)) {
    ME.kept.unshift(o);
    save();
    const g = $('#bag');
    g.classList.remove('jump');
    void g.getBoundingClientRect();
    g.classList.add('jump');
  }
  if (b) {
    b.textContent = '已經在錦囊裡';
    b.disabled = true;
  }
};
function tab(k) {
  $$('nav button').forEach((b) => b.setAttribute('aria-selected', b.dataset.k === k));
  $$('main>section').forEach((s) => (s.hidden = s.id !== k));
  document.body.classList.toggle('slim', k !== 'play');
  if (k === 'bagp') {
    drawBag();
  }
  if (k === 'write') {
    level(ME.lv || 'easy');
  }
  if (k === 'fly') {
    flyDraw();
  }
}
