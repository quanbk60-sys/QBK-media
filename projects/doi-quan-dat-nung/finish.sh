#!/bin/bash
# Ghép các phần đã render song song (thư mục $1/p*/p.mp4) -> output/raw.mp4, trộn nhạc -> output/final.mp4
set -e; cd "$(dirname "$0")"; S=$1; END=$(python3 -c "import json;print(json.load(open('scene.json'))['duration'])")
for d in p0 p24 p46; do echo "file '$S/$d/p.mp4'"; done > $S/l.txt
ffmpeg -v error -y -f concat -safe 0 -i $S/l.txt -i audio/narration.wav -filter_complex "[1:a]adelay=200:all=1,apad,atrim=0:$END[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k output/raw.mp4
bash mix.sh
