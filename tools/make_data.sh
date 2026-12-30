#!/bin/sh
# 從頭做一次資料。需要 Python 3、opencc-python-reimplemented、Node.js、curl，約十分鐘。
# 平常改遊戲不用跑這個，data/ 裡已經有做好的。
set -e
cd "$(dirname "$0")/.."; T="$PWD/tools"; mkdir -p work/raw; cd work; cp ../data/picks.txt .
[ -e raw/.done ] || { (cd raw && python3 "$T/download.py"); touch raw/.done; }
[ -e gy.json ] || { npm init -y >/dev/null; npm i tshet-uinh@0.15.4; cp "$T/guangyun.mjs" .; node guangyun.mjs; }
for s in 1_poems 2_cited 3_tone 4_metre 5_corpus 6_early 7_pack; do echo "== $s"; python3 "$T/$s.py"; done
cp small.json common_chars.txt ../data/
python3 "$T/split.py" big.json ../docs
