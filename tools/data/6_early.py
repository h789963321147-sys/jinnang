# 先秦到六朝的詩
from load import *

s2 = opencc.OpenCC("s2tw")
s = open(RAW + "GS__先秦汉魏晋南北朝诗.txt", encoding="utf8").read()
L = [x.strip("　 \r") for x in s.split("\n")]
L = [x for x in L if x]
recs = []
au = "漢魏六朝"
ti = ""
for k, x in enumerate(L):
    if (
        re.fullmatch(r"[○◎]?[一-鿿]{2,4}", x)
        and k + 1 < len(L)
        and re.search("字|人[。，]|帝|官|太守|撰", L[k + 1][:60])
        and "【" not in L[k + 1][:3]
    ):
        au = x.strip("○◎")
        continue
    m = re.match("【([^】]*)】?", x)
    if m and len(x) < 80:
        ti = re.sub("诗$", "", re.sub("[（(].*", "", m.group(1)))
        continue
    b = re.sub("（[^）]*）?", "", x)
    q = [z for z in re.split("[。，？！；]", b) if z]
    if len(q) >= 2 and all(re.fullmatch("[一-鿿□]+", z) for z in q):
        n = [len(z) for z in q]
        if (
            sum(z in (4, 5, 7) for z in n) / len(n) > 0.85
            and collections.Counter(n).most_common(1)[0][1] / len(n) > 0.7
        ):
            if len(q) > 120:
                continue
            recs.append((au, ti, q))
print(len(recs), collections.Counter(r[0] for r in recs).most_common(25))
o = []
for a, t, q in recs:
    o.append(
        (
            "先秦",
            s2.convert(a),
            s2.convert(t)[:14],
            s2.convert(
                "".join(z + ("，" if i % 2 == 0 else "。") for i, z in enumerate(q)).rstrip("，。")
            ),
        )
    )
for o_ in o:
    if "採菊東籬" in o_[3] or "采菊東籬" in o_[3] or "池塘生春草" in o_[3] or "行行重行行" in o_[3]:
        print(o_[:3], o_[3][:40])
pickle.dump(o, open("old.pkl", "wb"))
print(sum(len(x[3]) for x in o))
