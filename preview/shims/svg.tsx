import React from 'react';
export default function Svg({ children, width, height, viewBox }: any) {
  return <svg width={width} height={height} viewBox={viewBox} shapeRendering="crispEdges" style={{ display: 'block', flexShrink: 0 }}>{children}</svg>;
}
export const Path = (p: any) => <path d={p.d} fill={p.fill} />;
