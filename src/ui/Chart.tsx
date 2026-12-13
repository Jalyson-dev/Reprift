import React from 'react';
import { View } from 'react-native';
import { Row, T } from './components';
import { C } from './theme';

export function Bars({ data, color = C.neon, height = 90 }: { data: { label: string; value: number }[]; color?: string; height?: number }) {
  const max = Math.max(1, ...data.map(d => d.value));
  return (
    <Row style={{ alignItems: 'flex-end', gap: 4 }}>
      {data.map((d, i) => (
        <View key={i} accessibilityLabel={`${d.label}: ${d.value}`} style={{ flex: 1, alignItems: 'center', gap: 3 }}>
          <T s={9} c={C.dim} center>{d.value >= 10000 ? `${Math.round(d.value / 1000)}k` : d.value}</T>
          <View style={{ width: '80%', height: Math.max(2, (d.value / max) * height), backgroundColor: d.value ? color : C.borderDim }} />
          <T s={8} c={C.dim} center>{d.label}</T>
        </View>
      ))}
    </Row>
  );
}
