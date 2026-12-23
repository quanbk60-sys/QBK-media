#!/bin/sh
# Ghi tiến độ render vào progress.log mỗi 7 phút cho đến khi render xong hoặc lỗi.
P=$(cd "$(dirname "$0")/.." && pwd); LOG=$P/lemo/out/render.log
while true; do
  sleep 420
  if grep -q ALLDONE $LOG 2>/dev/null; then exit 0; fi
  if grep -q FAILED $LOG 2>/dev/null; then echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) | LOI | Dựng | Render một đoạn bị lỗi, xem lemo/out/render.log" >> $P/progress.log; exit 1; fi
  done_n=$(grep -c "^DONE seg" $LOG); cur=$(awk '/^START seg/{buf=""} /^w[0-9]+ [0-9]+\//{split($2,a,"/"); w[$1]=a[1]} /^START seg/{delete w} END{s=0; for(k in w) s+=w[k]; print s}' $LOG)
  n=$((done_n*1095 + cur))
  echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) | Dựng | Đã render khoảng $n/4380 khung (xong $done_n/4 đoạn)" >> $P/progress.log
done
