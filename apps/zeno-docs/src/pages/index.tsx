import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import CodeBlock from '@theme/CodeBlock';
import Layout from '@theme/Layout';
import { type FormEvent, type ReactNode, useState } from 'react';
import { brand } from '../brand';
import { ReleaseStatus } from '../components/ReleaseStatus';
import connect from '../connect.json';
import tokens from '../generated/tokens.json';

const STATEMENT =
  'Zeno is a design system for the elements your browser already has. Tokens, fonts, icons and one stylesheet. No components to install.';

/**
 * The form on the page, part by part. The page shows each part's HTML and
 * draws the form from the same text, so the two cannot differ.
 */
const PARTS = [
  {
    id: 'name',
    html: `<label class="zeno-label" for="name">Name</label>
<input class="zeno-input" id="name"
       name="name" autocomplete="name" required>`,
  },
  {
    id: 'visit',
    html: `<label class="zeno-label" for="visit">Visit</label>
<select class="zeno-select" id="visit" name="visit">
  <option>First visit</option>
  <option>Follow-up</option>
</select>`,
  },
  {
    id: 'remind',
    html: `<label class="zeno-choice">
  <input class="zeno-switch" type="checkbox"
         role="switch" name="remind" checked>
  Remind me the day before
</label>`,
  },
  {
    id: 'book',
    html: `<button class="zeno-button">Book the visit</button>`,
  },
];

/** The HTML beside the form it makes. CSS marks the lines of the part in use. */
function WriteAndGet(): ReactNode {
  const [sent, setSent] = useState('');

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const data = new URLSearchParams();
    for (const [name, value] of new FormData(event.currentTarget)) {
      data.append(name, String(value));
    }
    setSent(`The form would send ${data.toString()}`);
  };

  return (
    <section className="home__row home__make" aria-labelledby="you-write">
      <h2 id="you-write">
        You write this.
        <br />
        Your visitors get that.
      </h2>
      {/* A keyboard can scroll the code when it is wider than the screen. */}
      <pre className="home__code" tabIndex={0} aria-label="The form's HTML">
        {PARTS.map(({ id, html }) => (
          <code key={id} data-part={id}>
            {html}
          </code>
        ))}
      </pre>
      <form className="home__form" onSubmit={submit}>
        {PARTS.map(({ id, html }) => (
          <div
            key={id}
            data-part={id}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ))}
        <output aria-live="polite">
          {sent || 'A demonstration. Nothing is sent.'}
        </output>
      </form>
    </section>
  );
}

export default function Home(): ReactNode {
  const [{ label, code }] = connect.clients;
  const tokenCount = tokens.base.length + tokens.theme.length;
  const light = useBaseUrl(brand.faceLight);
  const dark = useBaseUrl(brand.faceDark);

  return (
    <Layout
      title="Loyal to HTML, a design system for native elements"
      description={STATEMENT}
    >
      <main className="home">
        <h1>Loyal to HTML.</h1>
        <div className="home__row home__open">
          {/* One is shown, by theme. A lazy picture that is not shown is not
              fetched. */}
          <div className="home__zeno">
            {[light, dark].map(src => (
              <img
                key={src}
                src={src}
                alt="Zeno, a small dark Yorkie mix with a pale beard, his head tilted, looking at you"
                width={1360}
                height={1039}
                loading="lazy"
                fetchPriority="high"
              />
            ))}
          </div>
          <div className="home__intro">
            <div>
              <p>{STATEMENT}</p>
              <p>
                <Link to="/get-started">Get started</Link>
              </p>
            </div>
            <div className="home__connect">
              <h2>Teach it to your AI tool</h2>
              <CodeBlock language="text">{code}</CodeBlock>
              <p>
                That is for {label}.{' '}
                <Link to="/connect">Other tools, and what it does</Link>
              </p>
            </div>
          </div>
        </div>

        <WriteAndGet />

        <section className="home__row home__facts" aria-labelledby="count-on">
          <h2 id="count-on">What you can count on.</h2>
          <div>
            <h3>Your rules win</h3>
            <p>
              Buttons, form controls, cards, tables, menus and dialogs, by
              class, in about 10 kB. They sit in one cascade layer, under your
              own CSS. <Link to="/styles">See the parts</Link>
            </p>
          </div>
          <div>
            <h3>Every page stays alike</h3>
            <p>
              {tokenCount} tokens for colour, type, spacing and motion, in a
              light and a dark theme. <Link to="/tokens">See the tokens</Link>
            </p>
          </div>
          <div>
            <h3>You hear what was not tested</h3>
            <p>
              axe-core checks every part in both themes, in three browsers. No
              screen reader testing has been done, and no conformance to any
              standard is claimed.{' '}
              <Link to="/accessibility">Read the statement</Link>
            </p>
          </div>
        </section>
        <ReleaseStatus />
      </main>
    </Layout>
  );
}
