#!/bin/sh
# QBK: đo xem chụp khung từ canvas có nhanh hơn chụp màn hình mà hình vẫn y hệt không (21/12/2026).
#   sh studio/tools/lemo_capture_test.sh <thư mục lemo> [--size 1080x1920] [--q ch=a]
# Render 96 khung đầu theo hai cách, in thời gian mỗi cách, SSIM và kết luận DÙNG / KHÔNG DÙNG. Không đụng vào video thật.
set -e
DIR=$1; shift
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT
HERE=$(cd "$(dirname "$0")" && pwd)
s1=$(date +%s); node "$HERE/lemo_range.mjs" "$DIR" --from 0 --to 96 --chunk 96 --workers 2 --capture screenshot --out "$T/a.mp4" "$@" >/dev/null; e1=$(date +%s)
if ! node "$HERE/lemo_range.mjs" "$DIR" --from 0 --to 96 --chunk 96 --workers 2 --capture canvas --out "$T/b.mp4" "$@" >"$T/b.log" 2>&1; then
  echo "KHÔNG DÙNG: trang không chụp được từ canvas ($(tail -1 "$T/b.log"))"; exit 0; fi
e2=$(date +%s)
ssim=$(ffmpeg -nostats -i "$T/a.mp4" -i "$T/b.mp4" -lavfi ssim -f null - 2>&1 | sed -n 's/.*All:\([0-9.]*\).*/\1/p' | tail -1)
a=$((e1 - s1)); b=$((e2 - e1))
echo "chụp màn hình: ${a}s · canvas: ${b}s · SSIM: ${ssim}"
if awk -v s="$ssim" -v a="$a" -v b="$b" 'BEGIN { exit !(s >= 0.995 && b * 1.1 < a) }'; then echo "DÙNG: thêm --capture canvas khi render phong cách này (vẫn soi mắt 3 khung trước)"; else echo "KHÔNG DÙNG: hình khác hoặc không nhanh hơn rõ"; fi
