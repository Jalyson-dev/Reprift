// Simulação mínima do React Native no navegador, só para conferir telas e fluxos sem iPhone.
import React, { useState } from 'react';

const flat = (s: any): any => Array.isArray(s) ? Object.assign({}, ...s.map(flat)) : s || {};
function css(style: any) {
  const s = { ...flat(style) };
  const two = (v: string, a: string, b: string) => { if (s[v] !== undefined) { s[a] ??= s[v]; s[b] ??= s[v]; delete s[v]; } };
  two('paddingHorizontal', 'paddingLeft', 'paddingRight'); two('paddingVertical', 'paddingTop', 'paddingBottom');
  two('marginHorizontal', 'marginLeft', 'marginRight'); two('marginVertical', 'marginTop', 'marginBottom');
  if (s.borderWidth || s.borderTopWidth || s.borderBottomWidth) s.borderStyle = 'solid';
  if (typeof s.lineHeight === 'number') s.lineHeight += 'px';
  if (s.flex === 1) s.flex = '1 1 0%';
  return s;
}
const base: React.CSSProperties = { display: 'flex', flexDirection: 'column', boxSizing: 'border-box', minWidth: 0, minHeight: 0, borderWidth: 0, borderStyle: 'solid', position: 'relative', flexShrink: 0 };
const aria = (p: any) => ({ role: p.accessibilityRole, 'aria-label': p.accessibilityLabel, 'aria-checked': p.accessibilityState?.checked, 'aria-selected': p.accessibilityState?.selected });

export const View = (p: any) => <div {...aria(p)} style={{ ...base, ...css(p.style) }}>{p.children}</div>;
export const Text = (p: any) => <span style={{ display: 'block', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', ...css(p.style) }}>{p.children}</span>;
export function Pressable(p: any) {
  const [pressed, set] = useState(false);
  const style = typeof p.style === 'function' ? p.style({ pressed }) : p.style;
  return (
    <div {...aria(p)} role={p.accessibilityRole ?? 'button'} aria-disabled={p.disabled || undefined}
      onClick={e => { e.stopPropagation(); if (!p.disabled) p.onPress?.(); }} onPointerDown={() => set(true)} onPointerUp={() => set(false)} onPointerLeave={() => set(false)}
      style={{ ...base, cursor: p.disabled ? 'default' : 'pointer', userSelect: 'none', ...css(style) }}>{p.children}</div>
  );
}
export const ScrollView = (p: any) => <div data-scroll style={{ ...base, flexShrink: 1, overflowY: 'auto', ...css(p.style) }}><div style={{ ...base, ...css(p.contentContainerStyle) }}>{p.children}</div></div>;
export const KeyboardAvoidingView = View;
export function TextInput(p: any) {
  const props = {
    value: p.value ?? '', placeholder: p.placeholder, 'aria-label': p.accessibilityLabel, autoFocus: p.autoFocus,
    onChange: (e: any) => p.onChangeText?.(e.target.value), onKeyDown: (e: any) => { if (e.key === 'Enter' && !p.multiline) p.onSubmitEditing?.(); },
    style: { boxSizing: 'border-box' as const, width: '100%', borderStyle: 'solid', ...css(p.style) },
  };
  return p.multiline ? <textarea {...props} /> : <input {...props} type={p.secureTextEntry ? 'password' : 'text'} />;
}
export const Switch = (p: any) => <input type="checkbox" role="switch" aria-label={p.accessibilityLabel} checked={p.value} onChange={e => p.onValueChange(e.target.checked)} />;
export const Image = (p: any) => <img src={p.source?.uri} style={{ objectFit: 'cover', ...css(p.style) }} />;
export const StyleSheet = { create: <T,>(s: T) => s };
export const Platform = { OS: 'web' };
export const PixelRatio = { get: () => window.devicePixelRatio || 1 };
export const AppState = { addEventListener: () => ({ remove() {} }) };
export const Alert = {
  alert(title: string, message?: string, buttons?: { text: string; style?: string; onPress?: () => void }[]) {
    const box = document.createElement('div');
    box.setAttribute('role', 'dialog');
    box.style.cssText = 'position:fixed;inset:0;background:#000b;display:flex;align-items:center;justify-content:center;z-index:9';
    const card = document.createElement('div');
    card.style.cssText = 'background:#1c1730;border:2px solid #8d6cc0;border-radius:10px;padding:16px;max-width:300px;text-align:center';
    card.textContent = `${title} ${message ?? ''}`;
    const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;justify-content:center;margin-top:14px';
    for (const b of buttons ?? [{ text: 'OK' }]) {
      const el = document.createElement('button'); el.textContent = b.text;
      el.style.cssText = 'background:#5b21b6;color:#fff;border:2px solid #b266ff;border-radius:8px;padding:8px 14px';
      el.onclick = () => { box.remove(); b.onPress?.(); };
      row.appendChild(el);
    }
    card.appendChild(row); box.appendChild(card); document.body.appendChild(box);
  },
};
export const Share = { async share({ message }: { message: string }) { (window as any).__shared = message; } };
