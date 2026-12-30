# 讀進全部詩詞和詩話
from load import *

P = poems()
print("poems", len(P), collections.Counter(p[0] for p in P))
C = []
for f in sorted(glob.glob(RAW + "宋词__*.json")):
    C += json.load(open(f))
print("ci", len(C))
print(
    sum(len("".join(p[3])) for p in P if p[0] == "唐"),
    sum(len("".join(c["paragraphs"])) for c in C),
)
pickle.dump((P, C), open("p.pkl", "wb"))
# 詩話全文
S = {}
for f in glob.glob(RAW + "SH__*.txt") + glob.glob(RAW + "诗藏__诗话__*.txt"):
    n = os.path.basename(f).replace("SH__", "").replace("诗藏__诗话__", "")[:-4]
    s = t2s.convert(open(f, encoding="utf8", errors="ignore").read())
    S[n] = "".join(HAN.findall(s))
print(len(S), sum(map(len, S.values())))
pickle.dump(S, open("sh.pkl", "wb"))
