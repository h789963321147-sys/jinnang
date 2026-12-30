# 出題、平仄表、把九萬首詩壓成一個檔
from load import *
import zlib
import base64
import random

random.seed(11)
Q = pickle.load(open("q.pkl", "rb"))
out, twm = pickle.load(open("corp.pkl", "rb"))
T, _ = pickle.load(open("t2.pkl", "rb"))
fold = pickle.load(open("fold.pkl", "rb"))
twm[ord("带")] = "帶"
W = lambda s: s.translate(twm)
s2 = opencc.OpenCC("s2tw")
out = [(d, W(a), W(t), W(b)) for d, a, t, b in out]
# --- 平仄表（以台灣字形為鍵）---
TT = {}
for c, v in T.items():
    k = W(c)
    TT.setdefault(k, set()).update(v)
big = set()
for hi in range(0xA4, 0xFA):
    for lo in list(range(0x40, 0x7F)) + list(range(0xA1, 0xFF)):
        try:
            big.add(bytes([hi, lo]).decode("big5"))
        except:
            pass
byfold = collections.defaultdict(set)
for c, v in T.items():
    byfold[c.translate(fold)].update(v)
cs = opencc.OpenCC("t2s")
add = 0
for c in big:
    if c not in TT:
        v = byfold.get(cs.convert(c))
        if v:
            TT[c] = set(v)
            add += 1
print("平仄表", len(TT), "補台灣字", add, "Big5 沒有的", sum(1 for c in big if c not in TT))
G = "东冬江支微鱼虞齐佳灰真文元寒删先萧肴豪歌麻阳庚青蒸尤侵覃盐咸"
Gt = "東冬江支微魚虞齊佳灰真文元寒刪先蕭肴豪歌麻陽庚青蒸尤侵覃鹽咸"
ze = []
ping = [""] * 30
both = [""] * 30
# 打簡體字也要查得到平仄：發、髮都寫成发，就把兩個字的讀音合起來
SP = collections.defaultdict(set)
for c, v in TT.items():
    x = cs.convert(c)
    if len(x) == 1 and x not in TT:
        SP[x] |= v
print("補簡體字", len(SP))
for c, v in [*TT.items(), *SP.items()]:
    if len(c) != 1 or ord(c) > 0xFFFF:
        continue
    g = {x[1] for x in v if x[0] == "平"}
    z = any(x[0] == "仄" for x in v)
    if not g:
        ze.append(c)
        continue
    for x in g:
        if x in G:
            (both if z else ping)[G.index(x)] += c
tone = {"z": "".join(ze), "p": ping, "b": both, "n": Gt}


# --- 拼句題 ---
def tn(c):
    return {x[0] for x in TT.get(c, ())} or {"平", "仄"}


def rh(c):
    return {x[1] for x in TT.get(c, ()) if x[0] == "平"}


lines = {5: [], 7: []}
for d, a, t, b in out:
    if d in ("唐", "宋"):
        for s in re.split("[，。]", b):
            if len(s) in lines and "□" not in s:
                lines[len(s)].append(s)
print({k: len(v) for k, v in lines.items()})
nx = {}
pv = {}
for n in (5, 7):
    for s in lines[n]:
        for w in (1, 2):
            for i in range(n - w + 1):
                x = s[i : i + w]
                if i + w < n:
                    nx.setdefault((n, i, w, s[i + w]), collections.Counter())[x] += 1
                if i > 0:
                    pv.setdefault((n, i, w, s[i - 1]), collections.Counter())[x] += 1
wf = {}
for n in (5, 7):
    for i in range(n - 1):
        wf[(n, i)] = collections.Counter(s[i : i + 2] for s in lines[n])
cf = collections.Counter()
[cf.update(o[3]) for o in out]
cites = {}
PZ = []
for l in open("picks.txt", encoding="utf8"):
    i, seg, note = l.rstrip("\n").split("|")
    q = Q[int(i)]
    segs = [W(x) for x in seg.split("/")]
    low = "".join(segs)
    up = W(q[4])
    assert low == W(q[5]), (low, W(q[5]))
    n = len(low)
    dec = []
    pos = 0
    used = set(low + up)
    for k, w in enumerate(segs):
        L = len(w)
        c = collections.Counter()
        if pos + L < n:
            c.update({x: v * 1.0 for x, v in nx.get((n, pos, L, low[pos + L]), {}).items()})
        if pos > 0:
            c.update({x: v * 1.0 for x, v in pv.get((n, pos, L, low[pos - 1]), {}).items()})
        last = pos + L == n
        cand = [
            x
            for x, v in c.most_common(400)
            if not set(x) & used
            and v >= 2
            and (L == 2 or cf[x] >= 2500)
            and len(set(x)) == len(x)
            and (L == 1 or wf[(n, pos)][x] >= 12)
            and all(ch in TT for ch in x)
        ]
        want = 2 if (L == 2 or last) and n == 5 else (2 if last or (L == 2 and k in (0, 1)) else 1)
        if n == 7 and k == 2:
            want = 1
        got = []
        if last:
            r0 = rh(low[-1])
            same = [x for x in cand if rh(x[-1]) & r0][:9]
            oth = [x for x in cand if not rh(x[-1]) & r0][:9]
            if same:
                got.append(random.choice(same))
            if oth:
                got.append(random.choice([o for o in oth if o not in got]))
        else:
            ev = [(pos + j) for j in range(L) if (pos + j) % 2 == 1]
            good = [
                x
                for x in cand
                if all(tn(x[e - pos]) & tn(low[e]) and len(tn(x[e - pos])) == 1 for e in ev)
            ][:14]
            badt = [x for x in cand if ev and all(not (tn(x[e - pos]) & tn(low[e])) for e in ev)][
                :10
            ]
            if good:
                got.append(random.choice(good))
            if want > 1 and badt:
                got.append(random.choice(badt))
            elif want > 1 and len(good) > 1:
                got.append(random.choice([g for g in good if g not in got]))
        for g in got[:want]:
            dec.append(g)
            used |= set(g)
        pos += L
    IMG = "明月 春風 秋風 白雲 落花 流水 夕陽 青山 細雨 寒燈 孤舟 古寺 疏鐘 芳草 楊柳 殘雪 清露 獨鶴 歸雁 荒城 短笛 空山 斷橋 野渡 寒鴉 晚照 幽人 小樓 平沙 深院 微霜 客心 故人 長江 新月 暗香 高臺 歸夢 山色 秋水 滿船 半窗 幾處 無限 不知 忽聞 猶有 應是".split()
    random.shuffle(IMG)
    for g in IMG:
        if len(dec) >= (5 if n == 5 else 6):
            break
        if not set(g) & used:
            dec.append(g)
            used |= set(g)
    r = sorted(rh(low[-1]))
    PZ.append(
        [
            up,
            "/".join(segs),
            " ".join(dec),
            W(q[2]),
            re.sub("  .*|（.*", "", W(q[3])).strip(),
            q[1],
            [s2.convert(x) for x in q[7]],
            note,
            Gt[G.index(r[0])] if r else "",
        ]
    )
for p in PZ[:12] + PZ[70:84]:
    print(p[0], p[1], "|", p[2], "|", p[8])
print(
    len(PZ),
    "沒有韻",
    [p[1] for p in PZ if not p[8]],
    "假箋數",
    collections.Counter(len(p[2].split()) for p in PZ),
)
# --- 語料打包 ---
R = pickle.load(open("r.pkl", "rb"))
seen = {o[3] for o in out}
fixli = lambda t: re.sub(
    "(?<=[一二三四五六七八九十百千萬幾數餘故鄉鄰閭海公])裡|裡(?=[閭巷門人語仁])", "里", t
)
out = [(d, a, t, fixli(b) if d in ("詞", "先秦") else b) for d, a, t, b in out]
flat = lambda p: (
    [p]
    if isinstance(p, str)
    else [z for y in (p.get("paragraphs", []) if isinstance(p, dict) else p) for z in flat(y)]
)


def clean(ps):
    t = "".join(flat(ps))
    t = re.sub("（[^）]*）", "", t)
    t = re.sub("[，、；：,;]", "，", t)
    t = re.sub("[。？！?!]", "。", t)
    t = re.sub("[^，。㐀-䶿一-鿿]", "", t)
    return t.strip("，。")


n0 = len(out)
for x in json.load(open(RAW + "全唐诗__唐诗三百首.json")):
    out.append(("唐", W(x["author"]), W(x["title"])[:14], W(clean(x["paragraphs"]))))
for g in json.load(open(RAW + "蒙学__qianjiashi.json"))["content"]:
    for x in g["content"]:
        out.append(
            (
                "宋" if "宋" in x["author"][:3] else "唐",
                W(re.sub("（.*?）", "", x["author"])),
                W(x["chapter"])[:14],
                W(clean(x["paragraphs"])),
            )
        )
out = [o for i, o in enumerate(out) if i < n0 or o[3] not in seen]
print("課本版本", len(out) - n0)
tao = "".join(HAN.findall(open(RAW + "GS__陶渊明集.txt", encoding="utf8").read()))
cs0 = opencc.OpenCC("t2s")
for d, a, t, b in pickle.load(open("old.pkl", "rb")):
    out.append(
        (
            "先秦",
            "陶淵明" if "".join(cs0.convert(b[:11]).split("，"))[:10] in tao else "漢魏六朝",
            t,
            fixli(b),
        )
    )
print("全部", len(out))
txt = "\n".join(f'{ {"唐":"T","宋":"S","詞":"C","先秦":"A"}[d]}{a}\t{t}\t{b}' for d, a, t, b in out)
txt = "".join(c if ord(c) < 0x10000 else "□" for c in txt)
cnt = collections.Counter(txt)
order = [c for c, _ in cnt.most_common()]
ix = {c: i for i, c in enumerate(order)}
a = bytearray()
b = bytearray()
for c in txt:
    i = ix[c]
    if i < 176:
        a.append(i)
    else:
        j = i - 176
        a.append(176 + j // 256)
        b.append(j % 256)
za = zlib.compress(bytes(a), 9)
zb = zlib.compress(bytes(b), 9)
# 摺疊表：簡體化後同形的字算同一個字
fo = "".join((lambda z: z if len(z) == 1 and ord(z) < 0x10000 else c)(cs.convert(c)) for c in order)
# 詩話引過的句子位置
FT = txt.translate({ord(c): f for c, f in zip(order, fo)})
pos = []
fm = lambda s: "".join(cs.convert(c) if True else c for c in W(s))
miss = 0
fam = "".join(
    cs.convert("".join(HAN.findall(open(RAW + f).read())))
    for f in ["蒙学__tangshisanbaishou.json", "全唐诗__唐诗三百首.json", "蒙学__qianjiashi.json"]
)
D = {}
start = 0
for m in re.finditer(r"[^\n]+", FT):
    pass
idx = {}
for m in re.finditer(
    r"(?<=[，。\t])([^，。\t\n]{5}|[^，。\t\n]{7})，([^，。\t\n]{5}|[^，。\t\n]{7})(?=[，。\n]|$)",
    FT,
):
    idx.setdefault(m.group(1) + m.group(2), m.start(1))
for r in R:
    x = [y for y in re.split("[，。？！；、]", r[6]) if y]
    k = "".join(cs.convert(c) for c in W(x[0] + x[1]))
    if k in idx:
        pos.append((idx[k], min(r[0], 9)))
    else:
        miss += 1
famp = sorted(v for k, v in idx.items() if k in fam)
pos.sort()
print("詩話句", len(pos), "對不到", miss, "三百首/千家詩句", len(famp))
de = lambda l: [y - x for x, y in zip([0] + l, l)]
# 各韻常用韻腳
rt = [collections.Counter() for _ in range(30)]
for d, _, _, t in out:
    if d in ("唐", "宋"):
        for s in t.split("。"):
            z = s.split("，")
            if len(z) == 2 and len(z[1]) in (5, 7):
                c = z[1][-1]
                g = [x for x in rh(c)]
                if len(g) == 1 and g[0] in G:
                    rt[G.index(g[0])][c] += 1
top = ["".join(c for c, _ in x.most_common(30)) for x in rt]
print(top[:3])
meta = {
    "tone": tone,
    "top": top,
    "n": {
        "poems": len(out),
        "chars": sum(len(o[3].replace("，", "").replace("。", "")) for o in out),
        "tang": sum(o[0] == "唐" for o in out),
        "ci": sum(o[0] == "詞" for o in out),
        "song": sum(o[0] == "宋" for o in out),
    },
}
ts = [(c, f) for c, f in zip(order, fo) if c != f and c not in "乾"]
meta["ts"] = ["".join(c for c, _ in ts), "".join(f for _, f in ts)]
json.dump({"pz": PZ, **meta}, open("small.json", "w"), ensure_ascii=False, separators=(",", ":"))
b64 = lambda x: base64.b64encode(x).decode()
json.dump(
    {
        "o": "".join(order),
        "f": fo,
        "n": len(txt),
        "a": b64(za),
        "b": b64(zb),
        "c": de([p for p, _ in pos]),
        "k": "".join(str(k) for _, k in pos),
        "m": de(famp),
    },
    open("big.json", "w"),
    ensure_ascii=False,
    separators=(",", ":"),
)
print(meta["n"], os.path.getsize("small.json") / 1e3, "KB", os.path.getsize("big.json") / 1e6, "MB")
open("common_chars.txt", "w", encoding="utf8").write(
    "".join(c for c, _ in cnt.most_common(5200) if ord(c) > 32)
)
