import type { Appearance, Garment, TopKind } from './appearance';
import { SKIN_TONES } from './appearance';
import { Build } from './body';
import { Part, Pt, Ramp, ramp, mix } from './raster';
import { Face, frontHead } from './head';

export type Prop = 'nenhum' | 'barraChao' | 'barraMaos' | 'halteres';
/** Posição de um braço relativa ao ombro; x positivo aponta para fora do corpo. */
export interface Arm { elbow: Pt; hand: Pt }
export interface FrontPose {
  face: Face;
  breath: number;      // 0..1 expansão do tórax
  headDx: number; headDy: number;
  shrug: number;       // ombros
  hipDx: number;       // transferência de peso
  crouch: number;      // quadril desce, em px
  lift: number;        // salto, em px
  spread: number;      // abertura das pernas
  lean: number;        // tronco inclinado à frente (encurta)
  armL: Arm | null; armR: Arm | null;
  prop: Prop;
  back?: boolean;
  sparkle?: number;
}

export function frontPose(p: Partial<FrontPose> = {}): FrontPose {
  return {
    face: { expr: 'normal', blink: false, look: 0 }, breath: 0, headDx: 0, headDy: 0, shrug: 0, hipDx: 0,
    crouch: 0, lift: 0, spread: 0, lean: 0, armL: null, armR: null, prop: 'nenhum', ...p,
  };
}

const CX = 48, GROUND = 92;

export function drawFront(a: Appearance, b: Build, pose: FrontPose): Part[] {
  const skin = SKIN_TONES[a.skin] as Ramp;
  const out: Part[] = [];
  const part = (layer: string, z: number, outline = true) => { const p = new Part(layer, z, outline); out.push(p); return p; };
  const female = a.sex === 'f';

  const up = pose.lift;
  const crouch = pose.crouch;
  const hx = CX + pose.hipDx;
  const hipY = 68 + crouch - up;
  const waistY = hipY - 6 + pose.lean * 0.4;
  const br = pose.breath;
  const chestY = hipY - 14 + pose.lean - br * 0.6;
  const shY = hipY - 19 + pose.lean - br - pose.shrug;
  const headX = CX + pose.hipDx * 0.5 + pose.headDx;
  const headY = shY - 11 + pose.headDy + (br > 0.6 ? 0 : 0.4);
  const sh = b.shoulder + br * 0.5, chest = b.chest + br * 0.7, waist = b.waist - br * 0.25 + b.belly * 0.6;

  // ---- pernas e calçados
  const legs = [-1, 1].map(s => {
    const hip: Pt = [hx + s * b.hip * 0.52, hipY + 1];
    const ankle: Pt = [CX + s * (b.hip * 0.62 + pose.spread), GROUND - 6 - up];
    const knee: Pt = [(hip[0] + ankle[0]) / 2 + s * crouch * 0.75, (hip[1] + ankle[1]) / 2 + crouch * 0.1];
    return { s, hip, knee, ankle };
  });
  for (const { s, hip, knee, ankle } of legs) {
    const leg = part('corpo', 10 + (s > 0 ? 0.1 : 0));
    leg.capsule(hip, knee, b.thigh, b.thigh * 0.62, skin);
    leg.capsule(knee, ankle, b.calf * 0.82, 1.7, skin);
    const calfAt: Pt = [knee[0] + (ankle[0] - knee[0]) * 0.32, knee[1] + (ankle[1] - knee[1]) * 0.32];
    leg.ellipse(calfAt[0] + s * 0.3, calfAt[1], b.calf, b.calf * 1.35, skin);
    if (b.def > 0.3) {
      leg.line([knee[0] - 1, knee[1] - 4], [knee[0] + s, knee[1] - 1], skin[2], true);
      leg.line([knee[0] + s, calfAt[1] - 1], [ankle[0], ankle[1] - 4], skin[2], true);
    }
    if (b.def > 0.6) leg.line([hip[0] + s * 1.5, hip[1] + 4], [knee[0] + s * 0.5, knee[1] - 3], skin[2], true);

    const shoe = part('tenis', 20 + (s > 0 ? 0.1 : 0));
    const col = ramp(a.shoes.color), ax = ankle[0] + s * 0.6, ay = ankle[1];
    shoe.profile(ax, [[ay, 2.6], [ay + 2, 3.2], [ay + 4, 4.4], [ay + 5, 4.4]], col);
    for (let x = -4; x <= 4; x++) shoe.detail(ax + x, ay + 5, mix(a.shoes.color, '#000000', 0.45));
    if (!pose.back) { shoe.detail(ax - 1, ay + 3, a.shoes.accent); shoe.detail(ax, ay + 2, a.shoes.accent); shoe.detail(ax + 1, ay + 3, a.shoes.accent); }
    else shoe.line([ax, ay], [ax, ay + 3], a.shoes.accent, true);
  }

  // ---- shorts / calça / legging
  const bt = ramp(a.bottom.color);
  const long = a.bottom.kind !== 'shorts';
  const loose = a.bottom.kind === 'legging' ? 0.15 : 0.8;
  const pelvis = part('calca', 30);
  pelvis.profile(hx, [[waistY + 1, waist + 0.4], [hipY, b.hip + 0.6], [hipY + 4, b.hip * 0.85]], bt);
  for (const { s, hip, knee, ankle } of legs) {
    const tube = part('calca', 30.1 + (s > 0 ? 0.1 : 0), false);
    if (!long) {
      const end: Pt = [hip[0] + (knee[0] - hip[0]) * 0.7, hip[1] + (knee[1] - hip[1]) * 0.7];
      tube.capsule(hip, end, b.thigh + loose, b.thigh * 0.75 + loose, bt);
      tube.line([end[0] - b.thigh, end[1] + b.thigh * 0.7], [end[0] + b.thigh, end[1] + b.thigh * 0.7], bt[2], true);
    } else {
      tube.capsule(hip, knee, b.thigh + loose, b.thigh * 0.62 + loose + 0.3, bt);
      tube.capsule(knee, [ankle[0], ankle[1] - 0.5], b.calf + loose * 0.6, 2 + loose, bt);
    }
    if (a.bottom.pattern === 'listras') tube.line([hip[0] + s * (b.thigh - 0.5), hip[1]], [(long ? ankle[0] : knee[0]) + s * 2, long ? ankle[1] - 3 : knee[1] - 4], a.bottom.accent, true);
    tube.outline = long;
  }
  pelvis.line([hx - waist, waistY + 2], [hx + waist, waistY + 2], a.bottom.accent, true);
  if (!pose.back) pelvis.line([hx, hipY + 1], [hx, hipY + 4], bt[2], true);

  // ---- tronco
  const torsoPts: Pt[] = [
    [shY - 4, b.neck + 0.5], [shY - 2, sh * 0.62 + b.trap * 0.6], [shY, sh - 1.4], [shY + 2, sh - 1],
    [chestY + 1, chest], [waistY - 1, waist], [waistY + 1, waist], [hipY - 1, b.hip - 0.4],
  ];
  const torso = part('corpo', 40);
  torso.profile(hx, torsoPts, skin);
  const d = b.def, line = skin[2], soft = mix(skin[1], skin[2], 0.55);
  if (!pose.back) {
    torso.line([hx - 3, shY - 1], [hx - sh * 0.55, shY - 1], soft, true); torso.line([hx + 3, shY - 1], [hx + sh * 0.55, shY - 1], soft, true);
    if (!female) {
      const py = chestY + 1, c = d > 0.3 ? line : soft;
      for (const s of [-1, 1]) {
        torso.line([hx + s, py + 1], [hx + s * chest * 0.45, py + 2], c, true);
        torso.line([hx + s * chest * 0.45, py + 2], [hx + s * chest * 0.85, py - 1], c, true);
        if (d > 0.5) torso.line([hx + s * 2, py - 3], [hx + s * chest * 0.6, py - 3], skin[0], true);
      }
      if (d > 0.15) torso.line([hx, shY + 1], [hx, py + 1], c, true);
    }
    if (d > 0.25) torso.line([hx, chestY + 4], [hx, waistY], d > 0.5 ? line : soft, true);
    if (d > 0.45) for (let i = 0; i < 3; i++) {
      const y = chestY + 5 + i * 3, w = waist * 0.52 - i * 0.3, c = d > 0.65 ? line : soft;
      torso.line([hx - w, y], [hx - 1, y], c, true); torso.line([hx + 1, y], [hx + w, y], c, true);
    }
    if (d > 0.75) for (const s of [-1, 1]) torso.line([hx + s * (waist - 1), chestY + 4], [hx + s * waist * 0.6, waistY + 2], line, true);
    torso.detail(hx, waistY + 1, line);
    if (b.belly > 0.4) torso.line([hx - 4, waistY + 3], [hx + 4, waistY + 3], soft, true);
  } else {
    torso.line([hx, shY - 1], [hx, waistY + 1], line, true);
    if (d > 0.15) for (const s of [-1, 1]) { torso.line([hx + s * 2, shY + 1], [hx + s * chest * 0.7, chestY], soft, true); torso.line([hx + s * chest * 0.7, chestY], [hx + s * 2, chestY + 4], soft, true); }
  }
  const neck = part('corpo', 41, false);
  neck.profile(headX, [[headY + 7, b.neck], [shY - 1, b.neck + b.trap * 0.4]], [skin[1], skin[1], skin[2]]);
  neck.line([headX - b.neck, headY + 10], [headX + b.neck, headY + 10], skin[2], true);

  garment(a.top, part, { hx, shY, chestY, waistY, hipY, torsoPts, b, chest, female, back: !!pose.back });

  // ---- braços
  const sleeve = a.top.kind === 'camiseta' ? 0.55 : a.top.kind === 'moletom' || a.top.kind === 'jaqueta' ? 1 : 0;
  const hands: Pt[] = [];
  for (const s of [-1, 1]) {
    const arm = (s < 0 ? pose.armL : pose.armR);
    const root: Pt = [hx + s * (sh - 0.8), shY + 2.5];
    const flare = Math.max(0, b.upperArm - 2.5) * 0.8;
    const e = arm ? arm.elbow : [1.5 + flare, 9.5] as Pt, h = arm ? arm.hand : [2.5 + flare * 1.2, 18.5] as Pt;
    const elbow: Pt = [root[0] + s * e[0], root[1] + e[1]];
    const hand: Pt = [root[0] + s * h[0], root[1] + h[1]];
    hands.push(hand);
    const limb = part('corpo', 60 + (s > 0 ? 0.1 : 0));
    limb.capsule(root, elbow, b.upperArm * 0.95, b.upperArm * 0.78, skin);
    const mid: Pt = [root[0] + (elbow[0] - root[0]) * 0.55, root[1] + (elbow[1] - root[1]) * 0.55];
    limb.ellipse(mid[0], mid[1], b.upperArm, b.upperArm * 1.25, skin);
    limb.capsule(elbow, hand, b.forearm, 1.5, skin);
    limb.ellipse(elbow[0] + (hand[0] - elbow[0]) * 0.25, elbow[1] + (hand[1] - elbow[1]) * 0.25, b.forearm, b.forearm, skin);
    limb.ellipse(root[0] + s * 0.4, root[1] + 0.3, b.delt, b.delt * 0.95, skin);
    limb.ellipse(hand[0], hand[1] + 1, 2.2, 2.4, skin);
    if (d > 0.35) limb.line([root[0] - b.delt * 0.7, root[1] + b.delt * 0.7], [root[0] + b.delt * 0.6, root[1] + b.delt * 0.9], line, true);
    if (d > 0.65) limb.line([mid[0] - s, mid[1] + b.upperArm * 0.9], [mid[0] + s * b.upperArm * 0.6, mid[1] + b.upperArm * 0.4], line, true);

    if (sleeve) {
      const tc = ramp(a.top.color), sl = part('camiseta', 65 + (s > 0 ? 0.1 : 0));
      const thick = sleeve === 1 ? 1 : 0.5;
      sl.ellipse(root[0] + s * 0.4, root[1] + 0.3, b.delt + thick, b.delt + thick * 0.7, tc);
      const end: Pt = sleeve === 1 ? elbow : [root[0] + (elbow[0] - root[0]) * sleeve, root[1] + (elbow[1] - root[1]) * sleeve];
      sl.capsule(root, end, b.upperArm + thick, b.upperArm * 0.82 + thick, tc);
      if (sleeve === 1) {
        const wrist: Pt = [elbow[0] + (hand[0] - elbow[0]) * 0.82, elbow[1] + (hand[1] - elbow[1]) * 0.82];
        sl.capsule(elbow, wrist, b.forearm + thick, 1.6 + thick, tc);
        sl.line([wrist[0] - 2, wrist[1]], [wrist[0] + 2, wrist[1]], a.top.accent, true);
      } else sl.line([end[0] - b.upperArm, end[1]], [end[0] + b.upperArm, end[1]], tc[2], true);
    }
    const k = a.accessory.kind;
    if (k === 'munhequeira' || k === 'luvas' || (k === 'relogio' && s < 0)) {
      const acc = part('acessorio', 68 + (s > 0 ? 0.1 : 0)), ac = ramp(a.accessory.color);
      const w: Pt = [hand[0] - (hand[0] - elbow[0]) * 0.2, hand[1] - (hand[1] - elbow[1]) * 0.2];
      acc.ellipse(w[0], w[1], 2.4, k === 'relogio' ? 1.2 : 1.8, ac);
      if (k === 'luvas') acc.ellipse(hand[0], hand[1] + 1, 2.4, 2.4, ac);
      if (k === 'relogio') acc.set(w[0], w[1], a.accessory.accent);
    }
  }

  // ---- cabeça
  const H = frontHead(a, headX, headY, pose.face, pose.back);
  out.push(H.back, H.skin, H.eyes, H.beard, H.hair, H.cap, H.acc);

  accessories(a, part, { hx, shY, chestY, waistY, hipY, b, hands, back: !!pose.back });
  props(pose, part, { hipY, shY, hands, b });

  if (pose.sparkle !== undefined) {
    const fx = part('efeito', 99, false);
    const t = pose.sparkle;
    [[14, 30], [80, 24], [10, 62], [84, 58], [24, 12], [70, 8], [18, 80], [78, 82]].forEach(([x, y], i) => {
      const phase = (t + i * 3) % 8;
      if (phase > 5) return;
      const yy = y - phase, r = phase < 3 ? 2 : 1, c = i % 2 ? '#ffe36b' : '#d9a6ff';
      for (let k = -r; k <= r; k++) { fx.set(x + k, yy, c); fx.set(x, yy + k, c); }
    });
  }
  return out;
}

type MkPart = (layer: string, z: number, outline?: boolean) => Part;

function garment(t: Garment<TopKind>, part: MkPart, g: { hx: number; shY: number; chestY: number; waistY: number; hipY: number; torsoPts: Pt[]; b: Build; chest: number; female: boolean; back: boolean }) {
  if (t.kind === 'nenhuma') return;
  const c = ramp(t.color), { hx, shY, chestY, waistY, b, chest } = g;
  const p = part('camiseta', 50);
  const thick = t.kind === 'moletom' || t.kind === 'jaqueta' ? 1.1 : 0.3;
  const pts: Pt[] = g.torsoPts.slice(1).map(([y, w]) => [y, w + thick] as Pt);
  if (t.kind === 'top') {
    p.profile(hx, [[shY + 2, chest - 0.8], [chestY, chest + 0.6], [chestY + 4, chest]], c);
    for (const s of [-1, 1]) p.capsule([hx + s * 4, shY - 2], [hx + s * 5, shY + 3], 1, 1.2, c);
    p.line([hx - chest, chestY + 4], [hx + chest, chestY + 4], t.accent, true);
  } else {
    p.profile(hx, pts, c);
  }
  if (t.kind === 'regata') {
    for (let y = shY - 2; y <= chestY; y++) for (let x = -20; x <= 20; x++) {
      const ax = Math.abs(x), cut = b.shoulder * 0.62 - (y - chestY + 5) * 0.1 + Math.max(0, y - shY - 2) * 1.6;
      if (ax > cut) p.erase(hx + x, y);
      if (!g.back && ax < 3.5 - (y - (shY - 2)) * 0.6) p.erase(hx + x, y);
    }
  }
  if (t.kind === 'camiseta' && !g.back) for (let x = -3; x <= 3; x++) { p.erase(hx + x, shY - 2); if (Math.abs(x) < 3) p.detail(hx + x, shY - 1, c[2]); }
  if (b.def > 0.5 && !g.female && thick < 1) for (const s of [-1, 1]) {
    p.line([hx + s, chestY + 2], [hx + s * chest * 0.45, chestY + 3], c[2], true);
    p.line([hx + s * chest * 0.45, chestY + 3], [hx + s * chest * 0.8, chestY], c[2], true);
  }
  if (g.female && !g.back) for (const s of [-1, 1]) p.line([hx + s, chestY + 2], [hx + s * chest * 0.6, chestY + 2], c[2], true);
  if (t.kind === 'moletom' || t.kind === 'jaqueta') {
    const hood = part('camiseta', 8);
    hood.ellipse(hx, shY - 3, b.neck + 6, 4.5, c);
    p.line([hx - b.waist - 1, waistY + 1], [hx + b.waist + 1, waistY + 1], c[2], true);
    if (!g.back) {
      if (t.kind === 'jaqueta') p.line([hx, shY - 2], [hx, g.hipY], t.accent, true);
      else { p.line([hx - 2, shY - 1], [hx - 2, chestY], t.accent, true); p.line([hx + 2, shY - 1], [hx + 2, chestY], t.accent, true); p.line([hx - 4, waistY - 3], [hx + 4, waistY - 3], c[2], true); }
    }
  }
  if (t.pattern === 'listras') for (const o of [-3, 0]) p.line([hx + o + 5, shY - 1], [hx + o - 3, waistY + 1], t.accent, true);
  if (t.pattern === 'faixa') for (const dy of [0, 1]) p.line([hx - 20, chestY + dy], [hx + 20, chestY + dy], t.accent, true);
  if (t.pattern === 'emblema' && !g.back) // marca fictícia "Rift": losango partido
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 1], [0, 2], [1, 0]]) p.detail(hx + 3 + dx, chestY - 1 + dy, t.accent);
}

function accessories(a: Appearance, part: MkPart, g: { hx: number; shY: number; chestY: number; waistY: number; hipY: number; b: Build; hands: Pt[]; back: boolean }) {
  const k = a.accessory.kind, ac = ramp(a.accessory.color), { hx, shY, waistY, b, hands } = g;
  if (k === 'corrente' && !g.back) { const p = part('acessorio', 55, false); for (let x = -5; x <= 5; x++) p.set(hx + x, shY + 1 + 4 - (x * x) / 6, x % 2 ? '#ffe36b' : '#c99a2e'); }
  if (k === 'cinto') { const p = part('acessorio', 56); p.profile(hx, [[waistY, b.waist + 1.2], [waistY + 3, b.waist + 1.4]], ac); if (!g.back) p.profile(hx, [[waistY + 1, 1.5], [waistY + 2, 1.5]], ramp('#c9c6d6')); }
  if (k === 'toalha') { const p = part('acessorio', 66); for (const s of [-1, 1]) p.capsule([hx + s * 5, shY - 1], [hx + s * 6, shY + 11], 1.8, 2.2, ramp('#e9e6f0')); p.capsule([hx - 5, shY - 2], [hx + 5, shY - 2], 1.6, 1.6, ramp('#e9e6f0')); }
  if (k === 'garrafa') { const p = part('acessorio', 97), h = hands[1]; p.profile(h[0] + 1, [[h[1] - 5, 1], [h[1] - 3, 1.2], [h[1] - 2, 2.2], [h[1] + 6, 2.2]], ramp('#4a4458')); p.line([h[0] - 1, h[1] + 1], [h[0] + 3, h[1] + 1], a.accessory.accent, true); }
  if (k === 'mochila') {
    const p = part('acessorio', g.back ? 66 : 7);
    p.profile(hx, [[shY - 2, b.shoulder], [shY + 2, b.shoulder + 3], [waistY + 1, b.shoulder + 2]], ac);
    if (g.back) { p.line([hx - 6, waistY - 5], [hx + 6, waistY - 5], ac[2], true); p.line([hx - 3, shY + 2], [hx + 3, shY + 2], a.accessory.accent, true); }
    else { const s = part('acessorio', 57); for (const d of [-1, 1]) s.capsule([hx + d * b.shoulder * 0.55, shY - 2], [hx + d * b.shoulder * 0.65, shY + 9], 1, 1, ac); }
  }
}

function props(pose: FrontPose, part: MkPart, g: { hipY: number; shY: number; hands: Pt[]; b: Build }) {
  const { hands } = g;
  const metal = ramp('#9b97ad'), plate = ramp('#34303f');
  if (pose.prop === 'barraMaos' || pose.prop === 'barraChao') {
    const y = pose.prop === 'barraChao' ? GROUND - 8 : (hands[0][1] + hands[1][1]) / 2 + 1;
    const p = part('equipamento', 96);
    p.capsule([10, y], [86, y], 0.8, 0.8, metal);
    for (const s of [-1, 1]) { p.ellipse(CX + s * 34, y, 3, 8, plate); p.ellipse(CX + s * 39, y, 2, 5.5, plate); p.set(CX + s * 34, y, '#c48cff'); }
  }
  if (pose.prop === 'halteres') hands.forEach(([x, y], i) => {
    const p = part('equipamento', 96 + i * 0.1);
    p.capsule([x - 4, y + 1], [x + 4, y + 1], 0.8, 0.8, metal);
    for (const s of [-1, 1]) p.ellipse(x + s * 4.5, y + 1, 1.8, 3.5, plate);
  });
}
