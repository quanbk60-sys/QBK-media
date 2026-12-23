#!/bin/sh
# Render từng đoạn (chết giữa chừng thì chạy lại, đoạn đã xong được giữ). Cần LIB, PLAYWRIGHT_CHROME.
P=$(cd "$(dirname "$0")" && pwd); cd "$LIB" || exit 1
mkdir -p "$P/out"
for s in "0,1095" "1095,2190" "2190,3285" "3285,4380"; do
  n=$(echo $s | tr , -); f="$P/out/seg-$n.mp4"
  [ -s "$f" ] && { echo "skip $n"; continue; }
  echo "START seg $n $(date -u +%H:%M:%S)"
  node core/render/video.mjs "$P" --size 1080x1920 --fps 24 --workers 4 --q "seg=$s" --out "$f.tmp.mp4" || { echo "FAILED seg $n"; exit 1; }
  mv "$f.tmp.mp4" "$f"; echo "DONE seg $n $(date -u +%H:%M:%S)"
done
echo ALLDONE
