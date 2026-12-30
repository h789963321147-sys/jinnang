# 只留下合律的對句
from load import *

T, use = pickle.load(open("t.pkl", "rb"))
R = pickle.load(open("r.pkl", "rb"))
fold = pickle.load(open("fold.pkl", "rb"))
for c, g in {"先": "先", "攢": "寒", "槎": "麻", "茆": "肴", "拚": "寒"}.items():
    T[c] = {("平", g)}
T["忘"] = {("平", "阳"), ("仄", "")}
T["不"] = {("仄", "")}
T["歛"] = T["崦"] = {("仄", "")}
T["伎"] = {("仄", "")}
pickle.dump((T, use), open("t2.pkl", "wb"))


def tn(c):
    return {x[0] for x in T.get(c, ())} or {"平", "仄"}


def lv(s):  # 合律：偶數位交替
    n = len(s)
    r = set()
    for st in "平仄":
        ok = all(
            (st if k % 2 == 0 else ("仄" if st == "平" else "平")) in tn(s[i])
            for k, i in enumerate(range(1, n, 2))
        )
        if ok:
            r.add(st)
    if n >= 5 and s[-1:]:
        pass
    return r


def ok(a, b):
    x, y = lv(a), lv(b)
    z = any((p == "平" and "仄" in y) or (p == "仄" and "平" in y) for p in x)
    return (
        z and "平" in tn(b[-1]) and "仄" in tn(a[-1]) and not all(tn(c) == {"平"} for c in b[-3:])
    )


Q = []
for r in R:
    a, b = [x for x in re.split("[，。？！；、]", r[6]) if x][:2]
    if ok(a, b):
        Q.append((r[0], r[3], r[4], r[5], a, b, r[1], r[10]))
pickle.dump(Q, open("q.pkl", "wb"))
print(len(Q), collections.Counter(min(q[0], 7) for q in Q))
