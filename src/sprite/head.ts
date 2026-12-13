import type { Appearance, FaceShape } from './appearance';
import { SKIN_TONES } from './appearance';
import { Part, Ramp, ramp, mix, OUTLINE, Pt, SIZE } from './raster';

export type Expression = 'normal' | 'feliz' | 'determinado' | 'cansado' | 'surpreso' | 'irritado' | 'focado' | 'confiante';
export const EXPRESSIONS: Expression[] = ['normal', 'feliz', 'determinado', 'cansado', 'surpreso', 'irritado', 'focado', 'confiante'];
export interface Face { expr: Expression; blink: boolean; look: number }

/** Meias-larguras do rosto, da linha -9 (topo) à +9 (queixo). */
const SHAPES: Record<FaceShape, number[]> = {
  oval: [4, 6, 7, 8, 8.5, 8.5, 8.5, 8.5, 8.5, 8.5, 8.5, 8.5, 8, 7.5, 7, 6, 5, 4, 2.5],
  redondo: [4.5, 6.5, 7.5, 8.5, 9, 9, 9, 9, 9, 9, 9, 9, 9, 8.5, 8, 7, 6, 4.5, 3],
  quadrado: [4.5, 6.5, 7.5, 8, 8.5, 8.5, 8.5, 8.5, 8.5, 8.5, 8.5, 8.5, 8.5, 8, 7.5, 7, 6, 5, 3.5],
  fino: [3.5, 5.5, 6.5, 7.5, 8, 8, 8, 8, 8, 8, 8, 7.5, 7, 6.5, 6, 5, 4, 3, 2],
};

export interface HeadParts { back: Part; skin: Part; eyes: Part; beard: Part; hair: Part; cap: Part; acc: Part }
const parts = (): HeadParts => ({
  back: new Part('cabelo', 5), skin: new Part('cabeca', 70), eyes: new Part('olhos', 80, false),
  beard: new Part('barba', 85, false), hair: new Part('cabelo', 90), cap: new Part('bone', 93), acc: new Part('acessorio', 95),
});

export function frontHead(a: Appearance, cx: number, cy: number, f: Face, back = false): HeadParts {
  cx = Math.round(cx); cy = Math.round(cy);
  const skin = SKIN_TONES[a.skin] as Ramp, hr = ramp(a.hairColor);
  const P = parts();
  const widths = SHAPES[a.face];
  const W = (dy: number) => widths[dy + 9] ?? 0;
  P.skin.profile(cx, widths.map((w, i) => [cy - 9 + i, w] as Pt), skin);
  for (const s of [-1, 1]) {
    const x = cx + s * (Math.floor(W(1)) + 1), c = s < 0 ? skin[1] : skin[2];
    for (let dy = 0; dy <= 3; dy++) P.skin.set(x, cy + dy, c);
    P.skin.set(x + s, cy + 1, c); P.skin.set(x + s, cy + 2, c); P.skin.set(x, cy + 2, skin[2]);
  }

  if (!back) { face(a, cx, cy, f, skin, P); beard(a, cx, cy, W, skin, ramp(a.beardColor ?? a.hairColor), P); }
  hair(a, cx, cy, W, P, hr, back);
  headwear(a, cx, cy, P, back);
  return P;
}

function face(a: Appearance, cx: number, cy: number, f: Face, skin: Ramp, P: HeadParts) {
  const e = P.eyes, x = f.expr;
  const brow = mix(a.hairColor, OUTLINE, 0.45);
  const lip = mix(skin[2], '#6d1a2c', 0.6);
  P.skin.set(cx, cy + 4, skin[2]); P.skin.set(cx + 1, cy + 4, skin[2]);
  for (const s of [-1, 1]) {
    // coluna 0 = interna, coluna 2 = externa
    const px = (i: number) => cx + s * (2 + i);
    const angry = x === 'irritado' || x === 'determinado' || x === 'confiante';
    const flat = x === 'focado';
    for (let i = 0; i < 4; i++) {
      let by = cy - 3;
      if (angry) by += i === 0 ? 1 : i === 3 ? -1 : 0;
      if (flat) by += 1;
      if (x === 'cansado') by += i === 0 ? -1 : i === 3 ? 1 : 0;
      if (x === 'surpreso') by -= 1;
      e.set(px(i), by, brow);
    }
    if (f.blink) { for (let i = 0; i < 3; i++) e.set(px(i), cy + 1, OUTLINE); continue; }
    if (x === 'feliz') { e.set(px(0), cy + 1, OUTLINE); e.set(px(1), cy, OUTLINE); e.set(px(2), cy + 1, OUTLINE); continue; }
    const half = x === 'cansado' || x === 'focado';
    for (let i = 0; i < 3; i++) e.set(px(i), cy, OUTLINE);
    for (let dy = 1; dy <= 2; dy++) for (let i = 0; i < 3; i++) e.set(px(i), cy + dy, '#fbf6ff');
    const col = (s < 0 ? cx - 4 : cx + 3) + f.look; // íris com 2 px de largura
    for (let k = 0; k < 2; k++) { e.set(col + k, cy + 1, a.eyes); e.set(col + k, cy + 2, mix(a.eyes, '#ffffff', 0.25)); }
    e.set(col + (s < 0 ? 1 : 0), cy + 1, OUTLINE);
    if (half) for (let i = 0; i < 3; i++) e.set(px(i), cy + 1, OUTLINE);
    if (x === 'surpreso') for (let i = 0; i < 3; i++) e.set(px(i), cy - 1, OUTLINE);
  }
  const row = cy + 6;
  const mouth = (pts: [number, number, string?][]) => pts.forEach(([dx, dy, c]) => e.set(cx + dx, row + dy, c ?? lip));
  if (x === 'feliz') mouth([[-3, 0], [-2, 0, '#fbf6ff'], [-1, 0, '#fbf6ff'], [0, 0, '#fbf6ff'], [1, 0, '#fbf6ff'], [2, 0, '#fbf6ff'], [3, 0], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1]]);
  else if (x === 'confiante') mouth([[-2, 0], [-1, 1], [0, 1, '#fbf6ff'], [1, 0], [2, -1], [0, 0], [-1, 0]]);
  else if (x === 'surpreso') mouth([[-1, 0, OUTLINE], [0, 0, OUTLINE], [1, 0, OUTLINE], [-1, 1], [0, 1], [1, 1]]);
  else if (x === 'cansado') mouth([[-2, 1], [-1, 0], [0, 0], [1, 0], [2, 1]]);
  else if (x === 'irritado') mouth([[-2, 0], [-1, 0, '#fbf6ff'], [0, 0, '#fbf6ff'], [1, 0, '#fbf6ff'], [2, 0], [-1, 1], [0, 1], [1, 1]]);
  else mouth([[-1, 0], [0, 0], [1, 0]]);
  // marcas de emoção, como na referência
  if (x === 'cansado') { P.acc.set(cx + 11, cy - 6, '#bfeaff'); for (let dy = -5; dy <= -3; dy++) { P.acc.set(cx + 10, cy + dy, '#5cc8ff'); P.acc.set(cx + 11, cy + dy, '#5cc8ff'); } }
  if (x === 'irritado') for (const [dx, dy] of [[0, 0], [0, 1], [1, 1], [3, 0], [3, 1], [2, 1], [0, 3], [1, 3], [0, 4], [3, 3], [2, 3], [3, 4]]) P.acc.set(cx + 8 + dx, cy - 11 + dy, '#ff3b4e');
  if (x === 'confiante') for (const [dx, dy] of [[0, -2], [0, -1], [0, 0], [-1, 0], [-2, 0], [1, 0], [2, 0], [0, 1], [0, 2]]) P.acc.set(cx + 13 + dx, cy - 8 + dy, '#ffe36b');
}

function beard(a: Appearance, cx: number, cy: number, W: (dy: number) => number, skin: Ramp, hr: Ramp, P: HeadParts) {
  const b = P.beard;
  const fill = (from: number, f: (x: number, y: number) => string | null) => {
    for (let dy = from; dy <= 9; dy++) for (let x = Math.ceil(-W(dy)); x <= Math.floor(W(dy)); x++) {
      if ((dy === 6 || dy === 5) && Math.abs(x) <= 3) continue;
      const c = f(x, dy); if (c) b.set(cx + x, cy + dy, c);
    }
  };
  const shade = (x: number) => x < -3 ? hr[0] : x > 3 ? hr[2] : hr[1];
  if (a.beard === 'porfazer') fill(4, (x, y) => (x + y) % 2 === 0 ? mix(skin[2], a.beardColor ?? a.hairColor, 0.55) : null);
  if (a.beard === 'curta') fill(3, (x, y) => (y >= 7 || Math.abs(x) >= 6) ? shade(x) : null);
  if (a.beard === 'cheia') {
    fill(2, (x, y) => (y >= 5 || Math.abs(x) >= 6) ? shade(x) : null);
    for (let x = -4; x <= 4; x++) { b.set(cx + x, cy + 10, hr[2]); if (Math.abs(x) < 4) b.set(cx + x, cy + 5, hr[1]); }
  }
  const stroke = (y: number, half: number, c = hr[1]) => { for (let x = -half; x <= half; x++) b.set(cx + x, cy + y, c); };
  if (a.beard === 'bigode') { stroke(5, 4); b.set(cx, cy + 5, hr[2]); b.set(cx - 4, cy + 6, hr[1]); b.set(cx + 4, cy + 6, hr[1]); }
  if (a.beard === 'cavanhaque') {
    stroke(5, 3); stroke(8, 3); stroke(9, 2, hr[2]);
    for (const x of [-4, 4]) for (const y of [6, 7]) b.set(cx + x, cy + y, hr[1]);
  }
}

function hair(a: Appearance, cx: number, cy: number, W: (dy: number) => number, P: HeadParts, hr: Ramp, back: boolean) {
  const h = P.hair;
  const at = (dx: number, dy: number): Pt => [cx + dx, cy + dy];
  /** Calota cobrindo o crânio até `hairline` na testa, com laterais até `sides`. */
  const cap = (lift: number, hairline: number, sides: number, extra = 1) => {
    if (back) { hairline = 99; sides = Math.max(sides, 4); }
    for (let dy = -9 - lift; dy <= sides; dy++) {
      const w = dy < -9 ? W(-9) + 2 - (-9 - dy) * 0.9 : W(dy) + extra;
      for (let x = Math.ceil(-w); x <= Math.floor(w); x++) {
        const edge = hairline + (Math.abs(x) >= W(dy) - 2.5 ? 3 : 0);
        if (dy > edge && Math.abs(x) < W(dy) - 0.6) continue;
        const l = -x - (dy + 9);
        h.set(cx + x, cy + dy, l > 2 ? hr[0] : x > W(dy) - 3 ? hr[2] : hr[1]);
      }
    }
  };
  const blob = (x: number, y: number, r: number, part = h) => part.ellipse(cx + x, cy + y, r, r, hr);
  const spike = (a1: Pt, a2: Pt, tip: Pt, c = hr[1]) => h.triangle(a1, a2, tip, c);
  const shaved = (from: number, to: number, pred: (x: number, dy: number) => boolean, density = 0.65) => {
    const c = mix(SKIN_TONES[a.skin][2], a.hairColor, density);
    for (let dy = from; dy <= to; dy++) for (let x = Math.ceil(-W(dy)); x <= Math.floor(W(dy)); x++) if (pred(x, dy)) h.set(cx + x, cy + dy, c);
  };
  switch (a.hair) {
    case 'espetado':
      cap(2, -6, -1, 1.4);
      spike(at(-9, -5), at(-7, -10), at(-13, -8)); spike(at(-8, -9), at(-3, -11), at(-9, -15), hr[0]);
      spike(at(-4, -10), at(2, -11), at(-2, -17)); spike(at(1, -11), at(6, -9), at(6, -16), hr[0]);
      spike(at(5, -10), at(9, -6), at(12, -12)); spike(at(8, -7), at(9, -3), at(13, -5), hr[2]);
      spike(at(-10, -4), at(-9, 0), at(-12, 2)); spike(at(9, -4), at(9, 0), at(11, 2), hr[2]);
      if (!back) { spike(at(-6, -6), at(-2, -6), at(-5, -2)); spike(at(-2, -7), at(3, -7), at(1, -3)); spike(at(3, -6), at(7, -6), at(6, -2), hr[2]); }
      h.line(at(-6, -10), at(-1, -12), hr[0]); h.line(at(2, -10), at(5, -8), hr[0]);
      break;
    case 'curto': cap(1, -6, -1); h.line(at(-2, -10), at(3, -7), hr[2]); h.line(at(-5, -9), at(-3, -7), hr[0]); break;
    case 'lateral':
      cap(2, -6, 0, 1.2); spike(at(-4, -8), at(8, -8), at(8, -2)); h.line(at(-4, -11), at(-3, -6), hr[2]); h.line(at(-2, -9), at(6, -6), hr[0]);
      break;
    case 'raspado': shaved(-9, back ? 3 : -5, (x, dy) => dy < -7 || (x + dy) % 2 === 0 || back); break;
    case 'topete':
      cap(1, -6, -2, 0.7); blob(-3, -11, 4); blob(3, -12, 3.5);
      h.line(at(-5, -12), at(4, -10), hr[0]);
      break;
    case 'ondulado':
      cap(2, -5, 2, 1.8);
      for (const [x, y] of [[-9, -4], [-9, 2], [9, -3], [9, 3], [-5, -9], [4, -10]]) blob(x, y, 2.4);
      for (let x = -7; x <= 5; x += 5) h.line(at(x, -9), at(x + 3, -6), hr[0]);
      break;
    case 'cacheado':
      cap(2, -5, -1, 1.5);
      for (const [x, y] of [[-8, -7], [-4, -11], [1, -12], [6, -10], [9, -5], [-10, -2], [9, 1], [-9, 3], [-2, -7], [4, -7], [-6, -5]]) blob(x, y, 3);
      break;
    case 'crespo':
      P.back.ellipse(cx, cy - 5, 14, 12.5, hr);
      cap(4, -5, -2, 2.5);
      for (let y = -15; y < -5; y += 2) for (let x = -10; x <= 10; x += 3) h.detail(cx + x + (y % 4 ? 1 : 0), cy + y, hr[2]);
      break;
    case 'comprido':
      (back ? h : P.back).profile(cx, [[cy - 7, 9.5], [cy, 11], [cy + 10, 12], [cy + 19, 9]], hr);
      cap(2, -5, 7, 1.5);
      h.line(at(0, -11), at(0, -7), hr[2]);
      break;
    case 'rabo':
      cap(2, -5, 0, 1.2); if (!back) { spike(at(-8, -7), at(0, -8), at(-8, 1)); spike(at(0, -8), at(8, -6), at(9, -1), hr[2]); }
      { const t = back ? h : P.back;
        t.capsule(at(back ? 0 : 8, -8), at(back ? 0 : 15, 1), 3.5, 4.5, hr);
        t.capsule(at(back ? 0 : 15, 1), at(back ? 0 : 12, 18), 4.5, 1.5, hr); }
      for (const d of [0, 1, 2]) h.set(cx + (back ? d - 1 : 7 + d), cy - 9 + d, '#c48cff');
      break;
    case 'coque': cap(0, -5, -1); blob(0, -13, 4.2); h.line(at(-3, -10), at(3, -10), '#c48cff'); break;
    case 'moicano':
      shaved(-9, back ? 0 : -5, x => Math.abs(x) >= 4, 0.55);
      h.capsule(at(0, -14), at(0, back ? 2 : -6), 2.5, 3.2, hr);
      break;
  }
}

function headwear(a: Appearance, cx: number, cy: number, P: HeadParts, back: boolean) {
  const c = ramp(a.cap.color);
  if (a.cap.kind === 'bone') {
    P.cap.profile(cx, [[cy - 13, 4], [cy - 11, 7.5], [cy - 8, 9.5], [cy - 6, 10]], c);
    if (!back) {
      P.cap.profile(cx, [[cy - 5, 11], [cy - 4, 8.5]], ramp(mix(a.cap.color, '#000000', 0.28)));
      for (const [dx, dy] of [[0, -11], [-1, -10], [1, -10], [-2, -9], [2, -9], [0, -9]]) P.cap.set(cx + dx, cy + dy, a.cap.accent);
    }
  }
  if (a.cap.kind === 'gorro') {
    P.cap.profile(cx, [[cy - 15, 3], [cy - 12, 7.5], [cy - 8, 10], [cy - 5, 10]], c);
    P.cap.profile(cx, [[cy - 6, 10.3], [cy - 4, 10.3]], ramp(a.cap.accent));
  }
  const k = a.accessory.kind, ac = ramp(a.accessory.color);
  if (k === 'fone') {
    for (let i = 0; i <= 40; i++) { const t = Math.PI * (1 + i / 40); P.acc.set(cx + Math.cos(t) * 11, cy + Math.sin(t) * 13, ac[1]); P.acc.set(cx + Math.cos(t) * 10, cy + Math.sin(t) * 12, ac[2]); }
    P.acc.ellipse(cx - 10, cy + 2, 2.5, 4, ac); P.acc.ellipse(cx + 10, cy + 2, 2.5, 4, ac);
  }
  if (k === 'faixa' || k === 'bandana') {
    P.acc.profile(cx, [[cy - 7, 9.4], [cy - 5, 9.6]], ac);
    if (k === 'bandana') { P.acc.triangle([cx + 9, cy - 6], [cx + 15, cy - 3], [cx + 12, cy - 8], ac[2]); P.acc.triangle([cx + 9, cy - 5], [cx + 13, cy + 3], [cx + 9, cy - 2], ac[1]); }
    else P.acc.detail(cx, cy - 6, a.accessory.accent);
  }
  if (k === 'oculos' && !back) {
    for (const s of [-1, 1]) for (let x = 1; x <= 6; x++) for (let y = 0; y <= 2; y++) if (!(y === 2 && (x === 1 || x === 6))) P.acc.set(cx + s * x, cy + y, y === 0 ? '#4b4458' : '#17121f');
    P.acc.set(cx, cy, '#4b4458'); P.acc.set(cx - 4, cy + 1, '#8d86a0'); P.acc.set(cx + 3, cy + 1, '#8d86a0');
  }
}

/** Cabeça de perfil (olhando para a direita). `rot` = quartos de volta anti-horários. */
export function sideHead(a: Appearance, cx: number, cy: number, rot: number, f: Face): Part[] {
  cx = Math.round(cx); cy = Math.round(cy);
  const skin = SKIN_TONES[a.skin] as Ramp, hr = ramp(a.hairColor);
  const P = parts();
  const s = P.skin, e = P.eyes, b = P.beard, h = P.hair, c = P.cap;
  s.ellipse(cx, cy, 8, 9, skin);
  s.set(cx + 9, cy + 2, skin[1]); s.set(cx + 9, cy + 3, skin[2]);
  for (const [dx, dy] of [[-1, 1], [-2, 2], [-1, 2], [-1, 3]]) s.set(cx + dx, cy + dy, skin[2]);
  if (f.blink || f.expr === 'feliz') e.line([cx + 3, cy + 1], [cx + 6, cy + 1], OUTLINE);
  else { e.line([cx + 3, cy], [cx + 6, cy], OUTLINE); for (const dy of [1, 2]) { e.set(cx + 4, cy + dy, '#fbf6ff'); e.set(cx + 5, cy + dy, a.eyes); e.set(cx + 6, cy + dy, OUTLINE); } }
  e.line([cx + 3, cy - 3], [cx + 7, cy - 2], mix(a.hairColor, OUTLINE, 0.45));
  e.line([cx + 5, cy + 6], [cx + 6, cy + 6], mix(skin[2], '#6d1a2c', 0.6));
  if (a.beard !== 'nenhuma') {
    for (let y = 3; y <= 9; y++) for (let x = -3; x <= 8; x++) {
      if (!s.has(cx + x, cy + y)) continue;
      const k = a.beard;
      const on = k === 'cheia' ? (y >= 5 || x < 1) : k === 'curta' ? y >= 7 || x < 0 : k === 'porfazer' ? y >= 4 && (x + y) % 2 === 0
        : k === 'bigode' ? y === 5 && x >= 4 : y >= 7 && x >= 2;
      const bc = a.beardColor ?? a.hairColor;
      if (on) b.set(cx + x, cy + y, k === 'porfazer' ? mix(skin[2], bc, 0.55) : bc);
    }
  }
  const shaved = a.hair === 'raspado';
  const big = a.hair === 'crespo' ? 1.45 : a.hair === 'cacheado' ? 1.3 : shaved ? 0.95 : 1.1;
  for (let y = -15; y <= 8; y++) for (let x = -14; x <= 10; x++) {
    if (Math.hypot(x / 8.5, y / 10) > big) continue;
    if (!(y < -4 || (x < -2 && y < (a.hair === 'comprido' ? 8 : 3)))) continue;
    if (shaved && (x + y) % 2) continue;
    h.set(cx + x, cy + y, shaved ? mix(skin[2], a.hairColor, 0.65) : y < -8 ? hr[0] : x < -6 ? hr[2] : hr[1]);
  }
  const tri = (p: Pt, q: Pt, r: Pt) => h.triangle([cx + p[0], cy + p[1]], [cx + q[0], cy + q[1]], [cx + r[0], cy + r[1]], hr[1]);
  if (a.hair === 'espetado') { tri([-6, -8], [-2, -10], [-11, -13]); tri([-2, -10], [3, -10], [-2, -16]); tri([2, -9], [6, -6], [8, -14]); tri([-9, -4], [-8, -8], [-14, -6]); tri([-9, 0], [-9, -4], [-12, 1]); tri([2, -7], [6, -6], [7, -2]); }
  if (a.hair === 'rabo') { P.back.capsule([cx - 6, cy - 7], [cx - 13, cy + 1], 3, 4, hr); P.back.capsule([cx - 13, cy + 1], [cx - 11, cy + 14], 4, 1.5, hr); }
  if (a.hair === 'coque') h.ellipse(cx - 5, cy - 10, 4, 4, hr);
  if (a.hair === 'comprido') P.back.capsule([cx - 5, cy], [cx - 8, cy + 17], 5, 4, hr);
  if (a.hair === 'topete' || a.hair === 'moicano') h.capsule([cx - 4, cy - 11], [cx + 6, cy - 11], 3.5, 2.5, hr);
  if (a.cap.kind !== 'nenhum') {
    const cc = ramp(a.cap.color);
    for (let y = -13; y <= -5; y++) for (let x = -10; x <= 9; x++) if (Math.hypot(x / 9.5, y / 12.5) <= 1.05) c.set(cx + x, cy + y, y < -9 ? cc[0] : cc[1]);
    if (a.cap.kind === 'bone') { c.line([cx + 7, cy - 5], [cx + 13, cy - 5], cc[2]); c.line([cx + 7, cy - 4], [cx + 13, cy - 4], cc[2]); }
  }
  const acc = P.acc, ac = ramp(a.accessory.color);
  if (a.accessory.kind === 'fone') acc.ellipse(cx - 1, cy + 2, 3, 4, ac);
  if (a.accessory.kind === 'faixa' || a.accessory.kind === 'bandana') acc.profile(cx, [[cy - 7, 8], [cy - 5, 8.5]], ac);
  if (a.accessory.kind === 'oculos') { acc.line([cx - 1, cy + 1], [cx + 8, cy + 1], '#17121f'); acc.line([cx + 3, cy + 2], [cx + 8, cy + 2], '#17121f'); }
  const list = [P.back, s, e, b, h, c, acc];
  const turns = ((rot % 4) + 4) % 4;
  if (turns) for (const p of list) {
    const src = [...p.px]; p.px = new Map();
    for (const [i, col] of src) {
      let x = (i % SIZE) - cx, y = Math.floor(i / SIZE) - cy;
      for (let t = 0; t < turns; t++) [x, y] = [y, -x];
      p.set(cx + x, cy + y, col);
    }
  }
  return list;
}
