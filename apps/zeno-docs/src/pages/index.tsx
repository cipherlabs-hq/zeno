import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import CodeBlock from '@theme/CodeBlock';
import Layout from '@theme/Layout';
import ThemedImage from '@theme/ThemedImage';
import { type FormEvent, type ReactNode, useState } from 'react';
import { brand } from '../brand';
import { ReleaseStatus } from '../components/ReleaseStatus';
import tokens from '../generated/tokens.json';

const PLANS = [
  { value: 'free', label: 'Free' },
  { value: 'team', label: 'Team' },
  { value: 'company', label: 'Company' },
];

const HEADLINE = 'A design system for native HTML';

const STATEMENT =
  'Open-source design tokens, fonts, icons and one stylesheet that give native HTML a clear, consistent look.';

const FORM_CODE = `<div class="zeno-field">
  <label class="zeno-label" for="email">Email</label>
  <input class="zeno-input" id="email" name="email"
         type="email" autocomplete="email" required>
</div>

<button class="zeno-button">Create account</button>`;

/**
 * A sign-up form made of native controls with Zeno classes. The browser does
 * the validation and the submitting.
 */
function Demo(): ReactNode {
  const [sent, setSent] = useState('');

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSent(
      [...data].map(([name, value]) => `${name}=${String(value)}`).join('&')
    );
  };

  return (
    <form className="home__demo" onSubmit={submit}>
      <div className="zeno-field">
        <label className="zeno-label" htmlFor="home-email" data-required>
          Email
        </label>
        <input
          className="zeno-input"
          id="home-email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </div>
      <div className="zeno-field">
        <label className="zeno-label" htmlFor="home-plan">
          Plan
        </label>
        <select className="zeno-select" id="home-plan" name="plan">
          {PLANS.map(plan => (
            <option key={plan.value} value={plan.value}>
              {plan.label}
            </option>
          ))}
        </select>
      </div>
      <label className="zeno-choice">
        <input className="zeno-checkbox" type="checkbox" name="updates" />
        Send me product updates
      </label>
      <div>
        <button className="zeno-button">Create account</button>
      </div>
      <output aria-live="polite">
        {sent ? `The form would send: ${sent}` : 'Nothing is sent anywhere.'}
      </output>
    </form>
  );
}

export default function Home(): ReactNode {
  const tokenCount = tokens.base.length + tokens.theme.length;

  return (
    <Layout title={HEADLINE} description={STATEMENT}>
      <main className="home">
        <div className="home__hero">
          <div>
            <h1 className="home__title">{HEADLINE}</h1>
            <p className="home__statement">{STATEMENT}</p>
            <ul className="home__actions">
              <li>
                <Link
                  className="home__action home__action--primary"
                  to="/get-started"
                >
                  Get started
                </Link>
              </li>
              <li>
                <Link className="home__action" to="/styles">
                  See the stylesheet
                </Link>
              </li>
            </ul>
            <ReleaseStatus />
          </div>
          <Demo />
        </div>

        <section className="home__section" aria-labelledby="what-is-here">
          <h2 id="what-is-here">What is here</h2>
          <ul className="home__facts">
            <li>
              <h3>A stylesheet</h3>
              <p>
                Buttons, form controls, cards, tables, menus and dialogs, by
                class, on native HTML. About 9 kB after gzip, in one cascade
                layer, so your own rules win.{' '}
                <Link to="/styles">See the parts</Link>.
              </p>
            </li>
            <li>
              <h3>{tokenCount} tokens</h3>
              <p>
                Colour, type, spacing, radius, shadow and motion, as CSS custom
                properties with a light and a dark theme.{' '}
                <Link to="/tokens">See the tokens</Link>.
              </p>
            </li>
            <li>
              <h3>Where it stands</h3>
              <p>
                Every part of the stylesheet is checked with axe-core in the
                light and the dark theme, in three browsers. No screen reader
                testing has been done, and no conformance to any standard is
                claimed.{' '}
                <Link to="/accessibility">
                  Read the accessibility statement
                </Link>
                .
              </p>
            </li>
          </ul>
        </section>
        <section className="home__section" aria-labelledby="one-form">
          <div className="home__split">
            <div>
              <h2 id="one-form">Native controls, by class</h2>
              <p>
                The form above is made of native controls. Each has one Zeno
                class and nothing else: no components and no script. The browser
                does the validation, the autofill and the submitting. Leave the
                email empty and press the button to see it.
              </p>
              <p>
                For what needs script, such as a dialog or a menu, the
                documentation shows each part with React Aria, styled by the
                same classes. See <Link to="/styles">The stylesheet</Link>.
              </p>
            </div>
            <div className="home__code">
              <CodeBlock language="bash">
                npm install @usezeno/tokens @usezeno/styles
              </CodeBlock>
              <CodeBlock language="html">{FORM_CODE}</CodeBlock>
            </div>
          </div>
        </section>

        <section
          className="home__section home__name"
          aria-labelledby="the-name"
        >
          <ThemedImage
            className="home__mascot"
            alt="Zeno, the small black dog the project is named after"
            width={160}
            height={240}
            loading="lazy"
            sources={{
              light: useBaseUrl(brand.mascot),
              dark: useBaseUrl(brand.mascotOnDark),
            }}
          />
          <div>
            <h2 id="the-name">The name</h2>
            <p>{brand.footLine}</p>
          </div>
        </section>
      </main>
    </Layout>
  );
}
