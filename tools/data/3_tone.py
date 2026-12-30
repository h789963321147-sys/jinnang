# 每個字的平仄與平聲韻部：平水韻表（簡體）配合廣韻（繁體），再用唐詩律句的實際用法修正
from load import *

P, C = pickle.load(open("p.pkl", "rb"))
fold = pickle.load(open("fold.pkl", "rb"))
F = lambda s: s.translate(fold)
J = json.load(open(RAW + "data__Pingshui_Rhyme.json"))
ps = collections.defaultdict(set)
for vol, g in J.items():
    for name, l in g.items():
        for c in l:
            ps[F(c)].add(
                (("平" if "平" in vol else "仄"), t2s.convert(name)[-1] if "平" in vol else "")
            )
gy = json.load(open("gy.json"))
mp = {}
for a, b in {
    "东": "東",
    "冬": "冬鍾",
    "江": "江",
    "支": "支脂之",
    "微": "微",
    "鱼": "魚",
    "虞": "虞模",
    "齐": "齊",
    "佳": "佳皆",
    "灰": "灰咍",
    "真": "真臻諄",
    "文": "文欣殷",
    "元": "元魂痕",
    "寒": "寒桓",
    "删": "刪山",
    "先": "先仙",
    "萧": "蕭宵",
    "肴": "肴",
    "豪": "豪",
    "歌": "歌戈",
    "麻": "麻",
    "阳": "陽唐",
    "庚": "庚耕清",
    "青": "青",
    "蒸": "蒸登",
    "尤": "尤侯幽",
    "侵": "侵",
    "覃": "覃談",
    "盐": "鹽添嚴",
    "咸": "咸銜凡",
}.items():
    for c in b:
        mp[c] = a
gt = {}
for c, l in gy.items():
    gt[c] = {("平", mp.get(x[1], "?")) if x[0] == "平" else ("仄", "") for x in l}
allc = collections.Counter()
for p in P:
    allc.update("".join(p[3]))
for c in C:
    allc.update("".join(c["paragraphs"]))
T = {}
for c in allc:
    if not HAN.fullmatch(c):
        continue
    a = ps.get(F(c), set())
    b = gt.get(c, set())
    t = (a & b) or a or b
    # 平仄交集：字形合併造成的多音要靠廣韻分開
    if a and b:
        ta = {x[0] for x in a}
        tb = {x[0] for x in b}
        k = ta & tb
        if k:
            t = {
                x
                for x in a
                if x[0] in k and (x in b or x[0] == "仄" or not any(y[0] == "平" for y in a & b))
            } or t
    if t:
        T[c] = t
print(
    "有音的字",
    len(T),
    "沒有的",
    sum(1 for c in allc if HAN.fullmatch(c) and c not in T),
    "佔字數",
    sum(allc[c] for c in allc if HAN.fullmatch(c) and c not in T) / sum(allc.values()),
)
print("多音", sum(1 for c in T if len({x[0] for x in T[c]}) > 1))


# 用律詩的二四六位檢查
def tn(c):
    return {x[0] for x in T.get(c, ())}


use = collections.defaultdict(lambda: [0, 0])
for p in P:
    for q in p[3]:
        for s in re.split("[，。？！；、]", q):
            n = len(s)
            if n not in (5, 7):
                continue
            ev = list(range(1, n, 2))
            tt = [tn(s[i]) for i in ev]
            # 期望值：二四六交替
            for z in range(len(ev)):
                exp = set()
                good = True
                for y in range(len(ev)):
                    if y == z:
                        continue
                    if len(tt[y]) != 1:
                        good = False
                        break
                    v = next(iter(tt[y]))
                    exp.add(v if (y - z) % 2 == 0 else ("平" if v == "仄" else "仄"))
                if good and len(exp) == 1 and (n == 7):
                    use[s[ev[z]]][0 if exp == {"平"} else 1] += 1
bad = []
fix = 0
for c, (a, b) in use.items():
    n = a + b
    t = tn(c)
    if n >= 60:
        r = a / n
        if len(t) == 1:
            if (t == {"平"} and r < 0.35) or (t == {"仄"} and r > 0.65):
                bad.append((c, a, b, t))
        elif len(t) == 2:
            if r > 0.93:
                T[c] = {x for x in T[c] if x[0] == "平"}
                fix += 1
            elif r < 0.07:
                T[c] = {x for x in T[c] if x[0] == "仄"}
                fix += 1
print("標示和用法衝突", len(bad), bad[:60])
print("多音定為單音", fix, "剩多音", sum(1 for c in T if len(tn(c)) > 1))
for c in "看過思為教聽忘醒吹歎應勝重長中間乾幹干風月雪上下行知不一":
    print(c, sorted(T[c]), use[c], end=" ")
pickle.dump((T, dict(use)), open("t.pkl", "wb"))
