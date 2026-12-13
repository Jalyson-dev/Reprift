export const SafeAreaProvider = ({ children }: any) => children;
export const useSafeAreaInsets = () => ({ top: 8, bottom: 8, left: 0, right: 0 });
export const StatusBar = () => null;
const safe = <T,>(f: () => T, d: T) => { try { return f(); } catch { return d; } };
export const getItemAsync = async (k: string) => safe(() => localStorage.getItem(k), null);
export const setItemAsync = async (k: string, v: string) => { safe(() => localStorage.setItem(k, v), undefined); };
export const deleteItemAsync = async (k: string) => { safe(() => localStorage.removeItem(k), undefined); };
export const launchImageLibraryAsync = async () => ({ canceled: true as const, assets: [] as { uri: string }[] });
export class File { uri = ''; exists = false; constructor(..._: unknown[]) {} async copy() {} delete() {} }
export const Paths = { document: '' };
