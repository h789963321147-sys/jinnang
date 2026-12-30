// 從《廣韻》取每個字的聲調和韻
import T from 'tshet-uinh';
import fs from 'fs';
const G = T.資料.廣韻;
console.log(Object.keys(G).join(' '));
const out = {};
let n = 0,
  ex;
for (const e of G.iter條目()) {
  ex ??= e;
  const m = e.音韻地位;
  if (!m) continue;
  (out[e.字頭] ??= []).push([m.聲, m.韻, m.等, e.韻目原貌 || e.韻目 || '']);
  n++;
}
console.log(n, JSON.stringify(ex));
fs.writeFileSync('gy.json', JSON.stringify(out));
for (const c of '風看元過') console.log(c, JSON.stringify(out[c]));
