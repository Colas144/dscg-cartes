import { describe, expect, it } from 'vitest';
import { mixHex } from './statusTint.ts';

describe('mixHex', () => {
  it('keeps the base at 0 and reaches the top color at 1', () => {
    expect(mixHex('#f4f6fa', '#172033', 0)).toBe('#f4f6fa');
    expect(mixHex('#f4f6fa', '#172033', 1)).toBe('#172033');
  });

  it('dims the light background like the sheet backdrop (22 % of ink)', () => {
    expect(mixHex('#f4f6fa', '#172033', 0.22)).toBe('#c3c7ce');
  });
});
