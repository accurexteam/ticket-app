import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Memory, TicketStyle } from '@/types';
import {
  createMemory,
  deleteMemory,
  generateId,
  loadMemories,
  updateMemory,
} from '@/storage/memories';

interface MemoriesContextValue {
  memories: Memory[];
  loading: boolean;
  addMemory: (data: Omit<Memory, 'id' | 'createdAt'>) => Promise<Memory>;
  editMemory: (updated: Memory) => Promise<void>;
  removeMemory: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const MemoriesContext = createContext<MemoriesContextValue | null>(null);

export function MemoriesProvider({ children }: { children: React.ReactNode }) {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const loaded = await loadMemories();
    setMemories(loaded);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addMemory = useCallback(async (data: Omit<Memory, 'id' | 'createdAt'>) => {
    const memory: Memory = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    await createMemory(memory);
    setMemories((prev) => [memory, ...prev]);
    return memory;
  }, []);

  const editMemory = useCallback(async (updated: Memory) => {
    await updateMemory(updated);
    setMemories((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  }, []);

  const removeMemory = useCallback(async (id: string) => {
    await deleteMemory(id);
    setMemories((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const toggleFavorite = useCallback(async (id: string) => {
    const memory = memories.find((m) => m.id === id);
    if (!memory) return;
    const updated = { ...memory, isFavorite: !memory.isFavorite };
    await updateMemory(updated);
    setMemories((prev) => prev.map((m) => (m.id === id ? updated : m)));
  }, [memories]);

  return (
    <MemoriesContext.Provider value={{ memories, loading, addMemory, editMemory, removeMemory, toggleFavorite, refresh }}>
      {children}
    </MemoriesContext.Provider>
  );
}

export function useMemories() {
  const ctx = useContext(MemoriesContext);
  if (!ctx) throw new Error('useMemories must be used within MemoriesProvider');
  return ctx;
}
