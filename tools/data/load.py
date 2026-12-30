import json
import glob
import re
import os
import pickle
import collections
import opencc

RAW = "raw/"
t2s = opencc.OpenCC("t2s")
s2t = opencc.OpenCC("s2tw")
HAN = re.compile(r"[㐀-䶿一-鿿𠀀-𯿿]")


def poems():
    P = []
    for f in sorted(
        glob.glob(RAW + "全唐诗__poet.tang.*.json"), key=lambda x: int(x.split(".")[-2])
    ):
        n = f.split(".")[-2]
        rk = json.load(open(RAW + f"rank__poet__poet.tang.rank.{n}.json"))
        for p, r in zip(json.load(open(f)), rk):
            P.append(
                (
                    "唐",
                    p["author"],
                    p["title"],
                    p["paragraphs"],
                    r.get("baidu", 0),
                    r.get("so360", 0),
                    r.get("google", 0),
                )
            )
    for f in sorted(
        glob.glob(RAW + "全唐诗__poet.song.*.json"), key=lambda x: int(x.split(".")[-2])
    ):
        n = f.split(".")[-2]
        rk = json.load(open(RAW + f"rank__poet__poet.song.rank.{n}.json"))
        for p, r in zip(json.load(open(f)), rk):
            P.append(
                (
                    "宋",
                    p["author"],
                    p["title"],
                    p["paragraphs"],
                    r.get("baidu", 0),
                    r.get("so360", 0),
                    r.get("google", 0),
                )
            )
    return P
