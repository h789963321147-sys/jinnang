// ---------- 九萬首詩 ----------
const DB = { ready: 0 };
const un = async (b) => {
  const r = Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
  if (typeof DecompressionStream === 'undefined') {
    return inflate(r, r.length * 2);
  }
  return new Uint8Array(
    await new Response(
      new Blob([r]).stream().pipeThrough(new DecompressionStream('deflate')),
    ).arrayBuffer(),
  );
};
async function openDB(B) {
  const [a, b] = [await un(B.a), await un(B.b)];
  const n = B.n;
  const D = new Uint16Array(n);
  const F = new Uint16Array(n);
  const oc = Uint16Array.from(B.o, (c) => c.charCodeAt(0));
  const fc = Uint16Array.from(B.f, (c) => c.charCodeAt(0));
  let j = 0;
  let tab = 0;
  let st = 0;
  const l5 = [];
  const l7 = [];
  const co = '，'.charCodeAt(0);
  const pe = '。'.charCodeAt(0);
  for (let i = 0; i < n; i++) {
    const k = a[i] < 176 ? a[i] : 176 + (a[i] - 176) * 256 + b[j++];
    const c = oc[k];
    D[i] = c;
    if (c === 10) {
      tab = 0;
      F[i] = 10;
      if (i - st === 5) {
        l5.push(st);
      } else if (i - st === 7) {
        l7.push(st);
      }
      continue;
    }
    if (tab < 2) {
      F[i] = 1;
      if (c === 9) {
        tab++;
        st = i + 1;
      }
      continue;
    }
    if (c === co || c === pe) {
      F[i] = 2;
      if (i - st === 5) {
        l5.push(st);
      } else if (i - st === 7) {
        l7.push(st);
      }
      st = i + 1;
    } else {
      F[i] = fc[k];
    }
  }
  const dec = new TextDecoder('utf-16le');
  DB.D = dec.decode(D);
  DB.F = dec.decode(F);
  DB.A = F;
  DB.L = { 5: Int32Array.from(l5), 7: Int32Array.from(l7) };
  DB.fm = new Map([...B.o].map((c, i) => [c, B.f[i]]));
  let p = 0;
  DB.cite = B.c.map((d, i) => [(p += d), +B.k[i]]);
  p = 0;
  DB.known = B.m.map((d) => (p += d));
  DB.ready = 1;
}
const fold = (s) => [...s].map((c) => DB.fm.get(c) || c).join('');
const SEP = (c) => c <= 2 || c === 10 || c !== c;
const src = (o) => {
  const s = DB.D.lastIndexOf('\n', o) + 1;
  const [a, t] = DB.D.slice(s, s + 60).split('\t');
  return { d: a[0], by: a.slice(1), ti: (t || '').replace(/\s*[”“"]\s*/g, ' ').trim() };
};
const lineAt = (o) => {
  let e = o;
  while (!SEP(DB.A[e])) {
    e++;
  }
  return DB.D.slice(o, e);
};
const count = (w, cap = 5000) => {
  const f = fold(w);
  let i = -1;
  let n = 0;
  let first = -1;
  while ((i = DB.F.indexOf(f, i + 1)) >= 0) {
    if (first < 0) {
      first = i;
    }
    if (++n >= cap) {
      break;
    }
  }
  return { n, first };
};
const find = (s) => {
  const f = fold(s);
  let i = -1;
  while ((i = DB.F.indexOf(f, i + 1)) >= 0) {
    if (SEP(DB.A[i - 1]) && SEP(DB.A[i + f.length])) {
      return i;
    }
  }
  return -1;
};
function nearest(s) {
  const n = s.length;
  const L = DB.L[n];
  if (!L) {
    return null;
  }
  const f = Uint16Array.from(fold(s), (c) => c.charCodeAt(0));
  const A = DB.A;
  let bs = 0;
  let bo = -1;
  for (let k = 0; k < L.length; k++) {
    const o = L[k];
    let m = 0;
    for (let i = 0; i < n; i++) {
      if (A[o + i] === f[i]) {
        m++;
      }
    }
    if (m > bs && m < n) {
      bs = m;
      bo = o;
    }
  }
  return bo < 0 ? null : { m: bs, o: bo };
}
const start = (o) => {
  while (!SEP(DB.A[o - 1])) {
    o--;
  }
  return o;
};
function around(c) {
  const f = fold(c).charCodeAt(0);
  const A = DB.A;
  const D = DB.D;
  const b = {};
  const a = {};
  for (let i = 0; i < A.length; i++) {
    if (A[i] === f) {
      if (A[i - 1] > 10) {
        const w = D[i - 1];
        b[w] = (b[w] || 0) + 1;
      }
      if (A[i + 1] > 10) {
        const w = D[i + 1];
        a[w] = (a[w] || 0) + 1;
      }
    }
  }
  const top = (o) =>
    Object.entries(o)
      .filter((x) => HZ.test(x[0]))
      .sort((x, y) => y[1] - x[1])
      .slice(0, 14)
      .map((x) => x[0]);
  return { b: top(b), a: top(a) };
}
