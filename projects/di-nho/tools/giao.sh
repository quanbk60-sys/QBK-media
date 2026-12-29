#!/bin/sh
# ghép tiếng, xuất 1080p và 720p (tổng dưới 40 MB)
cd "$(dirname "$0")/.."; mkdir -p out/dl
f(){ ffmpeg -v error -y -i out/phim.mp4 -i out/tieng.wav -vf "scale=$1:-2" -c:v libx264 -preset medium -crf $2 -maxrate $3 -bufsize $4 -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart out/dl/di-nho-$1.mp4; }
f 1080 21 2000k 4000k & f 720 22 850k 1700k & wait; ls -la out/dl; for r in 1080 720; do ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 out/dl/di-nho-$r.mp4; done
