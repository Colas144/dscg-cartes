import { describe, expect, it } from 'vitest';
import { placeBubble } from './gesture.ts';

describe('placeBubble', () => {
  it('centres the bubble above the finger', () => {
    expect(placeBubble(200, 400, 160, 44, 390, 844)).toEqual({ left: 120, top: 322 });
  });
  it('keeps it inside the screen on the sides', () => {
    expect(placeBubble(10, 400, 160, 44, 390, 844).left).toBe(12);
    expect(placeBubble(385, 400, 160, 44, 390, 844).left).toBe(390 - 160 - 12);
  });
  it('goes below the finger near the top of the screen', () => {
    expect(placeBubble(200, 40, 160, 44, 390, 844).top).toBe(40 + 56 - 22);
  });
});
