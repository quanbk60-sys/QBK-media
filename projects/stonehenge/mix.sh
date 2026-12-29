#!/bin/bash
# Trộn nhạc tự sáng tác dưới giọng (sidechain), chuẩn hóa −14 LUFS 2 lượt, ra output/final.mp4. Chạy sau: node render.mjs scene.json --name raw
set -e; cd "$(dirname "$0")"
IN=output/raw.mp4; MUS=audio/music.wav; OUT=output/final.mp4; TMP=output/.mix.mp4
FC="[0:a]asplit=2[v][sc];[1:a]volume=0.30[m];[m][sc]sidechaincompress=threshold=0.05:ratio=6:attack=20:release=400[md];[v][md]amix=inputs=2:duration=first:normalize=0[a]"
J=$(ffmpeg -v info -i $IN -i $MUS -filter_complex "$FC;[a]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i $IN -i $MUS -filter_complex "$FC;[a]loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000[out]" -map 0:v -map "[out]" -c:v copy -c:a aac -b:a 160k -movflags +faststart $TMP
# loudnorm tuyến tính bị giới hạn đỉnh nên chỉ ra ≈ −15,5 LUFS: nâng 1,8 dB + limiter (đỉnh ≤ −1 dBTP) → ≈ −14,5 LUFS
ffmpeg -v error -y -i $TMP -af "volume=1.8dB,alimiter=limit=0.82:level=false,aresample=48000" -c:v copy -c:a aac -b:a 160k -movflags +faststart $OUT && rm -f $TMP
ffmpeg -v info -i $OUT -af ebur128=peak=true -f null - 2>&1 | grep -E 'I:|Peak:' | tail -2
