import { compose, Part } from './raster';

/** Agrupa as partes por ordem de empilhamento; sobrepor os grupos em ordem reproduz o personagem exato. */
export function layerGroups(parts: Part[]) {
  const groups = new Map<string, Part[]>();
  for (const p of [...parts].sort((a, b) => a.z - b.z)) {
    if (!p.px.size) continue;
    const z = Math.floor(p.z);
    const key = `${z < 0 ? '00' : String(z + 1).padStart(3, '0')}_${p.layer}`;
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  return new Map([...groups].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, compose(v)]));
}
