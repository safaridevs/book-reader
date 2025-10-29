import * as FileSystem from 'expo-file-system';

const LIBRARY_FILE = `${FileSystem.documentDirectory}library.json`;
const SETTINGS_FILE = `${FileSystem.documentDirectory}settings.json`;

export type LibraryItem = {
  id: string;
  imageUri: string | null;
  text: string;
  createdAt: number;
};

export type ReaderSettings = {
  rate: number;
  pitch: number;
  language: string;
};

const DEFAULT_SETTINGS: ReaderSettings = {
  rate: 0.9,
  pitch: 1.0,
  language: 'en-US',
};

async function readJson<T>(fileUri: string, fallback: T): Promise<T> {
  try {
    const info = await FileSystem.getInfoAsync(fileUri);
    if (!info.exists) return fallback;
    const content = await FileSystem.readAsStringAsync(fileUri);
    return JSON.parse(content) as T;
  } catch {
    return fallback;
  }
}

async function writeJson<T>(fileUri: string, data: T): Promise<void> {
  const dir = FileSystem.documentDirectory ?? '';
  await FileSystem.makeDirectoryAsync(dir, { intermediates: true }).catch(() => {});
  await FileSystem.writeAsStringAsync(fileUri, JSON.stringify(data));
}

export async function loadLibrary(): Promise<LibraryItem[]> {
  return readJson<LibraryItem[]>(LIBRARY_FILE, []);
}

export async function saveToLibrary(item: LibraryItem): Promise<void> {
  const items = await loadLibrary();
  items.unshift(item);
  await writeJson(LIBRARY_FILE, items);
}

export async function deleteFromLibrary(id: string): Promise<void> {
  const items = await loadLibrary();
  const next = items.filter((i) => i.id !== id);
  await writeJson(LIBRARY_FILE, next);
}

export async function loadSettings(): Promise<ReaderSettings> {
  return readJson<ReaderSettings>(SETTINGS_FILE, DEFAULT_SETTINGS);
}

export async function saveSettings(settings: ReaderSettings): Promise<void> {
  await writeJson(SETTINGS_FILE, settings);
}

