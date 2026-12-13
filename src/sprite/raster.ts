export const SIZE = 96;
export const OUTLINE = '#1f0f14';
export type Pt = [number, number];
export type Ramp = [string, string, string]; // luz, base, sombra

export function mix(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
export const ramp = (base: string): Ramp => [mix(base, '#ffffff', 0.22), base, mix(base, '#0b0614', 0.34)];

/** Uma camada independente do personagem: pixels próprios + ordem de empilhamento. */
export class Part {
  px = new Map<number, string>();
  constructor(public layer: string, public z: number, public outline = true) {}

  set(x: number, y: number, c: string) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) this.px.set(y * SIZE + x, c);
  }
  has(x: number, y: number) { return this.px.has(Math.round(y) * SIZE + Math.round(x)); }
  /** Pinta só onde a camada já tem pixel (linhas de definição, estampas). */
  detail(x: number, y: number, c: string) { if (this.has(x, y)) this.set(x, y, c); }

  line(a: Pt, b: Pt, c: string, onlyInside = false) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n;
      onlyInside ? this.detail(x, y, c) : this.set(x, y, c);
    }
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, r: Ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy > 1.05) continue;
        const l = -(dx + dy);
        this.set(x, y, l > 0.75 ? r[0] : l < -0.6 ? r[2] : r[1]);
      }
  }

  /** Membro afilado entre duas articulações, sombreado com luz vinda do alto à esquerda. */
  capsule(a: Pt, b: Pt, ra: number, rb: number, r: Ramp) {
    const m = Math.max(ra, rb) + 1;
    const dx = b[0] - a[0], dy = b[1] - a[1], len2 = dx * dx + dy * dy || 1;
    let nx = -dy, ny = dx; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
    if (nx + ny > 0) { nx = -nx; ny = -ny; }
    for (let y = Math.floor(Math.min(a[1], b[1]) - m); y <= Math.max(a[1], b[1]) + m; y++)
      for (let x = Math.floor(Math.min(a[0], b[0]) - m); x <= Math.max(a[0], b[0]) + m; x++) {
        const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / len2));
        const ox = x - (a[0] + dx * t), oy = y - (a[1] + dy * t);
        const rad = ra + (rb - ra) * t;
        if (ox * ox + oy * oy > rad * rad + 0.3) continue;
        const side = (ox * nx + oy * ny) / rad;
        this.set(x, y, side > 0.45 ? r[0] : side < -0.3 ? r[2] : r[1]);
      }
  }

  triangle(a: Pt, b: Pt, c: Pt, color: string) {
    const sign = (p: Pt, q: Pt, r: Pt) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]);
    for (let y = Math.floor(Math.min(a[1], b[1], c[1])); y <= Math.max(a[1], b[1], c[1]); y++)
      for (let x = Math.floor(Math.min(a[0], b[0], c[0])); x <= Math.max(a[0], b[0], c[0]); x++) {
        const d1 = sign([x, y], a, b), d2 = sign([x, y], b, c), d3 = sign([x, y], c, a);
        if (!((d1 < -0.5 || d2 < -0.5 || d3 < -0.5) && (d1 > 0.5 || d2 > 0.5 || d3 > 0.5))) this.set(x, y, color);
      }
  }

  erase(x: number, y: number) { this.px.delete(Math.round(y) * SIZE + Math.round(x)); }

  /** Perfil vertical simétrico: lista de [y, meiaLargura] em torno de cx. */
  profile(cx: number, pts: Pt[], r: Ramp) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [y0, w0] = pts[i], [y1, w1] = pts[i + 1];
      for (let y = Math.round(y0); y <= Math.round(y1); y++) {
        const t = y1 === y0 ? 0 : Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
        const w = w0 + (w1 - w0) * t;
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const u = (x - cx) / (w || 1);
          this.set(x, y, u < -0.62 ? r[0] : u > 0.45 ? r[2] : r[1]);
        }
      }
    }
  }
}

export type Grid = (string | null)[];

export function compose(parts: Part[]): Grid {
  const g: Grid = new Array(SIZE * SIZE).fill(null);
  [...parts].sort((a, b) => a.z - b.z).forEach(p => {
    if (p.outline) p.px.forEach((_, i) => {
      for (const d of [-1, 1, -SIZE, SIZE]) {
        const j = i + d;
        if (j >= 0 && j < SIZE * SIZE && !p.px.has(j)) g[j] = OUTLINE;
      }
    });
    p.px.forEach((c, i) => { g[i] = c; });
  });
  return g;
}

/** Converte a grade em um path SVG por cor (faixas horizontais), nítido em qualquer escala. */
export function toPaths(g: Grid): { color: string; d: string }[] {
  const map = new Map<string, string>();
  for (let y = 0; y < SIZE; y++) {
    let x = 0;
    while (x < SIZE) {
      const c = g[y * SIZE + x];
      let n = 1;
      while (x + n < SIZE && g[y * SIZE + x + n] === c) n++;
      if (c) map.set(c, (map.get(c) ?? '') + `M${x} ${y}h${n}v1h-${n}z`);
      x += n;
    }
  }
  return [...map].map(([color, d]) => ({ color, d }));
}
