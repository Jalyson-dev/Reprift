import type { Appearance } from './appearance';
import { SKIN_TONES } from './appearance';
import { Build } from './body';
import { Part, Pt, Ramp, ramp, mix } from './raster';
import { Face, sideHead } from './head';

export interface SidePose {
  face: Face;
  head: Pt; headRot: number; chest: Pt; hip: Pt;
  legs: [{ knee: Pt; ankle: Pt }, { knee: Pt; ankle: Pt }]; // [perto, longe]
  arms: [{ elbow: Pt; hand: Pt }, { elbow: Pt; hand: Pt }];
  mat?: boolean;
  flat?: boolean; // corpo na horizontal: tênis apontam para baixo
  bench?: boolean; // banco + barra vista de ponta
}

export function drawSide(a: Appearance, b: Build, p: SidePose): Part[] {
  const skin = SKIN_TONES[a.skin] as Ramp;
  const dark = (r: Ramp): Ramp => [r[1], r[2], mix(r[2], '#000000', 0.25)];
  const out: Part[] = [];
  const part = (layer: string, z: number) => { const x = new Part(layer, z); out.push(x); return x; };
  const lerp = (u: Pt, v: Pt, t: number): Pt => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
  const chestR = b.chest * 0.66, waistR = b.waist * 0.6 + b.belly * 0.5;
  const sleeve = a.top.kind === 'camiseta' ? 0.55 : a.top.kind === 'moletom' || a.top.kind === 'jaqueta' ? 1 : 0;
  const long = a.bottom.kind !== 'shorts', bt = ramp(a.bottom.color), tc = ramp(a.top.color);

  [1, 0].forEach(i => { // longe primeiro
    const far = i === 1, z = far ? 0 : 50, sk = far ? dark(skin) : skin, bc = far ? dark(bt) : bt;
    const { knee, ankle } = p.legs[i];
    const leg = part('corpo', (far ? 10 : 42));
    leg.capsule(p.hip, knee, b.thigh, b.thigh * 0.65, sk);
    leg.capsule(knee, ankle, b.calf, 1.8, sk);
    leg.ellipse(...lerp(knee, ankle, 0.3), b.calf, b.calf, sk);
    const shoe = part('tenis', (far ? 11 : 43)), col = far ? dark(ramp(a.shoes.color)) : ramp(a.shoes.color);
    const toe: Pt = p.flat ? [ankle[0] + 1, ankle[1] + 5] : [ankle[0] + 6, ankle[1] + 2];
    shoe.capsule([ankle[0], ankle[1] + 1], toe, 3, 2.4, col);
    shoe.line([ankle[0], ankle[1] + 2], [toe[0], toe[1]], a.shoes.accent, true);
    const tube = part('calca', (far ? 12 : 44));
    if (long) { tube.capsule(p.hip, knee, b.thigh + 0.7, b.thigh * 0.65 + 0.9, bc); tube.capsule(knee, ankle, b.calf + 0.6, 2.6, bc); }
    else tube.capsule(p.hip, lerp(p.hip, knee, 0.68), b.thigh + 0.7, b.thigh * 0.75 + 0.7, bc);
    void z;
  });

  const armPart = (i: number) => {
    const far = i === 1, sk = far ? dark(skin) : skin, t = far ? dark(tc) : tc;
    const { elbow, hand } = p.arms[i];
    const root: Pt = [p.chest[0], p.chest[1]];
    const limb = part('corpo', far ? 5 : 60);
    limb.capsule(root, elbow, b.upperArm * 0.95, b.upperArm * 0.75, sk);
    limb.ellipse(...lerp(root, elbow, 0.5), b.upperArm, b.upperArm, sk);
    limb.capsule(elbow, hand, b.forearm, 1.6, sk);
    limb.ellipse(root[0], root[1], b.delt, b.delt, sk);
    limb.ellipse(hand[0], hand[1], 2.2, 2.2, sk);
    if (b.def > 0.4) limb.line([root[0] - 1, root[1] + b.delt], [root[0] + b.delt * 0.8, root[1] + 1], sk[2], true);
    if (sleeve) {
      const sl = part('camiseta', far ? 6 : 65);
      sl.ellipse(root[0], root[1], b.delt + 0.7, b.delt + 0.7, t);
      sl.capsule(root, sleeve === 1 ? elbow : lerp(root, elbow, sleeve), b.upperArm + 0.7, b.upperArm * 0.8 + 0.7, t);
      if (sleeve === 1) sl.capsule(elbow, lerp(elbow, hand, 0.82), b.forearm + 0.7, 2.2, t);
    }
    if (a.accessory.kind === 'luvas' || a.accessory.kind === 'munhequeira') part('acessorio', far ? 7 : 66).ellipse(...lerp(elbow, hand, 0.85), 2.4, 2.4, ramp(a.accessory.color));
  };
  armPart(1);

  const torso = part('corpo', 30);
  torso.capsule(p.hip, p.chest, waistR, chestR, skin);
  torso.ellipse(p.chest[0] + (p.flat ? 0 : 1), p.chest[1] + 1 + b.trap * 0.2, chestR, chestR, skin);
  torso.ellipse(p.hip[0] - (p.flat ? 0 : 1), p.hip[1], b.hip * 0.6, b.hip * 0.6, skin);
  torso.capsule(p.chest, lerp(p.chest, p.head, 0.55), b.neck + b.trap * 0.4, b.neck, skin);
  const pelvis = part('calca', 45);
  pelvis.capsule(p.hip, lerp(p.hip, p.chest, 0.25), b.hip * 0.6 + 0.6, waistR + 0.5, bt);
  if (a.top.kind !== 'nenhuma') {
    const s = part('camiseta', 46), k = a.top.kind === 'moletom' || a.top.kind === 'jaqueta' ? 1.2 : 0.5;
    const from = a.top.kind === 'top' ? lerp(p.hip, p.chest, 0.72) : lerp(p.hip, p.chest, 0.15);
    s.capsule(from, p.chest, waistR + k, chestR + k, tc);
    if (a.top.kind !== 'top') s.ellipse(p.chest[0], p.chest[1] + 1, chestR + k, chestR + k, tc);
    if (a.top.pattern === 'faixa' || a.top.kind === 'top') s.line(from, p.chest, a.top.accent, true);
  }
  if (a.accessory.kind === 'cinto') { const c = part('acessorio', 47); const m = lerp(p.hip, p.chest, 0.3); c.ellipse(m[0], m[1], waistR + 1, 2, ramp(a.accessory.color)); }
  if (a.accessory.kind === 'mochila' && !p.flat) part('acessorio', 29).ellipse(p.chest[0] - chestR - 2, p.chest[1] + 4, 4.5, 8, ramp(a.accessory.color));
  armPart(0);
  out.push(...sideHead(a, p.head[0], p.head[1], p.headRot, p.face));
  if (p.bench) {
    const bench = new Part('equipamento', 2); out.push(bench);
    const y = p.chest[1] + chestR + 1, metal = ramp('#9b97ad');
    for (let x = 10; x <= 58; x++) for (let k = 0; k < 4; k++) bench.set(x, y + k, k === 0 ? '#5a4f72' : '#3a3348');
    for (const x of [16, 52]) bench.capsule([x, y + 4], [x, 91], 1.5, 1.5, metal);
    const bar = new Part('equipamento', 70); out.push(bar);
    const h = p.arms[0].hand;
    bar.ellipse(h[0], h[1], 7, 7, ramp('#34303f')); bar.ellipse(h[0], h[1], 2.5, 2.5, metal); bar.set(h[0], h[1], '#c48cff');
  }
  if (p.mat) { const m = new Part('equipamento', -1); m.profile(48, [[89, 42], [93, 42]], ramp('#4b2a8a')); out.push(m); }
  return out;
}
