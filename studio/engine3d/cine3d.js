// QBK engine3d, phần "Điện ảnh 3D" (phong cách dien-anh-3d):
//  1. Diễn viên thế vai (actor): cùng một bộ khung và động tác, đổi "body" là đổi hình dạng
//     (pill, pin, block, mannequin, stickman, robot). scene.standIn đổi tất cả cùng lúc.
//  2. Thư viện chuyển động camera (shot.move): push-in, orbit, dolly-zoom, crane, fly-through...
//     Ý tưởng "camera viết bằng code" học từ repo MIT sirioberati/ai-filmmaking-camera-control-seedance-2-5
//     (chỉ học từ vựng chuyển động, không chép code; không gọi Seedance hay dịch vụ trả phí nào).
//  3. Hậu kỳ chân thật (look "cinematic"): bầu trời vật lý, bóng che khuất (AO), bloom, xóa phông, chỉnh màu, hạt phim.
import * as THREE from 'three';
import {Sky} from 'three/addons/objects/Sky.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';

const D = Math.PI / 180, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;

// =====================================================================================
// 1. ACTORS
// =====================================================================================
export const BODIES = ['pill', 'pin', 'block', 'mannequin', 'stickman', 'robot'];
export const ACTS = ['idle', 'walk', 'run', 'wave', 'point', 'cheer', 'think', 'sit', 'jump', 'talk']; // talk: khối đứng yên, nhân vật VRoid khoa tay khi nói

// a limb pivots at its top: the group sits on the joint, the mesh hangs below it (-y)
function capsuleMesh(r, len, m) { const g = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len - 2 * r), 6, 14), m); g.position.y = -len / 2; return g; }
function boxMesh(w, len, d, m) { const g = new THREE.Mesh(new THREE.BoxGeometry(w, len, d), m); g.position.y = -len / 2; return g; }

// Articulated rig shared by mannequin / stickman / robot. Units: metres, feet at y=0, facing +z.
function buildRig(kind, h, mats) {
  const s = h / 1.75, root = new THREE.Group(), hips = new THREE.Group(), J = {};
  const legUp = 0.44 * s, legLo = 0.43 * s, hipY = legUp + legLo + 0.03 * s, torso = 0.52 * s, armUp = 0.29 * s, armLo = 0.27 * s, shW = 0.19 * s, hipW = 0.1 * s;
  const limb = (len, r, m) => kind === 'robot' ? boxMesh(r * 2.1, len, r * 2.1, m) : capsuleMesh(r, len, m);
  const joint = r => kind === 'mannequin' ? new THREE.Mesh(new THREE.SphereGeometry(r, 16, 10), mats.joint) : null;
  const rIn = kind === 'stickman' ? 0.028 * s : kind === 'robot' ? 0.05 * s : 0.045 * s;
  hips.position.y = hipY; root.add(hips);
  // torso (pivot at hips, built upward)
  const chest = new THREE.Group(); hips.add(chest); J.chest = chest;
  let tm;
  if (kind === 'stickman') tm = new THREE.Mesh(new THREE.CapsuleGeometry(rIn, torso, 4, 10), mats.body);
  else if (kind === 'robot') tm = new THREE.Mesh(new THREE.BoxGeometry(0.36 * s, torso, 0.22 * s), mats.body);
  else { tm = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mats.body); tm.scale.set(0.16 * s, torso / 2, 0.1 * s); }
  tm.position.y = torso / 2 + (kind === 'stickman' ? 0 : 0.02 * s); chest.add(tm);
  if (kind === 'mannequin') { const pelvis = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), mats.body); pelvis.scale.set(0.15 * s, 0.09 * s, 0.1 * s); hips.add(pelvis); }
  if (kind === 'robot') { const belt = new THREE.Mesh(new THREE.BoxGeometry(0.3 * s, 0.08 * s, 0.2 * s), mats.joint); hips.add(belt); }
  // neck + head
  const neck = new THREE.Group(); neck.position.y = torso + 0.03 * s; chest.add(neck); J.neck = neck;
  const headR = 0.105 * s; let head;
  if (kind === 'robot') { head = new THREE.Mesh(new THREE.BoxGeometry(0.22 * s, 0.22 * s, 0.22 * s), mats.body); const visor = new THREE.Mesh(new THREE.BoxGeometry(0.17 * s, 0.05 * s, 0.02 * s), mats.eye); visor.position.set(0, 0.02 * s, 0.112 * s); head.add(visor); }
  else { head = new THREE.Mesh(new THREE.SphereGeometry(headR, 24, 16), kind === 'stickman' ? mats.head : mats.body); if (kind === 'mannequin') head.scale.set(0.9, 1.15, 0.95);
 }
  head.position.y = headR + 0.05 * s; neck.add(head);
  if (kind !== 'stickman') { const n = kind === 'robot' ? boxMesh(0.07 * s, 0.06 * s, 0.07 * s, mats.joint) : capsuleMesh(0.035 * s, 0.07 * s, mats.body); n.position.y = 0.04 * s; neck.add(n); }
  // arms
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? 1 : -1;
    const sh = new THREE.Group(); sh.position.set(sx * shW, torso - 0.03 * s, 0); chest.add(sh);
    sh.add(limb(armUp, rIn * 0.9, mats.body)); const js = joint(0.045 * s); if (js) sh.add(js);
    const el = new THREE.Group(); el.position.y = -armUp; sh.add(el); el.add(limb(armLo, rIn * 0.8, mats.body)); const je = joint(0.035 * s); if (je) el.add(je);
    const hand = kind === 'robot' ? new THREE.Mesh(new THREE.BoxGeometry(0.06 * s, 0.07 * s, 0.05 * s), mats.joint) : new THREE.Mesh(new THREE.SphereGeometry((kind === 'stickman' ? 0.035 : 0.045) * s, 12, 8), kind === 'stickman' ? mats.body : mats.joint || mats.body);
    hand.position.y = -armLo - 0.03 * s; el.add(hand);
    if (kind === 'stickman' && side === 'L') { const shBar = new THREE.Mesh(new THREE.CapsuleGeometry(rIn, shW * 2, 4, 8), mats.body); shBar.rotation.z = Math.PI / 2; shBar.position.y = torso - 0.03 * s; chest.add(shBar); }
    J['sh' + side] = sh; J['el' + side] = el;
  }
  // legs
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? 1 : -1;
    const hp = new THREE.Group(); hp.position.set(sx * hipW, 0, 0); hips.add(hp);
    hp.add(limb(legUp, rIn * 1.25, mats.body)); const jh = joint(0.055 * s); if (jh) hp.add(jh);
    const kn = new THREE.Group(); kn.position.y = -legUp; hp.add(kn); kn.add(limb(legLo, rIn * 1.05, mats.body)); const jk = joint(0.045 * s); if (jk) kn.add(jk);
    const foot = kind === 'stickman' ? new THREE.Mesh(new THREE.CapsuleGeometry(rIn * 0.9, 0.07 * s, 4, 8), mats.body) : new THREE.Mesh(new THREE.BoxGeometry(0.09 * s, 0.05 * s, 0.2 * s), mats.joint || mats.body);
    if (kind === 'stickman') foot.rotation.x = Math.PI / 2; foot.position.set(0, -legLo - 0.005 * s, 0.05 * s); kn.add(foot);
    J['hp' + side] = hp; J['kn' + side] = kn;
  }
  if (kind === 'stickman') hips.add(new THREE.Mesh(new THREE.CapsuleGeometry(rIn, hipW * 2, 4, 8), mats.body).rotateZ(Math.PI / 2));
  return {root, hips, J, hipY, s};
}

// Simple stand-in solids (the "pill clip" idea): one rigid body + a stripe + a nose dot showing which way it faces.
function buildSolid(kind, h, mats) {
  const s = h / 1.75, root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  let main;
  if (kind === 'pill') main = new THREE.Mesh(new THREE.CapsuleGeometry(0.27 * s, h - 0.54 * s, 10, 28), mats.body);
  else if (kind === 'pin') { const P = [[0, 0], [0.16, 0], [0.24, 0.18], [0.27, 0.45], [0.2, 0.78], [0.1, 1.08], [0.12, 1.2], [0.17, 1.36], [0.16, 1.52], [0.09, 1.68], [0, 1.75]]; main = new THREE.Mesh(new THREE.LatheGeometry(P.map(([x, y]) => new THREE.Vector2(x * s, y * s)), 40), mats.body); main.position.y = -h / 2; }
  else { main = new THREE.Mesh(new THREE.BoxGeometry(0.52 * s, h, 0.36 * s, 2, 4, 2), mats.body); }
  main.position.y += h / 2; body.add(main);
  const bandR = kind === 'pill' ? 0.275 * s : kind === 'pin' ? 0.205 * s : null;
  const band = bandR ? new THREE.Mesh(new THREE.CylinderGeometry(bandR, bandR, 0.08 * s, 40, 1, true), mats.stripe) : new THREE.Mesh(new THREE.BoxGeometry(0.53 * s, 0.08 * s, 0.37 * s), mats.stripe);
  band.position.y = 0.62 * h; body.add(band);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05 * s, 16, 10), mats.stripe);
  nose.position.set(0, 0.84 * h, kind === 'pill' ? 0.25 * s : kind === 'pin' ? 0.13 * s : 0.19 * s); body.add(nose);
  return {root, body, h};
}

// Material sets per body (color overrides the main colour)
function bodyMats(kind, p) {
  const col = p.color;
  switch (kind) {
    case 'mannequin': return {body: new THREE.MeshPhysicalMaterial({color: col || '#d8b58a', roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.45, sheen: 0.2}),
      joint: new THREE.MeshPhysicalMaterial({color: '#7a5634', roughness: 0.5, clearcoat: 0.3})};
    case 'stickman': return {body: new THREE.MeshStandardMaterial({color: col || '#1d1c1a', roughness: 0.6}), head: new THREE.MeshStandardMaterial({color: p.headColor || col || '#1d1c1a', roughness: 0.5})};
    case 'robot': return {body: new THREE.MeshStandardMaterial({color: col || '#c9ccd1', metalness: 0.9, roughness: 0.28}), joint: new THREE.MeshStandardMaterial({color: '#3a3d42', metalness: 0.8, roughness: 0.4}),
      eye: new THREE.MeshStandardMaterial({color: '#111', emissive: p.eyeColor || '#4fd8ff', emissiveIntensity: 3})};
    default: return {body: new THREE.MeshPhysicalMaterial({color: col || '#a3a8ae', roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.35}),
      stripe: new THREE.MeshStandardMaterial({color: p.stripe || '#ffb000', roughness: 0.5})};
  }
}

// Pose = joint angles (rad) for the rig. Facing +z: forward swing of a limb = negative x rotation; knee bends with +x; elbow bends with -x.
function pose(act, T, sp, ph) {
  const P = {lean: 0, bob: 0, hpL: 0, hpR: 0, knL: 0, knR: 0, shLx: 0, shRx: 0, shLz: 0.12, shRz: -0.12, elL: -0.12, elR: -0.12, neck: 0, drop: 0, twist: 0};
  const w = Math.sin(ph), c = Math.cos(ph);
  if (act === 'walk' || act === 'run') {
    const run = act === 'run', aL = run ? 0.75 : 0.42, aK = run ? 1.25 : 0.65;
    P.hpL = -w * aL; P.hpR = w * aL; P.knL = Math.max(0, Math.sin(ph + 1.3)) * aK + 0.05; P.knR = Math.max(0, Math.sin(ph + Math.PI + 1.3)) * aK + 0.05;
    P.shLx = w * (run ? 0.85 : 0.38); P.shRx = -w * (run ? 0.85 : 0.38); P.elL = P.elR = run ? -1.35 : -0.28;
    P.lean = run ? 0.22 : 0.05; P.bob = Math.abs(c) * (run ? 0.06 : 0.025) - (run ? 0.03 : 0.012); P.twist = w * (run ? 0.12 : 0.06);
  } else if (act === 'wave') { P.shRz = -2.55; P.elR = -0.35 + Math.sin(T * 9) * 0.45; P.neck = 0.05; P.shLz = 0.1; }
  else if (act === 'point') { P.shRx = -1.45; P.shRz = -0.1; P.elR = -0.05; P.lean = 0.04; }
  else if (act === 'cheer') { const hop = Math.max(0, Math.sin(T * 7)); P.shLz = 2.6; P.shRz = -2.6; P.elL = P.elR = -0.3; P.bob = hop * 0.09; P.knL = P.knR = (1 - hop) * 0.25; P.hpL = P.hpR = -(1 - hop) * 0.12; }
  else if (act === 'think') { P.shRx = -0.9; P.shRz = 0.25; P.elR = -2.3; P.shLx = -0.3; P.elL = -1.4; P.shLz = 0.35; P.neck = 0.18; P.bob = Math.sin(T * 1.6) * 0.004; }
  else if (act === 'sit') { P.hpL = P.hpR = -1.5; P.knL = P.knR = 1.5; P.drop = 0.42; P.shLx = P.shRx = -0.35; P.elL = P.elR = -0.6; P.lean = 0.08; }
  else if (act === 'jump') { const k = (T * 1.4) % 1, up = Math.sin(k * Math.PI); P.bob = Math.max(0, up) * 0.35; const crouch = k < 0.15 || k > 0.85 ? 0.5 : 0.1; P.knL = P.knR = crouch; P.hpL = P.hpR = -crouch * 0.6; P.shLz = 0.4 + up * 1.8; P.shRz = -(0.4 + up * 1.8); }
  else { const b = Math.sin(T * 1.7); P.bob = b * 0.004; P.shLz = 0.12 + b * 0.02; P.shRz = -0.12 - b * 0.02; P.neck = Math.sin(T * 0.6) * 0.04; P.twist = Math.sin(T * 0.45) * 0.05; }
  return P;
}

// p: {body, h, color, stripe, act, face, keepBody, id}. scene.standIn (or shot.standIn) is applied by the caller.
export function makeActor(p, shadow) {
  const kind = BODIES.includes(p.body) ? p.body : 'pill', h = p.h || 1.75, mats = bodyMats(kind, p), g = new THREE.Group();
  const rigged = kind === 'mannequin' || kind === 'stickman' || kind === 'robot';
  const R = rigged ? buildRig(kind, h, mats) : buildSolid(kind, h, mats);
  const holder = new THREE.Group(); holder.add(R.root); g.add(holder); shadow(g); // holder: yaw; g: position from scene/track
  let yaw = (p.face === undefined || p.face === 'auto' ? 0 : p.face) * D, phase = 0, lastT = null;
  holder.rotation.y = yaw;
  g.userData.actor = {kind, h};
  holder.userData.update = (q, T) => {
    // facing: explicit (number, from track "face") or auto from velocity
    if (typeof q.face === 'number') yaw = q.face * D;
    else if ((p.face === undefined || p.face === 'auto') && q.speed > 0.08) { const target = Math.atan2(q.vx, q.vz); let d = target - yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); yaw += d * 0.35; }
    holder.rotation.y = yaw;
    const sp = q.speed || 0, act = q.act || (sp > 2.6 ? 'run' : sp > 0.12 ? 'walk' : 'idle');
    // gait phase follows distance travelled (no foot sliding); stride ~1.4 m walk / 2.4 m run per full cycle
    if (lastT !== null && T > lastT) phase += (act === 'run' ? Math.max(sp, 3) / 2.4 : act === 'walk' ? Math.max(sp, 0.9) / 1.4 : 0) * 2 * Math.PI * (T - lastT);
    lastT = T;
    const P = pose(act, T + (p.seed || 0), sp, phase);
    if (rigged) { const J = R.J, s = R.s;
      R.hips.position.y = R.hipY + P.bob * s - P.drop * s; R.hips.rotation.y = P.twist;
      J.chest.rotation.x = P.lean; J.chest.rotation.y = -P.twist * 1.6; J.neck.rotation.x = P.neck - P.lean * 0.6;
      J.hpL.rotation.x = P.hpL; J.hpR.rotation.x = P.hpR; J.knL.rotation.x = P.knL; J.knR.rotation.x = P.knR;
      J.shL.rotation.set(P.shLx, 0, P.shLz); J.shR.rotation.set(P.shRx, 0, P.shRz); J.elL.rotation.x = P.elL; J.elR.rotation.x = P.elR;
    } else { const b = R.body, moving = act === 'walk' || act === 'run';
      b.position.y = Math.max(0, P.bob * 2); b.rotation.x = moving ? P.lean * 1.2 : 0; b.rotation.z = moving ? Math.sin(phase) * (act === 'run' ? 0.09 : 0.05) : 0;
      const sq = act === 'sit' ? 0.72 : act === 'cheer' || act === 'jump' ? 1 + P.bob * 0.6 : 1 + Math.sin(T * 1.7) * 0.006; b.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      if (act === 'wave' || act === 'point') b.rotation.z = Math.sin(T * 6) * 0.06; if (act === 'think') b.rotation.x = 0.08; }
  };
  return g;
}

// =====================================================================================
// 2. CAMERA MOVES
// =====================================================================================
export const MOVES = ['static', 'push-in', 'pull-out', 'orbit', 'arc-rise', 'crane-up', 'crane-down', 'pedestal-up', 'truck', 'dolly-zoom', 'top-down', 'fly-through', 'follow', 'low-hero', 'reveal'];

const add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, k) => a.map(v => v * k), lerp = (a, b, u) => a + (b - a) * u, lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
// position on a circle around target: azimuth 0 = camera on +z side looking toward -z
const orbitPos = (tg, dist, height, az) => [tg[0] + Math.sin(az * D) * dist, height, tg[2] + Math.cos(az * D) * dist]; // height = absolute camera y

// returns {pos, target, fov, up, roll} at shot time t. findPos(id) gives an object's world position.
export function evalMove(mv, t, dur, findPos, defFov) {
  const from = mv.from ?? 0, to = mv.to ?? dur, raw = clamp((t - from) / Math.max(0.001, to - from), 0, 1), u = mv.ease === 'linear' ? raw : smooth(raw);
  let tg = mv.target || [0, 1, 0];
  if (mv.follow) { const fp = findPos(mv.follow); if (fp) tg = [fp[0], fp[1] + (mv.lookHeight ?? 1.1), fp[2]]; }
  const dist = mv.dist ?? 6, ht = mv.height ?? 1.6, az = mv.angle ?? 0, fov = mv.fov ?? defFov ?? 40, k = mv.amount;
  const R = {target: tg, fov, up: [0, 1, 0], roll: 0};
  switch (mv.type || 'static') {
    case 'push-in': R.pos = orbitPos(tg, dist * lerp(1, 1 - (k ?? 0.45), u), lerp(ht, tg[1] + (ht - tg[1]) * 0.75, u), az); break;
    case 'pull-out': R.pos = orbitPos(tg, dist * lerp(1 - (k ?? 0.45), 1, u), lerp(tg[1] + (ht - tg[1]) * 0.75, ht, u), az); break;
    case 'orbit': R.pos = orbitPos(tg, dist, ht, az + (mv.sweep ?? 90) * u); break;
    case 'arc-rise': R.pos = orbitPos(tg, dist, lerp(ht, ht + (k ?? dist * 0.8), u), az + (mv.sweep ?? 60) * u); break;
    case 'crane-up': R.pos = orbitPos(tg, dist * lerp(0.85, 1.05, u), lerp(Math.min(ht, 0.5), ht + (k ?? dist * 0.9), u), az); break;
    case 'crane-down': R.pos = orbitPos(tg, dist * lerp(1.05, 0.85, u), lerp(ht + (k ?? dist * 0.9), Math.min(ht, 0.5), u), az); break;
    case 'pedestal-up': { const dy = (k ?? 2) * u; R.pos = add(orbitPos(tg, dist, ht, az), [0, dy, 0]); R.target = add(tg, [0, dy, 0]); break; }
    case 'truck': { const side = [Math.cos(az * D), 0, -Math.sin(az * D)], off = (k ?? dist * 0.6) * (u - 0.5); R.pos = add(orbitPos(tg, dist, ht, az), mul(side, off)); R.target = add(tg, mul(side, off * (mv.parallax ?? 0.4))); break; }
    case 'dolly-zoom': { const d0 = dist, d1 = dist * (1 - (k ?? 0.55)), d = lerp(d0, d1, u); R.pos = orbitPos(tg, d, lerp(ht, tg[1] + (ht - tg[1]) * d1 / d0, u), az);
      R.fov = clamp(2 * Math.atan(Math.tan(fov * D / 2) * d0 / d) / D, 5, 120); break; }
    case 'top-down': { const a = (az + (mv.sweep ?? 25) * u) * D, hh = lerp(ht < 4 ? dist * 1.6 : ht, (ht < 4 ? dist * 1.6 : ht) * (1 - (k ?? 0.25)), u);
      R.pos = [tg[0], hh, tg[2]]; R.target = [tg[0], tg[1] - 1, tg[2]]; R.up = [-Math.sin(a), 0, -Math.cos(a)]; break; }
    case 'fly-through': { const a = az * D, dir = [-Math.sin(a), 0, -Math.cos(a)], start = add(tg, mul(dir, -dist * 1.6)), end = add(tg, mul(dir, dist * (mv.past ?? 0.6)));
      const p = lerp3(start, end, u); p[1] = ht + Math.sin(u * Math.PI) * (mv.lift ?? 0.6); R.pos = p; R.target = add(p, add(mul(dir, 4), [0, (tg[1] - ht) * 0.4, 0]));
      R.roll = Math.sin(u * Math.PI * 2) * (mv.bank ?? 6); break; }
    case 'follow': R.pos = orbitPos(tg, dist, tg[1] - (mv.lookHeight ?? 1.1) + ht, az); break;
    case 'low-hero': R.pos = orbitPos(tg, dist * lerp(1, 0.8, u), mv.height ?? 0.35, az + (mv.sweep ?? 12) * u); R.target = add(tg, [0, 0.35, 0]); break;
    case 'reveal': { const a = az + (mv.sweep ?? 35) * u; R.pos = orbitPos(tg, dist * lerp(0.35, 1, u), lerp(Math.max(0.6, ht * 0.4), ht, u), a); break; }
    default: R.pos = orbitPos(tg, dist, ht, az);
  }
  return R;
}

// handheld shake: smooth pseudo-noise, amplitude in metres (pos) and degrees (rot)
export function shake(T, amp) {
  if (!amp) return {p: [0, 0, 0], r: [0, 0, 0]};
  const n = (f, ph) => Math.sin(T * f + ph) * 0.6 + Math.sin(T * f * 2.31 + ph * 1.7) * 0.3 + Math.sin(T * f * 5.13 + ph * 0.3) * 0.1;
  return {p: [n(1.3, 1) * 0.03 * amp, n(1.7, 2) * 0.025 * amp, n(1.1, 3) * 0.02 * amp], r: [n(1.9, 4) * 0.5 * amp, n(1.5, 5) * 0.6 * amp, n(1.2, 6) * 0.35 * amp]};
}

// =====================================================================================
// 3. LOOK: physical sky + post-processing
// =====================================================================================
export const GRADES = {
  'teal-orange': {shadow: [0.92, 1.0, 1.06], high: [1.06, 1.0, 0.92], sat: 1.08, contrast: 1.07},
  'warm': {shadow: [1.0, 0.98, 0.95], high: [1.08, 1.02, 0.92], sat: 1.05, contrast: 1.05},
  'cool': {shadow: [0.94, 0.99, 1.08], high: [0.98, 1.0, 1.04], sat: 0.95, contrast: 1.06},
  'neutral': {shadow: [1, 1, 1], high: [1, 1, 1], sat: 1, contrast: 1.03},
  'bleach': {shadow: [0.98, 1.0, 1.0], high: [1.02, 1.0, 0.98], sat: 0.7, contrast: 1.15},
};
const GradeShader = {
  uniforms: {tDiffuse: {value: null}, uShadow: {value: new THREE.Vector3(1, 1, 1)}, uHigh: {value: new THREE.Vector3(1, 1, 1)}, uSat: {value: 1}, uContrast: {value: 1},
    uVignette: {value: 0.3}, uGrain: {value: 0.04}, uSeed: {value: 0}, uAspect: {value: 1}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 uShadow, uHigh; uniform float uSat, uContrast, uVignette, uGrain, uSeed, uAspect; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uSeed) * 43758.5453); }
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c *= mix(uShadow, uHigh, smoothstep(0.15, 0.75, l));
      c = mix(vec3(l), c, uSat); c = (c - 0.5) * uContrast + 0.5;
      vec2 q = (vUv - 0.5) * vec2(uAspect, 1.0); float v = smoothstep(0.95, 0.25, length(q) * 1.15); c *= mix(1.0 - uVignette, 1.0, v);
      c += (h(vUv * 1000.0) - 0.5) * uGrain; gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }`,
};

// look: "cinematic" | "plain" | {ao, dof, bloom, grade, grain, vignette, sky}
export function resolveLook(look) {
  if (!look || look === 'plain') return null;
  const base = {sky: true, ao: true, dof: true, bloom: true, grade: 'teal-orange', grain: 0.035, vignette: 0.32, aperture: 0.0025, maxblur: 0.008, bloomStrength: 0.22};
  if (look === 'cinematic') return base;
  if (look === 'cinematic-fast') return {...base, ao: false, dof: false};
  return {...base, ...(look.preset === 'cinematic-fast' ? {ao: false, dof: false} : {}), ...look};
}

export function createPost(renderer, W, H, L) {
  const rt = new THREE.WebGLRenderTarget(W, H, {type: THREE.HalfFloatType, samples: 4});
  const composer = new EffectComposer(renderer, rt); composer.setPixelRatio(1); composer.setSize(W, H);
  const rp = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera()); composer.addPass(rp);
  let ao = null, dof = null;
  if (L.ao) { ao = new GTAOPass(new THREE.Scene(), new THREE.PerspectiveCamera(), W, H); ao.output = GTAOPass.OUTPUT.Default; ao.blendIntensity = L.aoIntensity ?? 0.85; ao.updateGtaoMaterial({radius: L.aoRadius ?? 0.45, distanceFallOff: 1, thickness: 1, scale: 1}); composer.addPass(ao); }
  if (L.dof) { dof = new BokehPass(new THREE.Scene(), new THREE.PerspectiveCamera(), {focus: 6, aperture: L.aperture, maxblur: L.maxblur}); composer.addPass(dof); }
  if (L.bloom) composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), L.bloomStrength, 0.5, L.bloomThreshold ?? 0.88));
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GradeShader), g = GRADES[L.grade] || GRADES['teal-orange'];
  grade.uniforms.uShadow.value.set(...g.shadow); grade.uniforms.uHigh.value.set(...g.high); grade.uniforms.uSat.value = g.sat; grade.uniforms.uContrast.value = g.contrast;
  grade.uniforms.uVignette.value = L.vignette; grade.uniforms.uGrain.value = L.grain; grade.uniforms.uAspect.value = W / H; composer.addPass(grade);
  return {
    render(scene, camera, frameNo, focusDist) {
      rp.scene = scene; rp.camera = camera;
      if (ao) { ao.scene = scene; ao.camera = camera; } // GTAOPass reads camera matrices/near/far itself on every render
      if (dof) { dof.scene = scene; dof.camera = camera; dof.uniforms.focus.value = focusDist; dof.uniforms.aspect.value = camera.aspect; }
      grade.uniforms.uSeed.value = (frameNo * 0.6180339) % 1 * 100;
      composer.render();
    },
  };
}

// Physical sky (Preetham) for day/dusk; returns {sky, sunDir}. elevation/azimuth in degrees.
export function makeSky(time, sunPos) {
  const sky = new Sky(); sky.scale.setScalar(900);
  const u = sky.material.uniforms, dusk = time === 'dusk';
  u.turbidity.value = dusk ? 6 : 3.5; u.rayleigh.value = dusk ? 2.2 : 1.2; u.mieCoefficient.value = dusk ? 0.008 : 0.004; u.mieDirectionalG.value = 0.82;
  const dir = new THREE.Vector3(...sunPos).normalize(); u.sunPosition.value.copy(dir);
  return sky;
}
