import Head from '@docusaurus/Head';
import { type ReactNode } from 'react';
// The same file the stylesheet loads, so the build gives both one address.
import jost from '../../../../../packages/fonts/dist/files/jost-latin-wght-normal.woff2';

/**
 * Asks for Jost with the page instead of after the stylesheet, so text is
 * drawn in it sooner and moves less.
 */
export default function Root({ children }: { children: ReactNode }): ReactNode {
  return (
    <>
      <Head>
        <link
          rel="preload"
          href={jost}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </Head>
      {children}
    </>
  );
}
