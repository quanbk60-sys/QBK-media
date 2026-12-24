#!/bin/sh
# Cài đồ cho kiểu dựng 3D (miễn phí, từ kho chính thức). Chạy một lần mỗi máy.
cd "$(dirname "$0")" || exit 3
python3 -c 'import cv2, scipy, moderngl' 2>/dev/null || python3 -m pip install -q --root-user-action=ignore moderngl opencv-python-headless scipy \
  || python3 -m pip install -q --break-system-packages moderngl opencv-python-headless scipy
ldconfig -p | grep -q 'libEGL.so.1' || { apt-get update -qq; apt-get install -y -qq libegl1 libgl1-mesa-dri; }
exec python3 -B dung.py --kiem
