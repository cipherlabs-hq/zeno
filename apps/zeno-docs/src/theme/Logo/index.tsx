import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import type { Props } from '@theme/Logo';
import { type ReactNode } from 'react';
import { brand } from '../../brand';

/**
 * The brand link in the navigation bar: the logo beside the word "Zeno". The
 * word is text, in the site's type, so it takes the text colour.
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
          className="site-mark"
          src={useBaseUrl(brand.logo)}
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
