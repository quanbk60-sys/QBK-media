#!/bin/sh
# render.sh RONG OUT.mp4 : 4 tiến trình, mỗi tiến trình một phần tư phim, nối lại
cd "$(dirname "$0")/.."; W=$1; O=$2; N=$(python3 -c "import json;print(int(json.load(open('dung/timeline.json'))['dur']*30))"); T=out/seg$W; mkdir -p $T; rm -f $T/*
for i in 0 1 2 3; do a=$((N*i/4)); b=$((N*(i+1)/4)); node dung/render.mjs seg $T/$i.mp4 $a $b $W > $T/$i.log 2>&1 & done; wait
for i in 0 1 2 3; do echo "file '$i.mp4'"; done > $T/l.txt; ffmpeg -v error -y -f concat -i $T/l.txt -c copy $O; tail -qn1 $T/*.log; echo "cần $N khung, có $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $O)"
