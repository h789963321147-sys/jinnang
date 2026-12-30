// ---------- 自己解壓縮 ----------
// 舊一點的瀏覽器（iPhone 16.4 以前）沒有 DecompressionStream，就用這段自己解壓縮
function inflate(I, cap) {
  let O = new Uint8Array(cap);
  let o = 0;
  let p = 2;
  let h = 0;
  let n = 0;
  const need = (k) => {
    while (n < k) {
      h |= I[p++] << n;
      n += 8;
    }
  };
  const bits = (k) => {
    if (!k) {
      return 0;
    }
    need(k);
    const v = h & ((1 << k) - 1);
    h >>>= k;
    n -= k;
    return v;
  };
  const grow = (k) => {
    if (o + k > O.length) {
      const N = new Uint8Array(Math.max(O.length * 2, o + k));
      N.set(O);
      O = N;
    }
  };
  const table = (L) => {
    const M = Math.max(...L);
    const T = new Uint16Array(1 << M);
    const c = new Uint16Array(17);
    const x = new Uint16Array(17);
    L.forEach((l) => c[l]++);
    c[0] = 0;
    for (let i = 1; i < 17; i++) {
      x[i] = (x[i - 1] + c[i - 1]) << 1;
    }
    L.forEach((l, s) => {
      if (!l) {
        return;
      }
      let v = x[l]++;
      let r = 0;
      for (let i = 0; i < l; i++) {
        r = (r << 1) | (v & 1);
        v >>= 1;
      }
      for (let i = r; i < 1 << M; i += 1 << l) {
        T[i] = (s << 4) | l;
      }
    });
    return { T, m: (1 << M) - 1 };
  };
  const sym = (t) => {
    while (n <= 15 && p < I.length + 3) {
      h |= (I[p++] || 0) << n;
      n += 8;
    }
    const e = t.T[h & t.m];
    const l = e & 15;
    h >>>= l;
    n -= l;
    return e >> 4;
  };
  const LB = [
    3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131,
    163, 195, 227, 258,
  ];
  const LX = [
    0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0,
  ];
  const DB = [
    1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049,
    3073, 4097, 6145, 8193, 12289, 16385, 24577,
  ];
  const DX = [
    0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13,
    13,
  ];
  for (let end = 0; !end;) {
    end = bits(1);
    const k = bits(2);
    if (k === 0) {
      const d = n & 7;
      h >>>= d;
      n -= d;
      const l = bits(16);
      bits(16);
      grow(l);
      for (let i = 0; i < l; i++) {
        O[o++] = bits(8);
      }
      continue;
    }
    let a;
    let b;
    if (k === 1) {
      const L = [];
      for (let i = 0; i < 288; i++) {
        L.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8);
      }
      a = table(L);
      b = table(Array(30).fill(5));
    } else {
      const l = bits(5) + 257;
      const d = bits(5) + 1;
      const m = bits(4) + 4;
      const C = Array(19).fill(0);
      for (let i = 0; i < m; i++) {
        C[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = bits(3);
      }
      const t = table(C);
      const L = [];
      while (L.length < l + d) {
        const s = sym(t);
        if (s < 16) {
          L.push(s);
        } else {
          const v = s === 16 ? L[L.length - 1] : 0;
          let r = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7);
          while (r--) {
            L.push(v);
          }
        }
      }
      a = table(L.slice(0, l));
      b = table(L.slice(l));
    }
    for (;;) {
      const s = sym(a);
      if (s < 256) {
        if (o === O.length) {
          grow(1);
        }
        O[o++] = s;
        continue;
      }
      if (s === 256) {
        break;
      }
      const l = LB[s - 257] + bits(LX[s - 257]);
      const q = sym(b);
      const d = DB[q] + bits(DX[q]);
      grow(l);
      for (let i = 0; i < l; i++, o++) {
        O[o] = O[o - d];
      }
    }
  }
  return O.subarray(0, o);
}
