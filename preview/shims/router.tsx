import React, { useEffect, useSyncExternalStore } from 'react';
import { routes, tabsLayout } from '../routes';

let stack: string[] = ['/'];
const subs = new Set<() => void>();
const emit = () => subs.forEach(f => f());
export const router = {
  push: (p: string) => { stack = [...stack, p]; emit(); },
  replace: (p: string) => { stack = [...stack.slice(0, -1), p]; emit(); },
  back: () => { if (stack.length > 1) stack = stack.slice(0, -1); emit(); },
  canGoBack: () => stack.length > 1,
  navigate: (p: string) => router.push(p),
  dismissTo: (p: string) => { const i = stack.lastIndexOf(p); stack = i >= 0 ? stack.slice(0, i + 1) : [p]; emit(); },
};
const useUrl = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, () => stack[stack.length - 1]);
export const useLocalSearchParams = <T,>() => Object.fromEntries(new URLSearchParams(useUrl().split('?')[1] ?? '')) as T;
export const useFocusEffect = (f: () => void | (() => void)) => useEffect(f, [f]);

const TabsContext = React.createContext<string>('');
export function Stack() {
  const url = useUrl(), path = url.split('?')[0];
  const Page = routes[path];
  if (!Page) return <div>Rota inexistente: {path}</div>;
  const inTabs = ['/inicio', '/treino', '/personagem', '/loja', '/perfil'].includes(path);
  const Layout = tabsLayout;
  return (
    <div data-route={path} style={{ flex: '1 1 0%', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      {inTabs ? <TabsContext.Provider value={path}><div style={{ flex: '1 1 0%', minHeight: 0, display: 'flex', flexDirection: 'column' }}><Page key={url} /></div><Layout /></TabsContext.Provider> : <Page key={url} />}
    </div>
  );
}
export function Tabs({ children, screenOptions: o }: any) {
  const path = React.useContext(TabsContext);
  return (
    <nav style={{ display: 'flex', background: o.tabBarStyle.backgroundColor, borderTop: `2px solid ${o.tabBarStyle.borderTopColor}`, padding: '6px 0 10px' }}>
      {React.Children.map(children, (c: any) => {
        const on = path === '/' + c.props.name, color = on ? o.tabBarActiveTintColor : o.tabBarInactiveTintColor;
        return (
          <button role="tab" aria-selected={on} aria-label={c.props.options.title} onClick={() => router.replace('/' + c.props.name)}
            style={{ flex: 1, background: 'none', border: 0, color, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, cursor: 'pointer', font: '10px Menlo, monospace' }}>
            {c.props.options.tabBarIcon({ color })}{c.props.options.title}
          </button>
        );
      })}
    </nav>
  );
}
Tabs.Screen = (_: any) => null;
