// QBK engine3d: nhạc nền tổng hợp bằng code (không bản quyền) + mốc phách để hình nhảy theo nhạc.
// beatTrack(duration, {bpm, mood, offset}) -> Float32Array mono SR; beatTimes(duration, beat) -> [giây...]
// mood: "hype" (kick 4/4, clap phách 2-4, hi-hat móc, bass theo hợp âm) | "chill" (nhẹ, pad hợp âm, ít trống)
import {SR} from '../engine/lib/audio.mjs';

export const MOODS = ['hype', 'chill'];
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
// vòng hợp âm vi-IV-I-V (A thứ - F - C - G), nốt gốc MIDI
const PROG = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];

function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

export function beatTimes(duration, beat = {}) {
  const spb = 60 / (beat.bpm || 120), out = [];
  for (let t = beat.offset || 0; t < duration; t += spb) out.push(+t.toFixed(4));
  return out;
}

export function beatTrack(duration, beat = {}) {
  const bpm = beat.bpm || 120, mood = beat.mood || 'hype', off = beat.offset || 0, spb = 60 / bpm;
  const N = Math.ceil(duration * SR), buf = new Float32Array(N), r = rng(7), noise = () => r() * 2 - 1;
  const add = (t0, len, fn) => { const o = Math.round(t0 * SR), n = Math.round(len * SR); for (let i = 0; i < n && o + i < N; i++) if (o + i >= 0) buf[o + i] += fn(i / SR); };
  const hype = mood === 'hype';
  for (let b = 0, t = off; t < duration; b++, t += spb) {
    const bar = Math.floor(b / 4), chord = PROG[bar % 4], beatInBar = b % 4;
    // kick
    add(t, 0.35, x => Math.sin(2 * Math.PI * (50 + 90 * Math.exp(-x * 30)) * x) * Math.exp(-x * (hype ? 9 : 12)) * (hype ? 0.55 : 0.35));
    // clap / snare on 2 and 4
    if (beatInBar % 2 === 1) { let lp = 0; add(t, 0.22, x => { lp += 0.5 * (noise() - lp); return lp * Math.exp(-x * 22) * (hype ? 0.32 : 0.14); }); }
    // hi-hat on off-beats (hype also 16ths quietly)
    if (hype) for (let k = 0; k < 4; k++) { let pv = 0; const g = k === 2 ? 0.12 : 0.04; add(t + k * spb / 4, 0.05, x => { const w = noise(), hp = w - pv; pv = w; return hp * Math.exp(-x * 80) * g; }); }
    else { let pv = 0; add(t + spb / 2, 0.06, x => { const w = noise(), hp = w - pv; pv = w; return hp * Math.exp(-x * 70) * 0.05; }); }
    // bass: root on every beat (hype: 8th-note pump)
    const root = hz(chord[0] - 24);
    const bassHits = hype ? [0, 0.5] : [0];
    for (const h of bassHits) add(t + h * spb, spb * 0.48, x => { const ph = 2 * Math.PI * root * x; return (Math.sin(ph) + 0.35 * Math.sin(2 * ph)) * Math.min(1, x * 200) * Math.exp(-x * 5) * 0.22; });
    // pad / stab on bar start
    if (beatInBar === 0) add(t, spb * 4, x => { let v = 0; for (const m of chord) { const f = hz(m); v += Math.sin(2 * Math.PI * f * x) + 0.3 * Math.sin(2 * Math.PI * f * 2.003 * x); }
      const env = hype ? Math.exp(-x * 2.5) : Math.min(1, x * 3) * Math.exp(-x * 0.5); return v * env * (hype ? 0.035 : 0.04); });
    // hype: little pluck melody on off-beats
    if (hype && beatInBar !== 0) { const m = chord[(b * 2 + 1) % 3] + 12; add(t + spb / 2, 0.25, x => Math.sin(2 * Math.PI * hz(m) * x) * Math.exp(-x * 14) * 0.05); }
  }
  // gentle fade in/out + soft clip
  const fi = Math.round(0.3 * SR), fo = Math.round(1.2 * SR);
  for (let i = 0; i < N; i++) { let g = 1; if (i < fi) g = i / fi; if (i > N - fo) g = Math.min(g, (N - i) / fo); buf[i] = Math.tanh(buf[i] * 1.2) * g; }
  return buf;
}
