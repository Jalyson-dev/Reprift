// Tipos mínimos para checar o código do app sem as dependências instaladas (só neste ambiente).
declare namespace JSX { interface IntrinsicElements { [k: string]: any } interface IntrinsicAttributes { key?: any } interface ElementChildrenAttribute { children: {} } interface Element {} }
declare module 'react' {
  export type ReactNode = any;
  export type SetState<T> = (v: T | ((p: T) => T)) => void;
  export function useState<T>(v: T | (() => T)): [T, SetState<T>];
  export function useState<T = undefined>(): [T | undefined, SetState<T | undefined>];
  export function useEffect(f: () => any, d?: any[]): void;
  export function useMemo<T>(f: () => T, d: any[]): T;
  export function useCallback<T extends (...a: any[]) => any>(f: T, d: any[]): T;
  export function useRef<T>(v: T): { current: T };
  export function useContext<T>(c: Context<T>): T;
  export interface Context<T> { Provider: (p: { value: T; children?: any }) => any }
  export function createContext<T>(v: T): Context<T>;
  const React: any; export default React;
}
declare module 'react/jsx-runtime' { export const jsx: any, jsxs: any, Fragment: any; }
declare module 'react-native' {
  export const View: (p: any) => any, Text: (p: any) => any, ScrollView: (p: any) => any, KeyboardAvoidingView: (p: any) => any, Image: (p: any) => any, Switch: (p: any) => any;
  export const Pressable: (p: { style?: any | ((s: { pressed: boolean }) => any); onPress?: () => void; disabled?: boolean; children?: any; hitSlop?: number; accessibilityRole?: string; accessibilityLabel?: string; accessibilityState?: any }) => any;
  export interface TextInputProps { value?: string; placeholder?: string; multiline?: boolean; autoFocus?: boolean; secureTextEntry?: boolean; autoCapitalize?: string; keyboardType?: string; onChangeText?: (t: string) => void; onSubmitEditing?: () => void; placeholderTextColor?: string; style?: any; accessibilityLabel?: string }
  export const TextInput: (p: TextInputProps) => any;
  export const Alert: any, Platform: any, StyleSheet: { create<T>(s: T): T }, PixelRatio: { get(): number }, Share: { share(o: { message: string }): Promise<unknown> };
  export const AppState: { addEventListener(e: 'change', f: (s: string) => void): { remove(): void } };
}
declare module 'react-native-svg' { const Svg: (p: any) => any; export default Svg; export const Path: (p: any) => any; }
declare module 'react-native-safe-area-context' { export const SafeAreaProvider: (p: any) => any; export function useSafeAreaInsets(): { top: number; bottom: number }; }
declare module 'expo-router' {
  export type Href = string;
  export const router: { push(p: Href): void; replace(p: Href): void; back(): void; canGoBack(): boolean; navigate(p: Href): void; dismissTo(p: Href): void };
  export const Stack: (p: any) => any, Tabs: ((p: any) => any) & { Screen: (p: any) => any };
  export function useLocalSearchParams<T>(): T;
  export function useFocusEffect(f: () => void | (() => void)): void;
}
declare module 'expo-status-bar' { export const StatusBar: (p: any) => any; }
declare module 'expo-secure-store' { export function getItemAsync(k: string): Promise<string | null>; export function setItemAsync(k: string, v: string): Promise<void>; export function deleteItemAsync(k: string): Promise<void>; }
declare module 'expo-image-picker' { export function launchImageLibraryAsync(o: any): Promise<{ canceled: boolean; assets: { uri: string }[] }>; }
declare module 'expo-file-system' { export class File { constructor(...p: any[]); uri: string; exists: boolean; copy(to: File): Promise<void> | void; delete(): void } export const Paths: { document: any }; }
declare module 'expo-sqlite' { export function openDatabaseAsync(n: string): Promise<{ execAsync(q: string): Promise<void>; runAsync(q: string, p: any[]): Promise<any>; getAllAsync(q: string, p: any[]): Promise<any[]>; withTransactionAsync(f: () => Promise<void>): Promise<void> }>; }
declare namespace React { type ReactNode = any; }
