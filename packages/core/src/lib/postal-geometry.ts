/**
 * Path builders for the postal elements: the perforated edge of a stamp and
 * the wavy cancel lines of a postmark. Pure functions, so zeno-stamp-frame,
 * zeno-postmark and zeno-cancel-lines draw the same shapes, and a theme can
 * draw its own stamp artwork with them.
 */

export interface PerforatedRect {
  x?: number;
  y?: number;
  width: number;
  height: number;
  /** Radius of each perforation hole. */
  radius: number;
  /** Vertical radius, for a path that is stretched unevenly (a 0–1 mask). */
  radiusY?: number;
  /** Holes along the top and bottom edges. Default: about one per three radii. */
  across?: number;
  /** Holes along the left and right edges. */
  down?: number;
}

/** How many holes fit along an edge: about one every three radii. */
export const holesFor = (length: number, radius: number): number =>
  Math.max(1, Math.round(length / (radius * 3.125)));

/**
 * A rectangle whose edges are bitten by semicircular holes, drawn clockwise
 * from the top-left corner. Each edge is split into equal cells with one
 * hole centred in each.
 */
export function perforatedPath({
  x = 0,
  y = 0,
  width,
  height,
  radius,
  radiusY = radius,
  across = holesFor(width, radius),
  down = holesFor(height, radiusY),
}: PerforatedRect): string {
  const d = radius * 2;
  const dy = radiusY * 2;
  const pitchX = width / across;
  const pitchY = height / down;
  const gapX = (pitchX - d) / 2;
  const gapY = (pitchY - dy) / 2;
  const r = `${n(radius)},${n(radiusY)} 0 0 0`;
  const parts: string[] = [`M${n(x)},${n(y)}`];

  for (let i = 0; i < across; i++) {
    parts.push(`L${n(x + i * pitchX + gapX)},${n(y)} a${r} ${n(d)},0`);
  }
  parts.push(`L${n(x + width)},${n(y)}`);
  for (let i = 0; i < down; i++) {
    parts.push(`L${n(x + width)},${n(y + i * pitchY + gapY)} a${r} 0,${n(dy)}`);
  }
  parts.push(`L${n(x + width)},${n(y + height)}`);
  for (let i = 0; i < across; i++) {
    parts.push(
      `L${n(x + width - i * pitchX - gapX)},${n(y + height)} a${r} ${n(-d)},0`
    );
  }
  parts.push(`L${n(x)},${n(y + height)}`);
  for (let i = 0; i < down; i++) {
    parts.push(
      `L${n(x)},${n(y + height - i * pitchY - gapY)} a${r} 0,${n(-dy)}`
    );
  }
  parts.push('Z');
  return parts.join(' ');
}

/**
 * A horizontal wave of `waves` crests, each `wavelength` long, starting at
 * (x, y). The first crest is a quadratic curve and the rest reflect it, so
 * the line stays smooth.
 */
export function wavePath(
  x: number,
  y: number,
  wavelength: number,
  amplitude: number,
  waves: number
): string {
  const half = wavelength / 2;
  const tail = Array.from(
    { length: Math.max(0, waves - 1) },
    () => `t${n(wavelength)},0`
  ).join(' ');
  return `M${n(x)},${n(y)} q${n(half)},${n(-amplitude)} ${n(wavelength)},0${tail ? ` ${tail}` : ''}`;
}

/** Short numbers in path data: at most four decimals, enough for a 0–1 mask. */
function n(value: number): string {
  return String(Math.round(value * 10000) / 10000);
}
