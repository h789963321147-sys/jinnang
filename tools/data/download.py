# 下載原始資料到目前的資料夾（約 230 MB）
from dl import get
from concurrent.futures import ThreadPoolExecutor as X

R = "chinese-poetry/chinese-poetry"
J = []
for i in range(0, 58000, 1000):
    J += [(R, f"全唐诗/poet.tang.{i}.json"), (R, f"rank/poet/poet.tang.rank.{i}.json")]
for i in range(0, 255000, 1000):
    J += [(R, f"全唐诗/poet.song.{i}.json"), (R, f"rank/poet/poet.song.rank.{i}.json")]
for i in range(0, 22000, 1000):
    J += [(R, f"宋词/ci.song.{i}.json")]
G = "garychowcmu/daizhigev20"
N = "六一诗话 沧浪诗话 诗人玉屑 升庵诗话 苕溪渔隐丛话 唐诗纪事 诗话总龟 诗薮 随园诗话 瓯北诗话 石林诗话 后山诗话 中山诗话 温公续诗话 彦周诗话 紫微诗话 竹坡诗话 韵语阳秋 岁寒堂诗话 对床夜语 后村诗话 诚斋诗话 二老堂诗话 环溪诗话 庚溪诗话 藏海诗话 艇斋诗话 观林诗话 风月堂诗话 冷斋夜话 洪驹父诗话 王直方诗话 蔡宽夫诗话 西清诗话 潜溪诗眼 诗林广记 瀛奎律髓 滹南诗话 归田诗话 麓堂诗话 怀麓堂诗话 四溟诗话 艺苑卮言 唐音癸签 诗镜总论 薑斋诗话 姜斋诗话 围炉诗话 载酒园诗话 原诗 带经堂诗话 渔洋诗话 说诗晬语 一瓢诗话 贞一斋诗说 石洲诗话 北江诗话 养一斋诗话 昭昧詹言 雪桥诗话 筱园诗话 岘佣说诗 白雨斋词话 人间词话 蕙风词话 词林纪事 诗式 二十四诗品 文镜秘府论 河岳英灵集 中兴间气集 本事诗 诗人主客图 主客图 全唐诗话 五代诗话 唐才子传 剑溪说诗 野鸿诗的 而庵诗话 寒厅诗话 茗香诗论 答万季埜诗问 师友诗传录 逸老堂诗话 南濠诗话 蓉塘诗话 国雅品 诗谱 吴礼部诗话 梅磵诗话 梅涧诗话 深雪偶谈 娱书堂诗话 碧溪诗话 䂬溪诗话 风骚旨格 诗中旨格 唐子西文录 珊瑚钩诗话 优古堂诗话 临汉隐居诗话 夷白斋诗话 诗学渊源 诗境浅说 唐诗别裁集 唐诗品汇 唐贤三昧集 唐诗三百首 唐百家诗选 全唐诗录 重订诗学津梁 老生常谈 辍锻录 石园诗话 小清华园诗谈 静志居诗话 听秋声馆词话 贺裳诗话 龙性堂诗话 静居绪言 退庵随笔 履园谭诗 筱园诗话 问花楼诗话 三百首".split()


def g(f):
    for d in ["诗藏/诗话", "诗藏/诗集", "诗藏/词话", "诗藏/总集", "集藏/四库别集"]:
        r = get(G, f"{d}/{f}.txt", f"SH__{f}.txt")
        if r != "404":
            return f, d, r


with X(16) as x:
    a = list(x.map(lambda j: (j[1], get(*j)), J))
    b = [z for z in x.map(g, dict.fromkeys(N)) if z]
bad = [p for p, s in a if not isinstance(s, int)]
print("missing", len(bad), bad[:6])
print(len(b))
print(" ".join(f"{f}:{s//1000}k" for f, d, s in b if isinstance(s, int)))
# 其他要用到的檔案
for p in [
    "全唐诗/唐诗三百首.json",
    "蒙学/tangshisanbaishou.json",
    "蒙学/qianjiashi.json",
    "诗经/shijing.json",
    "楚辞/chuci.json",
]:
    print(p, get(R, p))
print("平水韻", get("charlesix59/chinese_word_rhyme", "data/Pingshui_Rhyme.json"))
for f in ["先秦汉魏晋南北朝诗", "陶渊明集"]:
    for d in ["诗藏/诗集", "集藏/总集", "诗藏/总集", "集藏/四库别集", "集藏/别集"]:
        r = get(G, f"{d}/{f}.txt", f"GS__{f}.txt")
        if isinstance(r, int):
            print(f, r)
            break
