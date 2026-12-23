#!/usr/bin/env python3
"""Đo khung hình trống của một phim. Dùng: python3 do_khung_trong.py phim.mp4
Mỗi giây lấy 2 khung, thu nhỏ, chia ô 6x6 điểm; ô không có nét hay chi tiết thì tính là trống.
Đây là máy báo chỗ cần xem, không phải điểm đẹp xấu: nền trơn cố ý (quảng cáo sản phẩm) cũng bị báo.
Thoát 1 nếu quá 40% khung trống hơn 70%, hoặc có khung trống trên 99% ở giữa phim."""
import subprocess, sys
import numpy as np

W, H, O, FPS = 180, 318, 6, 2

def main(p):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-vf", f"fps={FPS},scale={W}:{H},format=gray",
                        "-f", "rawvideo", "-"], capture_output=True)
    n = len(r.stdout) // (W * H)
    if r.returncode or n == 0:
        sys.exit("Không đọc được phim: " + r.stderr.decode()[-300:])
    a = np.frombuffer(r.stdout[: n * W * H], np.uint8).reshape(n, H, W).astype(float)
    b = a.reshape(n, H // O, O, W // O, O)
    trong = (b.std(axis=(2, 4)) < 4).mean(axis=(1, 2)) * 100
    nhieu = (trong > 70).mean() * 100
    giua = [i / FPS for i in range(n) if trong[i] > 99 and FPS <= i < n - FPS]
    print(f"{n} khung. Trống trung vị {np.median(trong):.0f}%. Khung trống hơn 70%: {nhieu:.0f}%. "
          f"Khung trống hoàn toàn giữa phim (giây): {giua or 'không có'}")
    loi = nhieu > 40 or bool(giua)
    print("XEM LẠI BẰNG MẮT" if loi else "Không có gì bất thường về khung trống")
    return int(loi)

if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sys.exit(main(sys.argv[1]))
