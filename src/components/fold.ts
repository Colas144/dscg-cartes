// Folding lists (subjects, chapters): one item unfolded at a time. Remembered while going into a page
// and back (a chapter, a theme), but every list folds again when the tab bar switches tabs.
import { useState } from 'react';

/** One item unfolded at a time: opening one folds the others, touching the open one folds it. */
export function toggleOpen(open: readonly string[], key: string): string[] {
  return open.includes(key) ? [] : [key];
}

const PREFIX = 'dscg-fold:';

function read(storageKey: string): string[] {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(PREFIX + storageKey) ?? '[]');
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function save(storageKey: string, open: string[]): void {
  try {
    sessionStorage.setItem(PREFIX + storageKey, JSON.stringify(open));
  } catch {
    // Storage blocked: the lists just start folded next time.
  }
}

/** Folds every list: called when the tab bar switches tabs. */
export function resetFolds(): void {
  try {
    for (const key of Object.keys(sessionStorage)) if (key.startsWith(PREFIX)) sessionStorage.removeItem(key);
  } catch {
    // Storage blocked: nothing was remembered.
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
