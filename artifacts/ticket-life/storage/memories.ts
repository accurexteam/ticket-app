import AsyncStorage from '@react-native-async-storage/async-storage';
import { Memory } from '@/types';

const STORAGE_KEY = '@ticket_life_memories';

export async function loadMemories(): Promise<Memory[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Memory[];
  } catch {
    return [];
  }
}

export async function saveMemories(memories: Memory[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
}

export async function createMemory(memory: Memory): Promise<void> {
  const existing = await loadMemories();
  await saveMemories([memory, ...existing]);
}

export async function updateMemory(updated: Memory): Promise<void> {
  const existing = await loadMemories();
  const next = existing.map((m) => (m.id === updated.id ? updated : m));
  await saveMemories(next);
}

export async function deleteMemory(id: string): Promise<void> {
  const existing = await loadMemories();
  await saveMemories(existing.filter((m) => m.id !== id));
}

export function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}
