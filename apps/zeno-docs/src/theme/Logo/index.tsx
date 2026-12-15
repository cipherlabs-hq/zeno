import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import type { Props } from '@theme/Logo';
import { type ReactNode } from 'react';
import { brand } from '../../brand';

/**
 * The brand link in the navigation bar: Zeno's head beside the word "Zeno".
 * The head has a light and a dark file (the dark one's coat is lighter so it
 * stands off the page); CSS shows the one that suits the theme. The word is
 * text, in the site's type, so it takes the text colour.
 */
export default function Logo({
  imageClassName,
  titleClassName: _titleClassName,
  ...rest
}: Props): ReactNode {
  return (
    <Link to={useBaseUrl('/')} {...rest} aria-label={`${brand.name}, home`}>
      <span className={`${imageClassName ?? ''} site-brand`}>
        <img
          className="site-mark site-mark--light"
          src={useBaseUrl(brand.mark)}
          alt=""
          width={32}
          height={32}
        />
        <img
          className="site-mark site-mark--dark"
          src={useBaseUrl(brand.markOnDark)}
          alt=""
          width={32}
          height={32}
        />
        <span className="site-wordmark" aria-hidden="true">
          {brand.name}
        </span>
      </span>
    </Link>
  );
}
