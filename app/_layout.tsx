import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from '../src/ui/store';
import { T } from '../src/ui/components';
import { C } from '../src/ui/theme';

function Root() {
  const { ready, error } = useApp();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {error ? <View style={{ paddingTop: 50, padding: 12, backgroundColor: '#4a1626' }}><T s={12}>{error}</T></View> : null}
      {ready ? <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }} /> : null}
    </View>
  );
}

export default function Layout() {
  return (
    <SafeAreaProvider>
      <AppProvider><StatusBar style="light" /><Root /></AppProvider>
    </SafeAreaProvider>
  );
}
