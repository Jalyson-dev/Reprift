import React, { useEffect } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useApp } from '../src/ui/store';
import { Logo } from '../src/ui/Sprite';
import { T } from '../src/ui/components';
import { C } from '../src/ui/theme';

export default function Splash() {
  const { state } = useApp();
  useEffect(() => {
    const id = setTimeout(() => {
      router.replace(!state.user ? '/cadastro' : !state.loggedIn ? '/login' : !state.appearance ? '/criar' : '/inicio');
    }, 1200);
    return () => clearTimeout(id);
  }, []);
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 }}>
      <Logo size={168} />
      <T b s={40} c={C.text}>RepRift</T>
      <T s={12} c={C.neon} center>Your Real Workout. Your RPG Evolution.</T>
    </View>
  );
}
