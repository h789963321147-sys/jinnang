#!/usr/bin/env python3
"""從完整的朱雀仿宋裡取出遊戲用得到的字。改了介面文字或詩庫以後才需要跑。

    python3 tools/font.py ZhuqueFangsong-Regular.ttf

字型下載：https://github.com/TrionesType/zhuque/releases
"""

import json
import re
import sys
from pathlib import Path

import opencc
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "docs" / "fonts" / "zhuque.woff2"
PUNCTUATION = "，。、；：？！「」『』《》〈〉（）…＿／・"


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def needed_characters():
    scripts = [f for f in (ROOT / "docs" / "js").glob("*.js") if f.name != "tables.js"]
    page = read("docs/index.html") + "".join(f.read_text(encoding="utf-8") for f in scripts)
    tables = json.loads(read("docs/js/tables.js").split("const SM = ")[1].rstrip().rstrip(";"))
    page += json.dumps(tables["pz"], ensure_ascii=False) + "".join(tables["top"])
    must = set(re.sub(r"[\x00-\x1f]", "", page)) | set(read("data/common_chars.txt"))
    simplify = opencc.OpenCC("t2s").convert
    return must | {s for c in must for s in simplify(c)} | set(PUNCTUATION)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    characters = needed_characters()
    options = ["--text=" + "".join(sorted(characters)), "--flavor=woff2", f"--output-file={OUTPUT}"]
    subset.main([sys.argv[1], *options])
    available = TTFont(sys.argv[1]).getBestCmap()
    missing = [c for c in characters if ord(c) > 32 and ord(c) not in available]
    print(
        f"{len(characters)} 字，字型裡沒有的 {len(missing)} 字，{OUTPUT.stat().st_size // 1024} KB"
    )
