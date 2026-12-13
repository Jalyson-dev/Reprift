import { File, Paths } from 'expo-file-system';

// Guardamos só o nome do arquivo: o caminho da pasta do app muda quando o iOS o atualiza.
export async function savePhoto(source: string, id: string): Promise<string> {
  const name = `progresso-${id}.jpg`;
  await new File(source).copy(new File(Paths.document, name));
  return name;
}
export const photoUri = (name: string) => new File(Paths.document, name).uri;
export function deletePhoto(name: string) {
  const f = new File(Paths.document, name);
  if (f.exists) f.delete();
}
