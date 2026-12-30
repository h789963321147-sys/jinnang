# 語料庫：唐詩全部、宋詞全部、宋詩熱門、詩經楚辭
from load import *
import zlib
import lzma
import base64

P, C = pickle.load(open("p.pkl", "rb"))
fold = pickle.load(open("fold.pkl", "rb"))
tw = opencc.OpenCC("t2tw")
allch = set()
[allch.update(p[1] + p[2] + "".join(p[3])) for p in P]
twm = {ord(c): tw.convert(c) for c in allch}
twm = {k: v for k, v in twm.items() if len(v) == 1 and v != chr(k)}
twm.update(
    {
        ord(a): b
        for a, b in zip(
            "裏峯羣牀烟遥摇黄卧衆爲靑敎眞徧竝淸歛緑冢嘗凉栖叶牕窻葢蓋緜斵斲濶碁棊粧脩襃巵尊",
            "裡峰群床煙遙搖黃臥眾為青教真遍並清斂綠塚嘗涼棲葉窗窗蓋蓋綿斫斫闊棋棋妝修褒卮尊",
        )
    }
)
twm.pop(ord("叶"), 0)
twm.pop(ord("脩"), 0)
W = lambda s: s.translate(twm)


def clean(ps):
    t = "".join(ps)
    t = re.sub(r"（[^）]*）|\([^)]*\)|〖[^〗]*〗|\{[^}]*\}|\[[^\]]*\]", "", t)
    t = re.sub("[，、；：,;]", "，", t)
    t = re.sub("[。？！?!]", "。", t)
    t = re.sub("[^，。㐀-䶿一-鿿𠀀-𯿿□]", "", t)
    t = re.sub("，+", "，", t)
    return re.sub("。+", "。", t).strip("，。")


out = []
seen = set()


def add(d, a, t, b):
    b = clean(b)
    if len(b) < 9 or b in seen:
        return
    seen.add(b)
    t = re.sub("（[^）]*）|  .*", "", t).strip()
    out.append((d, a, t[:14], b))


for p in P:
    if p[0] == "唐":
        add("唐", W(p[1]), W(p[2]), [W(x) for x in p[3]])
n1 = len(out)
S = [p for p in P if p[0] == "宋"]
qk = json.dumps
S.sort(key=lambda p: -(min(p[4], 200000) + min(p[5], 200000)))
Q = pickle.load(open("q.pkl", "rb"))
need = {q[6] for q in Q if q[1] == "宋"}
for i in need:
    p = P[i]
    add("宋", W(p[1]), W(p[2]), [W(x) for x in p[3]])
for p in S[:6000]:
    if len("".join(p[3])) < 400:
        add("宋", W(p[1]), W(p[2]), [W(x) for x in p[3]])
n2 = len(out)
tr = opencc.OpenCC("s2tw")
for c in C:
    add(
        "詞",
        tr.convert(c["author"]),
        tr.convert(c["rhythmic"]),
        [tr.convert("".join(c["paragraphs"]))],
    )
n3 = len(out)
for x in json.load(open(RAW + "诗经__shijing.json")):
    add(
        "先秦",
        "詩經",
        tr.convert(x["chapter"] + "·" + x["title"]),
        [tr.convert("".join(x["content"]))],
    )
for x in json.load(open(RAW + "楚辞__chuci.json")):
    add(
        "先秦", tr.convert(x["author"]), tr.convert(x["title"]), [tr.convert("".join(x["content"]))]
    )
print(n1, n2 - n1, n3 - n2, len(out) - n3)
txt = "\n".join(f"{d[0]}{a}\t{t}\t{b}" for d, a, t, b in out)
print("chars", len(txt))
pickle.dump((out, twm), open("corp.pkl", "wb"))
cnt = collections.Counter(txt)
print("distinct", len(cnt))
order = [c for c, _ in cnt.most_common()]
ix = {c: i for i, c in enumerate(order)}
u8 = txt.encode()
print(
    "utf8",
    len(u8) / 1e6,
    "gz",
    len(zlib.compress(u8, 9)) / 1e6,
    "xz",
    len(lzma.compress(u8, preset=9)) / 1e6,
)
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
print("max hi", max(a))
za = zlib.compress(bytes(a), 9)
zb = zlib.compress(bytes(b), 9)
print("two-stream", (len(za) + len(zb)) / 1e6, "b64", (len(za) + len(zb)) * 4 / 3 / 1e6)
