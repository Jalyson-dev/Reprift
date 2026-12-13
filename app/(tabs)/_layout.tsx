import React from 'react';
import { Tabs } from 'expo-router';
import { Icon } from '../../src/ui/Sprite';
import { C } from '../../src/ui/theme';
import { ICONS } from '../../src/ui/pixels';

const TABS: [string, string, keyof typeof ICONS][] = [['inicio', 'Início', 'inicio'], ['treino', 'Treino', 'treino'], ['personagem', 'Personagem', 'personagem'], ['loja', 'Loja', 'loja'], ['perfil', 'Perfil', 'perfil']];

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.neon, tabBarInactiveTintColor: C.dim, tabBarStyle: { backgroundColor: C.panel, borderTopColor: C.border, borderTopWidth: 2 }, tabBarLabelStyle: { fontSize: 10, fontFamily: 'Menlo' } }}>
      {TABS.map(([name, title, icon]) => <Tabs.Screen key={name} name={name} options={{ title, tabBarIcon: ({ color }: { color: unknown }) => <Icon name={icon} size={22} color={color as string} /> }} />)}
    </Tabs>
  );
}
