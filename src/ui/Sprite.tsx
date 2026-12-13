import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PixelRatio, Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { AnimName, ANIM_INFO, Appearance, Expression, framePaths, frontPose, FrontPose, posePaths, SIZE } from '../sprite';
import { ICONS, LOGO, LOGO_COLORS } from './pixels';

/** Ajusta o tamanho para cada pixel do sprite cair em um número inteiro de pixels da tela (sem borrões). */
export const crisp = (size: number) => { const r = PixelRatio.get(); return Math.max(1, Math.floor((size * r) / SIZE)) * SIZE / r; };

export function PathsView({ paths, size }: { paths: { color: string; d: string }[]; size: number }) {
  const s = crisp(size);
  return (
    <Svg width={s} height={s} viewBox={`0 0 ${SIZE} ${SIZE}`}>
      {paths.map(p => <Path key={p.color} d={p.d} fill={p.color} />)}
    </Svg>
  );
}

export function useTick(ms: number, active = true) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setT(v => v + 1), ms);
    return () => clearInterval(id);
  }, [ms, active]);
  return t;
}

export function Anim({ appearance, stage, anim, size = 192, active = true }: { appearance: Appearance; stage: number; anim: AnimName; size?: number; active?: boolean }) {
  const t = useTick(1000 / ANIM_INFO[anim].fps, active);
  return <PathsView size={size} paths={framePaths(appearance, stage, anim, t % ANIM_INFO[anim].frames)} />;
}

export function Still({ appearance, stage, size, expr = 'normal', back }: { appearance: Appearance; stage: number; size: number; expr?: Expression; back?: boolean }) {
  return <PathsView size={size} paths={posePaths(appearance, stage, frontPose({ back, face: { expr, blink: false, look: 0 } }))} />;
}

export type Mood = 'normal' | 'relaxado' | 'determinado' | 'cansado' | 'feliz' | 'focado';
const MOODS: Record<Mood, Partial<FrontPose> & { expr: Expression }> = {
  normal: { expr: 'normal' },
  relaxado: { expr: 'normal', hipDx: 1, headDx: 0.6 },
  determinado: { expr: 'determinado', spread: 1, armL: { elbow: [5, 8], hand: [0, 13] }, armR: { elbow: [5, 8], hand: [0, 13] } },
  cansado: { expr: 'cansado', headDy: 1.2 },
  feliz: { expr: 'feliz' },
  focado: { expr: 'focado' },
};
const rand = (a: number, b: number) => a + Math.random() * (b - a);

type Action = 'olharE' | 'olharD' | 'peso' | 'ombros' | 'cabeca' | 'braco' | 'humor' | 'forca';

/** Personagem em repouso: respiração contínua, piscadas e pequenos gestos em intervalos aleatórios. */
export function Living({ appearance, stage, size = 288, mood = 'normal', reduce = false, active = true }:
  { appearance: Appearance; stage: number; size?: number; mood?: Mood; reduce?: boolean; active?: boolean }) {
  const TICK = reduce ? 250 : 125;
  const t = useTick(TICK, active);
  const [tap, setTap] = useState<{ anim: AnimName; from: number } | null>(null);
  const s = useRef({ time: 0, breathAt: 0, breathLen: 4, blinkAt: 2.5, nextAct: 5, act: null as Action | null, actEnd: 0, mood });
  const m = s.current;

  useMemo(() => {
    m.time += TICK / 1000;
    if (m.time - m.breathAt > m.breathLen) { m.breathAt = m.time; m.breathLen = mood === 'cansado' ? rand(3, 3.6) : rand(3.4, 5); }
    if (m.time > m.blinkAt + 0.14) m.blinkAt = m.time + rand(2, 6);
    if (m.act && m.time > m.actEnd) { m.act = null; m.nextAct = m.time + rand(4, 10); }
    if (!m.act && !reduce && m.time > m.nextAct) {
      const pool: Action[] = ['olharE', 'olharD', 'peso', 'ombros', 'cabeca', 'braco', 'humor'];
      if (stage >= 4) pool.push('forca', 'forca');
      m.act = pool[Math.floor(Math.random() * pool.length)];
      m.actEnd = m.time + rand(1.2, 2.6);
      const others: Mood[] = ['relaxado', 'feliz', 'focado', stage >= 3 ? 'determinado' : 'normal'];
      m.mood = others[Math.floor(Math.random() * others.length)];
    }
  }, [t]);

  let paths;
  if (tap && t - tap.from < ANIM_INFO[tap.anim].frames * 2) paths = framePaths(appearance, stage, tap.anim, t - tap.from);
  else {
    const k = (1 - Math.cos(((m.time - m.breathAt) / m.breathLen) * Math.PI * 2)) / 2;
    const depth = mood === 'cansado' ? 1.4 : 1;
    const { expr, ...base } = MOODS[m.act === 'humor' ? m.mood : mood];
    const pose = frontPose({
      ...base,
      breath: (k > 0.72 ? 1 : k > 0.32 ? 0.5 : 0) * depth,
      face: { expr, blink: m.time > m.blinkAt, look: m.act === 'olharE' ? -1 : m.act === 'olharD' ? 1 : 0 },
    });
    if (m.act === 'peso') pose.hipDx += 1;
    if (m.act === 'ombros') pose.shrug = 1;
    if (m.act === 'cabeca') pose.headDx += 1;
    if (m.act === 'braco') pose.armR = { elbow: [4, 9], hand: [6, 16] };
    if (m.act === 'forca') { pose.armL = pose.armR = { elbow: [9, -1], hand: [5, -10] }; pose.face.expr = 'confiante'; }
    paths = posePaths(appearance, stage, pose);
  }

  return (
    <Pressable accessibilityLabel="Personagem: toque para uma pose" onPress={() => setTap({ anim: Math.random() < 0.5 ? 'forca' : 'comemoracao', from: t })}>
      <PathsView size={size} paths={paths} />
    </Pressable>
  );
}

/** Transformação gradual entre dois estágios, mantendo rosto, cabelo e roupas. */
export function Morph({ appearance, from, to, size = 288, reduce = false }: { appearance: Appearance; from: number; to: number; size?: number; reduce?: boolean }) {
  const STEPS = reduce ? 4 : 20;
  const t = useTick(140);
  const p = Math.min(1, t / STEPS);
  const stage = Math.round((from + (to - from) * p) * 10) / 10;
  if (p < 1) return <PathsView size={size} paths={posePaths(appearance, stage, frontPose({ sparkle: t % 8, face: { expr: 'determinado', blink: false, look: 0 } }))} />;
  return <Anim appearance={appearance} stage={to} anim="subidaNivel" size={size} />;
}

export function Bitmap({ rows, size, colors }: { rows: string[]; size: number; colors: Record<string, string> }) {
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  const byColor = new Map<string, string>();
  rows.forEach((r, y) => [...r].forEach((ch, x) => { const c = colors[ch]; if (c) byColor.set(c, (byColor.get(c) ?? '') + `M${x} ${y}h1v1h-1z`); }));
  return (
    <Svg width={size} height={(size * h) / w} viewBox={`0 0 ${w} ${h}`}>
      {[...byColor].map(([c, d]) => <Path key={c} d={d} fill={c} />)}
    </Svg>
  );
}
export const Icon = ({ name, size = 20, color = '#b266ff' }: { name: keyof typeof ICONS; size?: number; color?: string }) =>
  <Bitmap rows={ICONS[name]} size={size} colors={{ '#': color, o: '#ffd45c' }} />;
export const Logo = ({ size = 120 }: { size?: number }) => <View><Bitmap rows={LOGO} size={size} colors={LOGO_COLORS} /></View>;
