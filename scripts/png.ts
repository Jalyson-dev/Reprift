import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b: Buffer) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type: string, data: Buffer) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body));
  return Buffer.concat([len, body, sum]);
};

export class Canvas {
  data: Uint8Array;
  constructor(public w: number, public h: number, bg?: string) {
    this.data = new Uint8Array(w * h * 4);
    if (bg) this.rect(0, 0, w, h, bg);
  }
  rect(x: number, y: number, w: number, h: number, color: string) {
    const c = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++)
      for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) this.data.set([c[0], c[1], c[2], 255], (j * this.w + i) * 4);
  }
  grid(g: (string | null)[], size: number, x: number, y: number, scale = 1) {
    g.forEach((c, i) => { if (c) this.rect(x + (i % size) * scale, y + Math.floor(i / size) * scale, scale, scale, c); });
  }
  save(path: string, opaque = false) {
    const raw = Buffer.alloc(this.h * (this.w * 4 + 1));
    for (let y = 0; y < this.h; y++) Buffer.from(this.data.buffer, y * this.w * 4, this.w * 4).copy(raw, y * (this.w * 4 + 1) + 1);
    const head = Buffer.alloc(13);
    head.writeUInt32BE(this.w, 0); head.writeUInt32BE(this.h, 4); head[8] = 8; head[9] = opaque ? 2 : 6;
    let pixels = raw;
    if (opaque) { // ícone iOS não pode ter canal alfa
      pixels = Buffer.alloc(this.h * (this.w * 3 + 1));
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++)
        for (let k = 0; k < 3; k++) pixels[y * (this.w * 3 + 1) + 1 + x * 3 + k] = this.data[(y * this.w + x) * 4 + k];
    }
    writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(pixels)), chunk('IEND', Buffer.alloc(0))]));
  }
}
