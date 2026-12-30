#!/bin/sh
# 從頭做一次詩庫、平仄表和題目。需要 Python、opencc、Node.js、curl，約十分鐘，會下載約 230 MB。
# 平常改遊戲不用跑，docs/ 裡已經有做好的。改了 data/picks.txt 才要。
set -e
TOOLS="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$TOOLS/../.." && pwd)"
mkdir -p "$ROOT/work/raw"
cd "$ROOT/work"
cp "$ROOT/data/picks.txt" .

if [ ! -e raw/.done ]; then
  (cd raw && python3 "$TOOLS/download.py")
  touch raw/.done
fi
if [ ! -e gy.json ]; then
  npm init -y >/dev/null
  npm i tshet-uinh@0.15.4
  cp "$TOOLS/guangyun.mjs" .
  node guangyun.mjs
fi
for step in 1_poems 2_cited 3_tone 4_metre 5_corpus 6_early 7_pack; do
  echo "== $step"
  python3 "$TOOLS/$step.py"
done

cp common_chars.txt "$ROOT/data/"
python3 "$TOOLS/tables.py" small.json
python3 "$TOOLS/split.py" big.json
