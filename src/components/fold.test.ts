import { describe, expect, it } from 'vitest';
import { toggleOpen } from './fold.ts';

describe('toggleOpen', () => {
  it('opens a closed item', () => {
    expect(toggleOpen([], 'UE1')).toEqual(['UE1']);
  });

  it('folds the open item when another one is opened', () => {
    expect(toggleOpen(['UE1'], 'UE4')).toEqual(['UE4']);
  });

  it('folds the open item when it is touched again', () => {
    expect(toggleOpen(['UE1'], 'UE1')).toEqual([]);
  });
});
