// QBK engine3d: nhân vật chibi dẫn chuyện "Bin" vẽ bằng SVG (nhân vật riêng của QBK, không chép nhân vật của mẫu).
// chibiSVG({pose, expr, talk, T, outfit}) trả về chuỗi <svg>. Khung vẽ 200x300, chân chạm đáy (y=300), quay mặt về người xem.
// pose: idle | present | point | wave | think | thumbs | shrug | cheer | surprise
// expr: happy | smile | surprise | think | wink | worry | proud
export const POSES = ['idle', 'present', 'point', 'wave', 'think', 'thumbs', 'shrug', 'cheer', 'surprise'];
export const EXPRS = ['happy', 'smile', 'surprise', 'think', 'wink', 'worry', 'proud'];

const OUTFITS = {
  cam: {jacket: '#FF7A2F', jacketDark: '#D9581A', shirt: '#FFFFFF', pants: '#2B3245', shoes: '#F4F1EA', sole: '#C9C3B8'},
  xanh: {jacket: '#2F7BFF', jacketDark: '#1F5BC4', shirt: '#FFFFFF', pants: '#232838', shoes: '#F4F1EA', sole: '#C9C3B8'},
  den: {jacket: '#22252D', jacketDark: '#15171C', shirt: '#FFFFFF', pants: '#1A1C22', shoes: '#F4F1EA', sole: '#C9C3B8'},
};
const SKIN = '#FFE3CC', SKIN_SH = '#F5C9A8', HAIR = '#1E1B22', INK = '#1E1B22';

// arm angles (deg, 0 = hanging down, + = swing toward the character's outside/up), elbow bend (deg)
// [leftShoulder, leftElbow, rightShoulder, rightElbow]; "left" = screen left (character's right hand)
// góc dương = vung ra ngoài / giơ lên; khuỷu âm = gập vào trong (về phía mặt)
const ARMS = {
  idle: [12, 8, 12, 8], present: [12, 8, 50, 45], point: [12, 8, 128, 6], wave: [12, 8, 112, 30],
  think: [22, -150, 12, 8], thumbs: [12, 8, 40, 110], shrug: [35, 60, 35, 60], cheer: [128, 18, 128, 18], surprise: [40, 120, 40, 120],
};

function arm(side, sh, el, o, wave, T, thumbUp) {
  // side: -1 screen-left, +1 screen-right. shoulder pivot at (100 + side*30, 178). SVG rotate(+) quay theo chiều kim đồng hồ,
  // nên tay trái màn hình vung ra ngoài là +, tay phải là -.
  const x = 100 + side * 30, y = 178, rot = -side * sh + (wave ? Math.sin(T * 9) * 14 : 0);
  const hand = `<circle cx="0" cy="34" r="9.5" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>`;
  const thumb = thumbUp ? `<rect x="-4.5" y="34" width="9" height="17" rx="4.5" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/>` : '';
  return `<g transform="translate(${x} ${y}) rotate(${rot})">
    <rect x="-9" y="-4" width="18" height="34" rx="9" fill="${o.jacket}" stroke="${INK}" stroke-width="3"/>
    <g transform="translate(0 26) rotate(${-side * el})"><rect x="-8" y="-2" width="16" height="30" rx="8" fill="${o.jacket}" stroke="${INK}" stroke-width="3"/>
      <rect x="-8.5" y="20" width="17" height="6" rx="3" fill="${o.jacketDark}"/>${thumb}${hand}</g></g>`;
}

function face(expr, talk, blink, T) {
  // eyes centred at (78,112) and (122,112)
  const eyeOpen = (cx) => `<g transform="translate(${cx} 112) scale(1 ${blink})"><ellipse rx="8.5" ry="11" fill="${INK}"/><circle cx="3" cy="-4" r="3.4" fill="#fff"/><circle cx="-2.5" cy="4" r="1.6" fill="#fff"/></g>`;
  const eyeArc = (cx) => `<path d="M${cx - 9} 114 Q${cx} 102 ${cx + 9} 114" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  const eyeRound = (cx) => `<circle cx="${cx}" cy="111" r="9" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${cx}" cy="111" r="4" fill="${INK}"/>`;
  const eyeUp = (cx) => `<g transform="translate(${cx} 112) scale(1 ${blink})"><ellipse rx="8" ry="10" fill="${INK}"/><circle cx="2" cy="-6" r="3.2" fill="#fff"/></g>`;
  let eyes, brows = '', mouth, extra = '';
  const m = Math.max(0, Math.min(1, talk));
  const talkMouth = m > 0.08 ? `<path d="M88 138 Q100 ${140 + 16 * m} 112 138 Z" fill="#7A2430" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M93 ${141 + 9 * m} Q100 ${145 + 6 * m} 107 ${141 + 9 * m}" fill="none" stroke="#FF8C8C" stroke-width="3" stroke-linecap="round"/>` : null;
  switch (expr) {
    case 'happy': eyes = eyeArc(78) + eyeArc(122); mouth = talkMouth || `<path d="M88 136 Q100 152 112 136 Z" fill="#7A2430" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`; break;
    case 'surprise': eyes = eyeRound(78) + eyeRound(122); brows = `<path d="M68 92 Q78 85 88 91 M112 91 Q122 85 132 92" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
      mouth = `<ellipse cx="100" cy="143" rx="${7 + 3 * m}" ry="${9 + 4 * m}" fill="#7A2430" stroke="${INK}" stroke-width="3"/>`; break;
    case 'think': eyes = eyeUp(78) + eyeUp(122); brows = `<path d="M68 96 Q78 92 88 96 M112 93 Q122 88 132 94" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
      mouth = talkMouth || `<path d="M92 141 Q100 138 109 142" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`; break;
    case 'wink': eyes = eyeOpen(78) + eyeArc(122); mouth = talkMouth || `<path d="M89 136 Q100 150 111 136" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`; break;
    case 'worry': eyes = eyeOpen(78) + eyeOpen(122); brows = `<path d="M68 96 Q78 90 88 94 M112 94 Q122 90 132 96" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
      mouth = talkMouth || `<path d="M90 143 Q100 135 110 143" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
      extra = `<path d="M140 86 q6 10 0 14 q-6 -4 0 -14z" fill="#7CC8FF" stroke="${INK}" stroke-width="2"/>`; break;
    case 'proud': eyes = eyeArc(78) + eyeArc(122); brows = `<path d="M68 94 Q78 90 88 93 M112 93 Q122 90 132 94" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
      mouth = talkMouth || `<path d="M89 136 Q100 148 111 136" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`; break;
    default: eyes = eyeOpen(78) + eyeOpen(122); mouth = talkMouth || `<path d="M89 136 Q100 148 111 136" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  const blush = `<ellipse cx="66" cy="130" rx="9" ry="5" fill="#FF9A9A" opacity=".55"/><ellipse cx="134" cy="130" rx="9" ry="5" fill="#FF9A9A" opacity=".55"/>`;
  return brows + eyes + blush + mouth + extra;
}

export function chibiSVG({pose = 'idle', expr = 'smile', talk = 0, T = 0, outfit = 'cam', seed = 0}) {
  const o = OUTFITS[outfit] || OUTFITS.cam, A = ARMS[pose] || ARMS.idle, t = T + seed;
  const bob = Math.sin(t * 2.2) * 2.2 + (pose === 'cheer' ? -Math.abs(Math.sin(t * 6)) * 8 : 0);
  const tilt = Math.sin(t * 0.9) * 2.5 + (pose === 'think' ? 6 : 0) + talk * Math.sin(t * 7) * 1.5;
  const bl = (t % 3.7) < 0.12 ? 0.12 : 1; // blink every ~3.7 s
  const legs = `<g stroke="${INK}" stroke-width="3">
    <rect x="80" y="236" width="17" height="44" rx="7" fill="${o.pants}"/><rect x="103" y="236" width="17" height="44" rx="7" fill="${o.pants}"/>
    <path d="M74 284 q0 -12 14 -12 h10 v16 h-24z" fill="${o.shoes}"/><path d="M126 284 q0 -12 -14 -12 h-10 v16 h24z" fill="${o.shoes}"/>
    <rect x="72" y="284" width="28" height="7" rx="3" fill="${o.sole}"/><rect x="100" y="284" width="28" height="7" rx="3" fill="${o.sole}"/></g>`;
  const body = `<path d="M70 182 Q70 166 86 164 H114 Q130 166 130 182 L134 240 Q100 248 66 240 Z" fill="${o.jacket}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M90 166 L100 200 L110 166 Z" fill="${o.shirt}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M100 200 V240" stroke="${o.jacketDark}" stroke-width="3"/><rect x="70" y="226" width="60" height="10" rx="4" fill="${o.jacketDark}" opacity=".6"/>
    <circle cx="84" cy="214" r="3" fill="${o.jacketDark}"/><circle cx="116" cy="214" r="3" fill="${o.jacketDark}"/>
    <text x="100" y="222" text-anchor="middle" font-family="Blk" font-size="11" fill="#fff" opacity=".95">QBK</text>`;
  const hairBack = `<path d="M40 112 Q36 46 100 40 Q166 44 160 112 Q150 84 100 80 Q52 82 40 112Z" fill="${HAIR}"/>`;
  const head = `<ellipse cx="100" cy="114" rx="62" ry="58" fill="${SKIN}" stroke="${INK}" stroke-width="3.5"/>
    <ellipse cx="38" cy="118" rx="8" ry="11" fill="${SKIN}" stroke="${INK}" stroke-width="3"/><ellipse cx="162" cy="118" rx="8" ry="11" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
    <path d="M40 104 Q38 52 96 46 Q150 42 162 100 Q150 76 130 72 Q138 86 128 92 Q118 70 98 70 Q104 84 92 90 Q84 72 66 78 Q70 90 60 96 Q52 92 40 104Z" fill="${HAIR}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M96 48 Q92 26 110 22 Q104 34 108 46" fill="${HAIR}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M70 64 Q84 56 98 60" fill="none" stroke="#4A4552" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    ${face(pose === 'surprise' ? 'surprise' : expr, talk, bl, t)}`;
  // thứ tự vẽ tay: giơ cao thì vẽ đè lên đầu, gập vào trong thì đè lên thân, còn lại nằm sau thân
  const arms = [[-1, A[0], A[1], false, false], [1, A[2], A[3], pose === 'wave', pose === 'thumbs']];
  const layer = (L) => arms.filter(([, sh, el]) => (sh >= 90 ? 'top' : el < 0 ? 'mid' : 'back') === L).map(([sd, sh, el, wv, th]) => arm(sd, sh, el, o, wv, t, th)).join('');
  const neck = `<rect x="91" y="158" width="18" height="12" rx="4" fill="${SKIN_SH}" stroke="${INK}" stroke-width="3"/>`;
  return `<svg viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg" style="overflow:visible">
    <ellipse cx="100" cy="292" rx="46" ry="7" fill="rgba(0,0,0,.35)"/>
    <g transform="translate(0 ${bob})">${layer('back')}${legs}${body}${layer('mid')}
      ${neck}<g transform="rotate(${tilt} 100 160)">${hairBack}${head}</g>${layer('top')}</g></svg>`;
}
