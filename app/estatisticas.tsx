import React, { useState } from 'react';
import { useApp } from '../src/ui/store';
import { lastNWeeks } from '../src/core/rules';
import { addDays, br, monthKey, weekKey } from '../src/core/dates';
import { Bars } from '../src/ui/Chart';
import { Chips, Panel, Row, Screen, Stat, T } from '../src/ui/components';
import { C } from '../src/ui/theme';

const short = (k: string) => `${k.slice(8, 10)}/${k.slice(5, 7)}`;

export default function Estatisticas() {
  const { state, progress: p, today } = useApp();
  const ws = state.workouts;
  const weeks = lastNWeeks(ws, today, 8);
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(+today.slice(0, 4), +today.slice(5, 7) - 1 - (5 - i), 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return { label: key.slice(5), value: new Set(ws.filter(w => monthKey(w.date) === key).map(w => w.date)).size };
  });
  const loaded = [...new Map(ws.flatMap(w => w.entries.filter(e => e.weightKg).map(e => [e.exerciseId, e.name] as const)))];
  const [ex, setEx] = useState<string | null>(null);
  const chosen = ex ?? loaded[0]?.[0] ?? null;
  const loads = [...ws].sort((a, b) => a.date.localeCompare(b.date)).flatMap(w => {
    const v = Math.max(0, ...w.entries.filter(e => e.exerciseId === chosen).map(e => e.weightKg ?? 0));
    return v ? [{ label: short(w.date), value: v }] : [];
  }).slice(-8);
  const xpWeeks = weeks.map(w => {
    const end = addDays(w.start, 6);
    return { label: short(w.start), value: ws.filter(x => x.date <= end).reduce((n, x) => { const r = p.rewards.get(x.id); return n + (r ? r.xp + r.missions.reduce((m, y) => m + y.xp, 0) : 0); }, 0) };
  });
  const goalWeeks = weeks.filter(w => w.days >= 3).length;

  return (
    <Screen title="Estatísticas">
      <Row><Stat label="nível" value={p.level} /><Stat label="XP total" value={p.xp} /><Stat label="treinos" value={ws.length} /></Row>
      <Row><Stat label="exercícios" value={ws.reduce((n, w) => n + w.entries.length, 0)} /><Stat label="melhor sequência" value={p.bestStreak} /><Stat label="recordes batidos" value={p.prCount} /></Row>
      <Panel title="Consistência (8 semanas)"><T b s={22} c={C.neon}>{Math.round((goalWeeks / 8) * 100)}%</T><T s={12} c={C.dim}>{goalWeeks} de 8 semanas com 3 dias ou mais. Semana atual: {weekKey(today) === weeks[7].start ? weeks[7].days : 0} dia(s).</T></Panel>
      <Panel title="Dias por semana"><Bars data={weeks.map(w => ({ label: short(w.start), value: w.days }))} /></Panel>
      <Panel title="Dias por mês"><Bars data={months} /></Panel>
      <Panel title="Volume semanal (kg)"><Bars data={weeks.map(w => ({ label: short(w.start), value: Math.round(w.volume) }))} /><T s={10} c={C.dim}>Só conta exercícios com séries, repetições e carga.</T></Panel>
      <Panel title="Exercícios por semana"><Bars data={weeks.map(w => ({ label: short(w.start), value: w.exercises }))} /></Panel>
      <Panel title="XP acumulado"><Bars data={xpWeeks} color={C.gold} /></Panel>
      <Panel title="Evolução de carga (kg)">
        {loaded.length ? <><Chips options={loaded.map(l => l[0])} labels={Object.fromEntries(loaded)} value={chosen} onChange={setEx} /><Bars data={loads} color={C.green} /></> : <T s={12} c={C.dim}>Anote a carga em um treino para ver a evolução.</T>}
      </Panel>
      <Panel title="Recordes pessoais">
        {p.records.map(r => <Row key={r.exerciseId + r.unit}><T s={12} style={{ flex: 1 }}>{r.name}</T><T s={12} c={C.gold}>{r.value} {r.unit}</T><T s={10} c={C.dim}>{br(r.date)}</T></Row>)}
        {!p.records.length && <T s={12} c={C.dim}>Ainda sem recordes.</T>}
      </Panel>
    </Screen>
  );
}
