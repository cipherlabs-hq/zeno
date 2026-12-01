/**
 * Reduced motion, as the tokens see it.
 *
 * The token stylesheet follows `prefers-reduced-motion` unless an ancestor
 * sets `data-motion="full"`, and `data-motion="reduce"` forces it. Script that
 * animates (a drag that springs back, a number that rolls) asks here so that
 * it makes the same choice the stylesheet makes for the same element.
 */

/** The closest `data-motion` choice above `node`, across shadow roots. */
function motionChoice(node: Node | null | undefined): string | null {
  let current: Node | null | undefined = node;
  while (current) {
    if (current instanceof Element) {
      const choice = current.getAttribute('data-motion');
      if (choice === 'reduce' || choice === 'full') return choice;
    }
    current =
      current.parentNode ??
      (current instanceof ShadowRoot ? current.host : null);
  }
  return null;
}

/**
 * True when animation for `node` should be reduced to a short crossfade: a
 * `data-motion="reduce"` ancestor, or the system setting when no ancestor
 * sets `data-motion="full"`.
 */
export function prefersReducedMotion(node?: Node | null): boolean {
  const choice = motionChoice(node ?? globalThis.document?.documentElement);
  if (choice) return choice === 'reduce';
  return Boolean(
    globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * A duration token's value for `element`, in milliseconds. Reads the custom
 * property, so the value already reflects reduced motion.
 */
export function motionDuration(
  element: Element,
  token:
    | 'instant'
    | 'xs'
    | 'sm'
    | 'md'
    | 'lg'
    | 'xl'
    | '2xl'
    | 'reduced-duration' = 'md'
): number {
  const name =
    token === 'reduced-duration'
      ? '--zeno-motion-reduced-duration'
      : `--zeno-motion-duration-${token}`;
  // A custom property's computed value has its var() references resolved.
  const value = getComputedStyle(element).getPropertyValue(name).trim();
  const match = /^(\d+(?:\.\d+)?)(ms|s)$/.exec(value);
  if (!match) return 0;
  return Number(match[1]) * (match[2] === 's' ? 1000 : 1);
}
