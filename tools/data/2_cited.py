# 找出被詩話單獨引用過的對句（不含唐詩三百首、千家詩）
from load import *

P, C = pickle.load(open("p.pkl", "rb"))
S = pickle.load(open("sh.pkl", "rb"))
chars = set()
[chars.update("".join(p[3]) + p[1] + p[2]) for p in P]
[chars.update("".join(c["paragraphs"])) for c in C]
fold = {ord(c): t2s.convert(c) for c in chars}
fold = {k: v for k, v in fold.items() if len(v) == 1 and ord(v) != k}
pickle.dump(fold, open("fold.pkl", "wb"))
F = lambda s: s.translate(fold)
# 對句
D = {}
for i, p in enumerate(P):
    prev = None
    L = []
    for q in p[3]:
        seg = [x for x in re.split("[，。？！；、]", q) if x]
        L.append(seg)
    for j, seg in enumerate(L):
        if (
            len(seg) == 2
            and len(seg[0]) == len(seg[1]) in (5, 7)
            and all(HAN.fullmatch(c) for c in seg[0] + seg[1])
        ):
            k = F(seg[0] + seg[1])
            if k not in D:
                D[k] = (
                    i,
                    j,
                    F("".join(L[j - 1]))[-3:] if j else "#",
                    F("".join(L[j + 1]))[:3] if j + 1 < len(L) else "#",
                )
print("couplets", len(D))
cite = collections.defaultdict(set)
for n, s in S.items():
    for w in (10, 14):
        for a in range(len(s) - w):
            k = s[a : a + w]
            if k in D:
                i, j, pv, nx = D[k]
                if s[a - 3 : a] == pv or s[a + w : a + w + 3] == nx:
                    continue
                cite[k].add(n)
print("cited alone", len(cite), collections.Counter(min(len(v), 9) for v in cite.values()))
fam = set()
for f in ["蒙学__tangshisanbaishou.json", "全唐诗__唐诗三百首.json", "蒙学__qianjiashi.json"]:
    fam_s = F(t2s.convert("".join(HAN.findall(open(RAW + f).read()))))
    fam.add(fam_s)
R = []
for k, v in cite.items():
    i, j, _, _ = D[k]
    p = P[i]
    if any(k[: len(k) // 2] in x for x in fam):
        continue
    R.append((len(v), i, j, p[0], p[1], p[2], p[3][j], p[4], p[5], p[6], sorted(v)))
R.sort(key=lambda r: -r[0])
pickle.dump(R, open("r.pkl", "wb"))
print("not in 300首/千家詩", len(R), collections.Counter(min(r[0], 9) for r in R))
for r in R[:60]:
    print(r[0], r[3], r[4], r[5][:12], r[6], r[7:10])
