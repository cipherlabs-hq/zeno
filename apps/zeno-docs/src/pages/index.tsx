import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import { type FormEvent, type ReactNode, useState } from 'react';
import { brand } from '../brand';
import { ReleaseStatus } from '../components/ReleaseStatus';
import tokens from '../generated/tokens.json';

const PLANS = [
  { value: 'free', label: 'Free' },
  { value: 'team', label: 'Team' },
  { value: 'company', label: 'Company' },
];

const HEADLINE = 'Loyal by design';

const STATEMENT =
  'Zeno is an open-source design system, named after a loyal companion. Tokens, fonts, icons and one stylesheet that stay true to native HTML.';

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
    <Layout
      title="Loyal by design, a design system for native HTML"
      description={STATEMENT}
    >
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
          <div className="home__portrait">
            <img
              src={useBaseUrl(brand.portrait)}
              alt="Zeno, a small black dog with a tan face, sitting and looking at you"
              width={545}
              height={854}
              fetchPriority="high"
            />
          </div>
        </div>

        <section className="home__section" aria-labelledby="what-is-here">
          <h2 id="what-is-here">What loyalty looks like</h2>
          <ul className="home__facts">
            <li>
              <h3>It follows your lead</h3>
              <p>
                Buttons, form controls, cards, tables, menus and dialogs, by
                class, in about 9 kB. They sit in one cascade layer, so your own
                rules always win. <Link to="/styles">See the parts</Link>.
              </p>
            </li>
            <li>
              <h3>It stays consistent</h3>
              <p>
                {tokenCount} tokens for colour, type, spacing and motion keep
                every page alike, in a light and a dark theme.{' '}
                <Link to="/tokens">See the tokens</Link>.
              </p>
            </li>
            <li>
              <h3>It is honest with you</h3>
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
                This form is made of native controls. Each has one Zeno class
                and nothing else: no components and no script. The browser does
                the validation, the autofill and the submitting. Leave the email
                empty and press the button to see it.
              </p>
              <p>
                For what needs script, such as a dialog or a menu, the
                documentation shows each part with React Aria, styled by the
                same classes. See <Link to="/styles">The stylesheet</Link>.
              </p>
            </div>
            <Demo />
          </div>
        </section>
      </main>
    </Layout>
  );
}
