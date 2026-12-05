import CodeBlock from '@theme/CodeBlock';
import { type ReactNode, useEffect, useRef } from 'react';

/** Displays that sit in a line. Anything else starts a new row. */
const IN_LINE = /^(inline|contents|none)/;

/**
 * The markup of one example, drawn by the stylesheet. `run`, when there is
 * one, is called with the preview once it is on the page.
 */
function Preview({
  html,
  run,
}: {
  html: string;
  run?: (root: Element) => void;
}): ReactNode {
  const preview = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = preview.current;
    if (!root) return undefined;
    run?.(root);
    // Blocks that follow something would touch it.
    const frame = requestAnimationFrame(() => {
      for (const child of root.children) {
        if (
          child.previousElementSibling &&
          !IN_LINE.test(getComputedStyle(child).display) &&
          child.getBoundingClientRect().height > 0
        ) {
          child.classList.add('example__stacked');
        }
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      // Fresh nodes, so listeners from this run are gone.
      root.innerHTML = html;
    };
  }, [html, run]);

  return (
    <div
      ref={preview}
      className="example__preview"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * A live preview with its markup. `run`, when given, is called with the
 * preview once it is on the page, to add what markup cannot say (the site's
 * content security policy allows no inline event handlers).
 */
export function Live({
  html,
  run,
}: {
  html: string;
  run?: (root: Element) => void;
}): ReactNode {
  const markup = html.trim();
  return (
    <div className="example">
      <Preview html={markup} run={run} />
      <CodeBlock language="html">{markup}</CodeBlock>
    </div>
  );
}
