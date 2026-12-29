#!/bin/bash
# Dựng song song 3 phần rồi ghép, trộn tiếng -> output/final.mp4
cd "$(dirname "$0")"; S=${1:-/tmp/r}; END=$(python3 -c "import json;print(json.load(open('scene.json'))['duration'])")
for r in "0 24" "24 46" "46 $END"; do set -- $r; node ../../studio/engine/render.mjs scene.json --from $1 --to $2 --out $S/p$1 --name p >$S.p$1.log 2>&1 & done; wait
bash finish.sh $S
