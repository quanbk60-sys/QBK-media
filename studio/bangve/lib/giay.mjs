// Giấy vẽ: nền kem có vân loang cũ, hạt giấy mịn, tối dần ở mép. Học từ mẫu: giấy #F3E8D3.
import { fbm, noise2, rng } from './ngau.mjs';

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

export function veGiay(ctx, W, H, o = {}) {
  const { mau = '#F3E8D3', vet = 0.07, hat = 0.035, toiMep = 0.12, seed = 2 } = o;
  const [R, G, B] = hex(mau);
  const img = ctx.createImageData(W, H), d = img.data, r = rng(seed);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const big = fbm(x / 420, y / 420, seed, 4);          // vết loang lớn của giấy cũ
      const mid = fbm(x / 60, y / 60, seed + 50, 3);       // thớ giấy
      const fine = noise2(x / 2.2, y / 2.2, seed + 90);    // hạt
      const ex = Math.min(x, W - 1 - x) / W, ey = Math.min(y, H - 1 - y) / H;
      const edge = Math.pow(1 - Math.min(1, Math.min(ex * 6, ey * 9)), 2);
      let k = 1 - vet * Math.max(0, big - 0.45) * 2.2 - 0.025 * (mid - 0.5) - hat * (fine - 0.5) - toiMep * edge;
      const warm = 1 - 0.5 * (1 - k);                       // chỗ tối ngả vàng nâu, không xám
      const i = (y * W + x) * 4;
      d[i] = Math.max(0, Math.min(255, R * (k + (1 - k) * 0.15)));
      d[i + 1] = Math.max(0, Math.min(255, G * k));
      d[i + 2] = Math.max(0, Math.min(255, B * k * warm + (r() - 0.5) * 2));
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

// Hạt giấy lộ qua lớp màu (bước hoàn thiện): chỗ có màu thì vân giấy hiện rõ hơn, như màu nước thật.
export function hatGiayQuaMau(ctx, W, H, o = {}) {
  const { manh = 0.07, seed = 7 } = o;
  const img = ctx.getImageData(0, 0, W, H), d = img.data;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const lum = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) / 255;
      const g = noise2(x / 1.8, y / 1.8, seed) * 0.6 + noise2(x / 7, y / 7, seed + 3) * 0.4;
      const k = 1 - manh * (1 - lum) * (g - 0.35) * 1.6;
      d[i] *= k; d[i + 1] *= k; d[i + 2] *= k;
    }
  }
  ctx.putImageData(img, 0, 0);
}
