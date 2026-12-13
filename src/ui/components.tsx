import React from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { C, FONT } from './theme';

export function Screen({ title, children, back = true, footer }: { title?: string; children: React.ReactNode; back?: boolean; footer?: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: insets.top + 6, paddingHorizontal: 14, paddingBottom: 6, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        {back && <Pressable accessibilityRole="button" accessibilityLabel="Voltar" hitSlop={12} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}><T s={22} c={C.neon}>‹</T></Pressable>}
        {title ? <T s={17} b c={C.text}>{title.toUpperCase()}</T> : null}
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 14, paddingTop: 4, paddingBottom: footer ? 14 : insets.bottom + 28, gap: 12 }} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      {footer ? <View style={{ padding: 14, paddingBottom: insets.bottom + 10, borderTopWidth: 2, borderColor: C.borderDim }}>{footer}</View> : null}
    </KeyboardAvoidingView>
  );
}

export function T({ children, s = 14, c = C.text, b, center, style }: { children: React.ReactNode; s?: number; c?: string; b?: boolean; center?: boolean; style?: object }) {
  return <Text style={[FONT, { fontSize: s, color: c, fontWeight: b ? '700' : '400', textAlign: center ? 'center' : 'left' }, style]}>{children}</Text>;
}

export function Panel({ title, children, color }: { title?: string; children: React.ReactNode; color?: string }) {
  return (
    <View style={[st.panel, color ? { borderColor: color } : null]}>
      {title ? <View style={st.head}><T b s={13} c={C.text}>{title.toUpperCase()}</T></View> : null}
      <View style={{ gap: 8 }}>{children}</View>
    </View>
  );
}

export function Btn({ label, onPress, kind = 'primary', disabled, small }: { label: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'danger'; disabled?: boolean; small?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress}
      style={({ pressed }: { pressed: boolean }) => [st.btn, kind === 'ghost' && { backgroundColor: C.panel2 }, kind === 'danger' && { backgroundColor: '#4a1626', borderColor: C.red },
        small && { paddingVertical: 7, paddingHorizontal: 10, borderBottomWidth: 3 }, (pressed || disabled) && { opacity: disabled ? 0.4 : 0.7 }]}>
      <T b s={small ? 12 : 15} center>{label}</T>
    </Pressable>
  );
}

export function Chips<V extends string>({ options, value, onChange, labels }: { options: readonly V[]; value: V | null; onChange: (v: V) => void; labels?: Partial<Record<V, string>> }) {
  return (
    <View style={st.wrap}>
      {options.map(o => (
        <Pressable key={o} accessibilityRole="button" accessibilityState={{ selected: o === value }} onPress={() => onChange(o)} style={[st.chip, o === value && st.chipOn]}>
          <T s={12}>{labels?.[o] ?? o}</T>
        </Pressable>
      ))}
    </View>
  );
}

export function Swatches({ colors, value, onChange }: { colors: string[]; value: string; onChange: (c: string) => void }) {
  return (
    <View style={st.wrap}>
      {colors.map(c => <Pressable key={c} accessibilityLabel={`Cor ${c}`} onPress={() => onChange(c)} style={{ width: 34, height: 34, borderRadius: 8, backgroundColor: c, borderWidth: c === value ? 3 : 2, borderColor: c === value ? C.text : C.black }} />)}
    </View>
  );
}

export function Field({ label, ...props }: TextInputProps & { label?: string }) {
  return (
    <View style={{ flex: props.multiline ? undefined : 1, minWidth: 72, gap: 3 }}>
      {label ? <T s={11} c={C.dim}>{label}</T> : null}
      <TextInput accessibilityLabel={label ?? props.placeholder} placeholderTextColor="#6f6888" {...props} style={[st.input, props.multiline && { minHeight: 130, textAlignVertical: 'top' }]} />
    </View>
  );
}

export function Bar({ value, max, color = C.neon }: { value: number; max: number; color?: string }) {
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  return <View style={st.bar}><View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: color }} /></View>;
}

export const Row = ({ children, style }: { children: React.ReactNode; style?: object }) => <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 8 }, style]}>{children}</View>;

export const Stat = ({ label, value, color }: { label: string; value: string | number; color?: string }) => (
  <View style={st.stat}><T b s={18} c={color ?? C.text} center>{value}</T><T s={10} c={C.dim} center>{label}</T></View>
);

export function confirm(title: string, message: string, yes: () => void) {
  Alert.alert(title, message, [{ text: 'Cancelar', style: 'cancel' }, { text: 'Confirmar', style: 'destructive', onPress: yes }]);
}

const st = StyleSheet.create({
  panel: { backgroundColor: C.panel, borderWidth: 2, borderColor: C.border, borderRadius: 10, padding: 12, gap: 8 },
  head: { borderBottomWidth: 2, borderColor: C.borderDim, paddingBottom: 6 },
  btn: { backgroundColor: C.purple, borderWidth: 2, borderBottomWidth: 5, borderColor: C.neon, borderRadius: 8, paddingVertical: 12, paddingHorizontal: 14 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 2, borderColor: C.borderDim, borderRadius: 6, paddingVertical: 7, paddingHorizontal: 10, backgroundColor: C.panel2 },
  chipOn: { borderColor: C.neon, backgroundColor: C.purple },
  input: { backgroundColor: C.black, borderWidth: 2, borderColor: C.borderDim, borderRadius: 6, color: C.text, padding: 9, fontSize: 15, fontFamily: 'Menlo' },
  bar: { height: 14, backgroundColor: C.black, borderWidth: 2, borderColor: C.borderDim, borderRadius: 3, overflow: 'hidden' },
  stat: { flex: 1, backgroundColor: C.panel2, borderRadius: 8, padding: 8, borderWidth: 1, borderColor: C.borderDim },
});
