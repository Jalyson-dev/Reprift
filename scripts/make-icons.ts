import { Canvas } from './png';
import { LOGO, LOGO_COLORS } from '../src/ui/pixels';

function draw(c: Canvas, scale: number) {
  const w = LOGO[0].length, x0 = Math.round((c.w - w * scale) / 2), y0 = Math.round((c.h - LOGO.length * scale) / 2);
  LOGO.forEach((row, y) => [...row].forEach((ch, x) => { if (LOGO_COLORS[ch]) c.rect(x0 + x * scale, y0 + y * scale, scale, scale, LOGO_COLORS[ch]); }));
}
const icon = new Canvas(1024, 1024, '#1a1030');
for (let i = 0; i < 6; i++) icon.rect(i * 16, i * 16, 1024 - i * 32, 1024 - i * 32, i % 2 ? '#1a1030' : '#3b1d72');
draw(icon, 34);
icon.save('assets/icon.png', true);
const splash = new Canvas(512, 512);
draw(splash, 18);
splash.save('assets/splash-icon.png');
