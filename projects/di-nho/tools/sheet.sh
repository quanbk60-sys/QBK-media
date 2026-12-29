#!/bin/sh
# sheet.sh THUMUC OUT.jpg COT RONG
n=$(ls $1/*.jpg | wc -l); r=$(( (n+$3-1)/$3 )); ffmpeg -v error -y -pattern_type glob -i "$1/*.jpg" -vf "scale=$4:-1,tile=$3x$r:padding=6" -frames:v 1 -q:v 3 $2
