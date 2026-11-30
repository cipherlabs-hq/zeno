import { describe, expect, it } from 'vitest';
import { holesFor, perforatedPath, wavePath } from './postal-geometry.js';

const arcs = (d: string) => d.match(/a[\d.,-]+ 0 0 0/g) ?? [];

describe('holesFor', () => {
  it('spaces holes about three radii apart', () => {
    expect(holesFor(300, 6)).toBe(16);
    expect(holesFor(380, 6)).toBe(20);
  });

  it('always leaves at least one hole', () => {
    expect(holesFor(4, 6)).toBe(1);
  });
});

describe('perforatedPath', () => {
  it('bites one hole per cell on every edge and closes the shape', () => {
    const d = perforatedPath({
      width: 100,
      height: 60,
      radius: 4,
      across: 5,
      down: 3,
    });
    expect(d.startsWith('M0,0 ')).toBe(true);
    expect(d.endsWith(' Z')).toBe(true);
    expect(arcs(d)).toHaveLength(2 * 5 + 2 * 3);
  });

  it('centres each hole in its cell', () => {
    // Cells 20 wide, holes 8 wide: the first hole starts 6 in.
    const d = perforatedPath({
      width: 100,
      height: 60,
      radius: 4,
      across: 5,
      down: 3,
    });
    expect(d).toContain('L6,0 a4,4 0 0 0 8,0');
    expect(d).toContain('L26,0 a4,4 0 0 0 8,0');
  });

  it('picks the hole counts from the size by default', () => {
    const d = perforatedPath({ width: 300, height: 380, radius: 6 });
    expect(arcs(d)).toHaveLength(2 * 16 + 2 * 20);
  });

  it('takes separate x and y radii for a stretched 0–1 mask', () => {
    const d = perforatedPath({
      width: 1,
      height: 1,
      radius: 0.02,
      radiusY: 0.016,
      across: 2,
      down: 2,
    });
    expect(d).toContain('a0.02,0.016 0 0 0 0.04,0');
    expect(d).toContain('a0.02,0.016 0 0 0 0,0.032');
  });
});

describe('wavePath', () => {
  it('draws one curve and reflects it for each further crest', () => {
    expect(wavePath(138, 52, 24, 7, 5)).toBe(
      'M138,52 q12,-7 24,0 t24,0 t24,0 t24,0 t24,0'
    );
  });

  it('draws a single crest without a tail', () => {
    expect(wavePath(0, 0, 10, 2, 1)).toBe('M0,0 q5,-2 10,0');
  });
});
