import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StateStorage } from 'zustand/middleware';

import { STORAGE_LEGACY } from '@/lib/brand';

const memory = new Map<string, string>();

async function read(name: string): Promise<string | null> {
  try {
    const value = await AsyncStorage.getItem(name);
    if (value != null) return value;
  } catch {
    const cached = memory.get(name);
    if (cached != null) return cached;
  }
  for (const legacy of STORAGE_LEGACY[name] ?? []) {
    try {
      const old = await AsyncStorage.getItem(legacy);
      if (old != null) {
        await AsyncStorage.setItem(name, old);
        memory.set(name, old);
        return old;
      }
    } catch {
      const cached = memory.get(legacy);
      if (cached != null) {
        memory.set(name, cached);
        return cached;
      }
    }
  }
  return memory.get(name) ?? null;
}

/** Storage sûr : AsyncStorage si le module natif est dispo, sinon mémoire. */
export const safeStorage: StateStorage = {
  getItem: async (name) => read(name),
  setItem: async (name, value) => {
    try {
      await AsyncStorage.setItem(name, value);
      memory.set(name, value);
    } catch {
      memory.set(name, value);
    }
  },
  removeItem: async (name) => {
    try {
      await AsyncStorage.removeItem(name);
    } catch {
      // ignore
    }
    memory.delete(name);
  },
};
