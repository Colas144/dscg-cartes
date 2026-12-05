// Folding lists (subjects, chapters): one item unfolded at a time, remembered for the visit so that
// coming back from a page finds the lists as they were left.
import { useState } from 'react';

/** One item unfolded at a time: opening one folds the others, touching the open one folds it. */
export function toggleOpen(open: readonly string[], key: string): string[] {
  return open.includes(key) ? [] : [key];
}

function read(storageKey: string): string[] {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function save(storageKey: string, open: string[]): void {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(open));
  } catch {
    // Storage blocked: the lists just start folded next time.
  }
}

/** Which item of a folding list is unfolded, and how to toggle one. */
export function useFold(storageKey: string): { isOpen: (key: string) => boolean; toggle: (key: string) => void } {
  const [open, setOpen] = useState(() => read(storageKey));
  return {
    isOpen: (key) => open.includes(key),
    toggle: (key) => {
      const next = toggleOpen(open, key);
      setOpen(next);
      save(storageKey, next);
    },
  };
}
