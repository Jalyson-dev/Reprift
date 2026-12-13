import type { Appearance } from './appearance';
import { buildFor } from './body';
import { compose, toPaths, Grid, Part } from './raster';
import { drawFront, FrontPose } from './front';
import { drawSide } from './side';
import { AnimName, AnyPose, poseFor } from './animations';

export * from './appearance';
export * from './body';
export * from './animations';
export { SIZE, toPaths, compose } from './raster';
export { frontPose } from './front';
export type { FrontPose } from './front';
export { EXPRESSIONS } from './head';
export type { Expression } from './head';

/** Camadas independentes, já com a ordem de empilhamento (z). */
export function drawParts(a: Appearance, stage: number, p: AnyPose): Part[] {
  const b = buildFor(a.sex, stage);
  if (a.sex === 'f' && a.top.kind === 'nenhuma') a = { ...a, top: { ...a.top, kind: 'top' } };
  return p.view === 'front' ? drawFront(a, b, p.pose) : drawSide(a, b, p.pose);
}
export const renderPose = (a: Appearance, stage: number, p: AnyPose): Grid => compose(drawParts(a, stage, p));
export const renderFrame = (a: Appearance, stage: number, anim: AnimName, frame: number): Grid => renderPose(a, stage, poseFor(anim, frame));

const cache = new Map<string, { color: string; d: string }[]>();
function cached(key: string, make: () => Grid) {
  let v = cache.get(key);
  if (!v) {
    v = toPaths(make());
    cache.set(key, v);
    if (cache.size > 400) cache.delete(cache.keys().next().value as string);
  }
  return v;
}
export const framePaths = (a: Appearance, stage: number, anim: AnimName, frame: number) =>
  cached(JSON.stringify([a, stage, anim, frame]), () => renderFrame(a, stage, anim, frame));
export const posePaths = (a: Appearance, stage: number, pose: FrontPose) =>
  cached(JSON.stringify([a, stage, pose]), () => renderPose(a, stage, { view: 'front', pose }));
